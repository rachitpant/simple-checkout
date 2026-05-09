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

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { couponCode } = body

  if (!couponCode || typeof couponCode !== 'string') {
    throw createError({
      statusCode: 400,
      message: 'Coupon code is required'
    })
  }

  const paymentIntentId = getCookie(event, CART_PAYMENT_INTENT_COOKIE_NAME)
  const db = useDB()
  const settings = await db.select().from(restaurantSettings).limit(1).then(r => r[0])
  const stripeOptions = settings?.stripeAccountId ? { stripeAccount: settings.stripeAccountId } : {}

  if (!paymentIntentId || paymentIntentId.length === 0) {
    throw createError({
      statusCode: 400,
      message: 'No active payment intent found'
    })
  }

  const { cartRefId, simplifiedCartItems, amount: cartTotal, taxAmount, taxLineItems } = await getValidatedCartFromDb(event)

  // Calculate coupon discount
  const couponResult = await calculateCouponDiscount(couponCode, cartTotal)

  if (!couponResult.isValid) {
    throw createError({
      statusCode: 400,
      message: couponResult.errorMessage || 'Invalid coupon'
    })
  }

  // Preserve existing tip from current PI metadata
  const existingPI = await stripe.paymentIntents.retrieve(paymentIntentId, {}, stripeOptions)
  const existingTipAmount = parseFloat(existingPI.metadata?.tipAmount || '0')
  const combinedTaxRate = taxLineItems.reduce((sum, li) => sum + li.rate, 0)
  const tip = await validateTip(existingTipAmount, cartTotal, combinedTaxRate, simplifiedCartItems)

  // Attach per-item tip/service charge tax details
  for (const item of simplifiedCartItems) {
    const tipDetails = tip.itemTipTaxDetails.get(item.menuItemId)
    if (tipDetails && tipDetails.length > 0) item.tipTaxDetails = tipDetails
    const scDetails = tip.itemServiceChargeTaxDetails.get(item.menuItemId)
    if (scDetails && scDetails.length > 0) item.serviceChargeTaxDetails = scDetails
  }

  // Total = subtotal - coupon + tax + tip + tipTax + serviceCharge + serviceChargeTax (minimum $0.50)
  const finalAmount = Math.max(0.5, cartTotal - couponResult.discountAmount + taxAmount + tip.tipAmount + tip.tipTaxAmount + tip.serviceChargeAmount + tip.serviceChargeTaxAmount)
  const finalAmountCents = Math.round(finalAmount * 100)

  // Update payment intent with new amount and coupon metadata
  const result = await stripe.paymentIntents.update(paymentIntentId, {
    amount: finalAmountCents,
    metadata: {
      couponCode: couponResult.couponCode,
      couponDiscountAmount: couponResult.discountAmount.toFixed(2),
      originalAmount: cartTotal.toFixed(2),
      taxAmount: taxAmount.toFixed(2),
      taxDetails: JSON.stringify(taxLineItems),
      tipAmount: tip.tipAmount.toFixed(2),
      tipTaxAmount: tip.tipTaxAmount.toFixed(2),
      tipTaxDetails: JSON.stringify(tip.tipTaxDetails),
      serviceChargeAmount: tip.serviceChargeAmount.toFixed(2),
      serviceChargeTaxAmount: tip.serviceChargeTaxAmount.toFixed(2),
      serviceChargeTaxDetails: JSON.stringify(tip.serviceChargeTaxDetails)
    }
  }, stripeOptions)

  // Update the existing pending_carts row with validated cart items
  await db.update(pendingCarts)
    .set({
      paymentIntentId,
      validatedCartItems: JSON.stringify(simplifiedCartItems)
    })
    .where(eq(pendingCarts.cartRefId, cartRefId))

  return result
})
