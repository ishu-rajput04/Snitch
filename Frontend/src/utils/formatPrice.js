/**
 * Formats a product price object into a localized currency string.
 */
export function formatProductPrice(price) {
  if (price?.amount == null || Number.isNaN(Number(price.amount))) {
    return "Price on request";
  }
  const currency = price?.currency || "INR";
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(Number(price.amount));
  } catch {
    return `${currency} ${price.amount}`;
  }
}
