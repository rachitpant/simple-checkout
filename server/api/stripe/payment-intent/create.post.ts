import Stripe from 'stripe'
import { eq } from 'drizzle-orm'
import { useDB } from '~~/server/database'
import { pendingCarts, restaurantSettings } from '~~/server/database/schema'
import { getValidatedCartFromDb } from '~~/server/utils/cartUtils'
import { validateTip } from '~~/server/utils/tipValidation'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

const CART_COUPON_CODE_COOKIE_NAME = 'store_cart_coupon_code'

export default defineEventHandler(async (event) => {
  const body = await readBody(event) || {}
  const pickupTime = body.pickupTime || ''
  const clientTipAmount = parseFloat(body.tipAmount) || 0
  const stripeCustomerId = await getUserSession(event).then(session => session.user?.stripeCustomerId) || undefined

  // Remove coupon code from cookies
  setCookie(event, CART_COUPON_CODE_COOKIE_NAME, '', {
    maxAge: 0,
    path: '/'
  })

  const db = useDB()
  const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])

  const { cartRefId, simplifiedCartItems, amount, taxAmount, taxLineItems } = await getValidatedCartFromDb(event)

  // Validate tip server-side (mandatory gratuity is recalculated, voluntary is accepted)
  const combinedTaxRate = taxLineItems.reduce((sum, li) => sum + li.rate, 0)
  const tip = await validateTip(clientTipAmount, amount, combinedTaxRate, simplifiedCartItems)

  // Attach per-item tip/service charge tax details back to simplified cart items
  for (const item of simplifiedCartItems) {
    const tipDetails = tip.itemTipTaxDetails.get(item.menuItemId)
    if (tipDetails && tipDetails.length > 0) item.tipTaxDetails = tipDetails
    const scDetails = tip.itemServiceChargeTaxDetails.get(item.menuItemId)
    if (scDetails && scDetails.length > 0) item.serviceChargeTaxDetails = scDetails
  }

  const total = amount + taxAmount + tip.tipAmount + tip.tipTaxAmount + tip.serviceChargeAmount + tip.serviceChargeTaxAmount
  const amountInCents = Math.round(total * 100)

  const stripeOptions = settings?.stripeAccountId ? { stripeAccount: settings.stripeAccountId } : {}

  const paymentIntent = await stripe.paymentIntents.create({
    amount: amountInCents,
    currency: 'USD',
    customer: stripeCustomerId,
    payment_method_types: ['card'],
    application_fee_amount: 0,
    metadata: {
      couponCode: '',
      couponDiscountAmount: '0.00',
      originalAmount: amount.toFixed(2),
      taxAmount: taxAmount.toFixed(2),
      taxDetails: JSON.stringify(taxLineItems),
      tipAmount: tip.tipAmount.toFixed(2),
      tipTaxAmount: tip.tipTaxAmount.toFixed(2),
      tipTaxDetails: JSON.stringify(tip.tipTaxDetails),
      serviceChargeAmount: tip.serviceChargeAmount.toFixed(2),
      serviceChargeTaxAmount: tip.serviceChargeTaxAmount.toFixed(2),
      serviceChargeTaxDetails: JSON.stringify(tip.serviceChargeTaxDetails),
      pickupTime
    }
  }, stripeOptions)

  // Update the existing pending_carts row: link paymentIntentId + store validatedCartItems
  await db.update(pendingCarts)
    .set({
      paymentIntentId: paymentIntent.id,
      validatedCartItems: JSON.stringify(simplifiedCartItems)
    })
    .where(eq(pendingCarts.cartRefId, cartRefId))

  // Create a CustomerSession for saved card features (logged-in customers only)
  let customerSessionClientSecret: string | undefined
  if (stripeCustomerId) {
    try {
      const customerSession = await stripe.customerSessions.create({
        customer: stripeCustomerId,

        components: {
          payment_element: {
            enabled: true,
            features: {
              payment_method_redisplay: 'enabled',
              payment_method_save: 'enabled',
              payment_method_save_usage: 'on_session',
              payment_method_remove: 'enabled'
            }
          }
        }
      }, stripeOptions)
      customerSessionClientSecret = customerSession.client_secret
    }
    catch (error) {
      console.error('Failed to create customer session:', error)
    }
  }

  return { paymentIntent, customerSessionClientSecret, stripeAccountId: settings?.stripeAccountId ?? null }
})
