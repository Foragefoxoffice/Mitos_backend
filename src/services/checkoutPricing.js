const { CheckoutError } = require("./checkoutError");
const { maskPhone } = require("../utils/checkoutPhone");

const toPositiveInt = (v) => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};

/**
 * Validate and normalize the raw cart payload from the public checkout API
 * into a small, well-shaped list of intents. Does NOT touch the DB — pure
 * validation of shape/cardinality only (see checkoutCatalog.resolveCartLines
 * for turning these into priced lines).
 *
 * Public cart = at most 1 NEET plan + (any number of distinct test-series
 * packages OR the bundle) — same choices as the app's TestSeriesUpsellScreen.
 * If the bundle is present, package items are dropped.
 */
const MAX_CART_PACKAGES = 50;
const parseCartItems = (raw) => {
  if (!Array.isArray(raw) || raw.length === 0) {
    throw new CheckoutError(400, "Cart is empty");
  }

  let plan = null;
  const packageIds = [];
  let hasBundle = false;

  for (const rawItem of raw) {
    if (!rawItem || typeof rawItem !== "object" || typeof rawItem.type !== "string") {
      throw new CheckoutError(400, "Invalid cart item");
    }

    if (rawItem.type === "PLAN") {
      const priceId = toPositiveInt(rawItem.priceId);
      if (priceId == null) throw new CheckoutError(400, "Invalid cart item");
      if (plan && plan.priceId !== priceId) {
        throw new CheckoutError(400, "Cart can only contain one plan");
      }
      plan = { type: "PLAN", priceId };
    } else if (rawItem.type === "TS_PACKAGE") {
      const packageId = toPositiveInt(rawItem.packageId);
      if (packageId == null) throw new CheckoutError(400, "Invalid cart item");
      if (!packageIds.includes(packageId)) packageIds.push(packageId);
      if (packageIds.length > MAX_CART_PACKAGES) {
        throw new CheckoutError(400, "Too many test-series packages in the cart");
      }
    } else if (rawItem.type === "TS_BUNDLE") {
      hasBundle = true;
    } else {
      throw new CheckoutError(400, "Invalid cart item");
    }
  }

  const items = [];
  if (plan) items.push(plan);
  if (hasBundle) {
    items.push({ type: "TS_BUNDLE" });
  } else {
    packageIds.forEach((packageId) => items.push({ type: "TS_PACKAGE", packageId }));
  }
  return items;
};

/**
 * Same rules as couponController.validateCoupon, extracted so both the
 * logged-in and guest checkout paths use one source of truth.
 */
/**
 * Which coupon type a cart accepts: a cart with a NEET plan takes PREMIUM
 * coupons (on the plan line); a test-series-only cart takes TEST_SERIES
 * coupons (on its subtotal) — same split as the app.
 */
const couponScopeFor = (lines = []) =>
  lines.some((line) => line.type === "PLAN") ? "PREMIUM" : "TEST_SERIES";

const evaluateCoupon = (coupon, { now = new Date(), usedByUser = 0, scope = "PREMIUM" } = {}) => {
  if (!coupon || !coupon.isActive) {
    return { ok: false, message: "Invalid coupon code" };
  }
  // Scope must match the cart (old coupons without a scope are PREMIUM).
  if ((coupon.scope || "PREMIUM") !== scope) {
    return {
      ok: false,
      message: scope === "TEST_SERIES" ? "This coupon is not valid for test series" : "Invalid coupon code",
    };
  }
  if (coupon.expiresAt && coupon.expiresAt < now) {
    return { ok: false, message: "Coupon expired" };
  }
  if (coupon.maxUsage && coupon.usedCount >= coupon.maxUsage) {
    return { ok: false, message: "Coupon usage limit reached" };
  }
  if (coupon.maxPerUser && usedByUser >= coupon.maxPerUser) {
    return { ok: false, message: "Coupon already used" };
  }
  return { ok: true };
};

const computeDiscount = (coupon, amount) => {
  let discount = coupon.type === "percentage"
    ? Math.round((amount * coupon.value) / 100)
    : coupon.value;
  if (discount > amount) discount = amount;
  if (discount < 0) discount = 0;
  return discount;
};

/**
 * The coupon applies to the WHOLE order — plan + test-series add-ons, or a
 * test-series-only cart — same as the app (createCombinedOrder since
 * 2026-11-24, and the test series payment screen).
 */
const buildQuote = (lines, coupon) => {
  const originalAmount = lines.reduce((sum, line) => sum + line.amount, 0);
  const discountAmount = coupon ? computeDiscount(coupon, originalAmount) : 0;
  const finalAmount = originalAmount - discountAmount;
  return { originalAmount, discountAmount, finalAmount };
};

/**
 * Public-safe receipt view of a checkout order. Never includes userId, the
 * full phone number, or the email address.
 */
const buildReceipt = (order) => {
  const items = (order.items || []).map((item) => {
    const out = { type: item.type, title: item.title };
    if (item.expiresAt) out.expiresAt = item.expiresAt;
    return out;
  });
  return {
    orderId: order.razorpayOrderId,
    state: order.status,
    items,
    originalAmount: order.originalAmount,
    discountAmount: order.discountAmount,
    amountPaid: order.finalAmount,
    maskedPhone: maskPhone(order.guestPhone),
    emailProvided: !!order.guestEmail,
  };
};

module.exports = {
  parseCartItems,
  evaluateCoupon,
  couponScopeFor,
  computeDiscount,
  buildQuote,
  buildReceipt,
};
