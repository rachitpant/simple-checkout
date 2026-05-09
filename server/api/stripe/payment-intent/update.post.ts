import Stripe from 'stripe'
import { eq } from 'drizzle-orm'
import { calculateCouponDiscount } from '~~/server/utils/couponUtils'
import { useDB } from '~~/server/database'
import { pendingCarts, restaurantSettings } from '~~/server/database/schema'
import { getValidatedCartFromDb } from '~~/server/utils/cartUtils'
import { validateTip } from '~~/server/utils/tipValidation'

const config = useRuntimeConfig()
const stripe = new Stripe(config.stripeSecretKey, {
  apiVersion: '2025-06-30.basil'
})

const CART_PAYMENT_INTENT_COOKIE_NAME = 'store_payment_intent'
const CART_COUPON_CODE_COOKIE_NAME = 'store_cart_coupon_code'

export default defineEventHandler(async (event) => {
  const body = await readBody(event) || {}
  const pickupTime = body.pickupTime || ''
  const clientTipAmount = parseFloat(body.tipAmount) || 0
  const couponCode = getCookie(event, CART_COUPON_CODE_COOKIE_NAME)

  if (getHeader(event, 'referer')?.includes('order-status')) {
    throw createError({
      statusCode: 400,
      statusMessage: 'INVALID_STATE',
      message: 'Payment intent cannot be updated from the order status page'
    })
  }

  const paymentIntentId = getCookie(event, CART_PAYMENT_INTENT_COOKIE_NAME)
  const stripeCustomerId = await getUserSession(event).then(session => session.user?.stripeCustomerId) || undefined
  const db = useDB()
  const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
  const stripeOptions = settings?.stripeAccountId ? { stripeAccount: settings.stripeAccountId } : {}

  if (!paymentIntentId || paymentIntentId.length == 0) {
    throw createError({
      statusCode: 400,
      message: 'No active payment intent found'
    })
  }

  const { cartRefId, simplifiedCartItems, amount, taxAmount, taxLineItems } = await getValidatedCartFromDb(event)

  // Apply coupon discount (tax is on full subtotal, not discounted)
  let couponDiscount = 0
  let couponResult: CouponCalculationResult = {} as CouponCalculationResult
  if (couponCode && couponCode.length > 0) {
    couponResult = await calculateCouponDiscount(couponCode, amount)
    if (couponResult.isValid) {
      couponDiscount = couponResult.discountAmount
    }
    else {
      setCookie(event, CART_COUPON_CODE_COOKIE_NAME, '', {
        maxAge: 0,
        path: '/'
      })
    }
  }

  // Validate tip server-side
  const combinedTaxRate = taxLineItems.reduce((sum, li) => sum + li.rate, 0)
  const tip = await validateTip(clientTipAmount, amount, combinedTaxRate, simplifiedCartItems)

  // Attach per-item tip/service charge tax details back to simplified cart items
  for (const item of simplifiedCartItems) {
    const tipDetails = tip.itemTipTaxDetails.get(item.menuItemId)
    if (tipDetails && tipDetails.length > 0) item.tipTaxDetails = tipDetails
    const scDetails = tip.itemServiceChargeTaxDetails.get(item.menuItemId)
    if (scDetails && scDetails.length > 0) item.serviceChargeTaxDetails = scDetails
  }

  // Total = subtotal - coupon + tax + tip + tipTax + serviceCharge + serviceChargeTax (minimum $0.50)
  const finalAmount = Math.max(0.5, amount - couponDiscount + taxAmount + tip.tipAmount + tip.tipTaxAmount + tip.serviceChargeAmount + tip.serviceChargeTaxAmount)
  const amountInCents = Math.round(finalAmount * 100)

  // Fetch current PI status before attempting update — if already succeeded/canceled, return it as-is
  const currentPI = await stripe.paymentIntents.retrieve(paymentIntentId, {}, stripeOptions)
  if (currentPI.status === 'succeeded' || currentPI.status === 'canceled' || currentPI.status === 'processing') {
    return currentPI
  }

  const result = await stripe.paymentIntents.update(paymentIntentId, {
    amount: amountInCents,
    customer: stripeCustomerId,
    metadata: {
      couponCode: couponCode || '',
      couponDiscountAmount: couponDiscount.toFixed(2),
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

  // Update the existing pending_carts row
  await db.update(pendingCarts)
    .set({
      paymentIntentId,
      validatedCartItems: JSON.stringify(simplifiedCartItems)
    })
    .where(eq(pendingCarts.cartRefId, cartRefId))

  return result
})
