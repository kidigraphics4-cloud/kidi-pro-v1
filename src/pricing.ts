import { findProductById } from "./data";
import { CartItem, PricedLine } from "./types";

/**
 * Shared cart pricing authority.
 *
 * Both the checkout UI and the backend import this module so the amount the
 * customer is quoted is exactly the amount the server records. The backend
 * NEVER trusts prices sent by the browser - it re-prices from this table and
 * uses its own numbers.
 */

/** GPS cold-chain tracking fee applied to any non-empty order. */
export const TRACKING_FEE_USD = 15.0;

/** Bulk beef shipping is currently free. */
export const SHIPPING_USD = 0;

/** Sanity cap so a mistyped quantity cannot create an absurd order. */
export const MAX_LINE_QUANTITY = 20;

export interface PricedCart {
  items: PricedLine[];
  subtotal: number;
  trackingFee: number;
  shipping: number;
  total: number;
  /** Human-readable reasons the cart could not be fully priced. */
  problems: string[];
}

const round2 = (value: number) => Math.round(value * 100) / 100;

export function priceCart(cartItems: CartItem[]): PricedCart {
  const items: PricedLine[] = [];
  const problems: string[] = [];

  for (const raw of Array.isArray(cartItems) ? cartItems : []) {
    const packageId = String(raw?.packageId ?? "").trim();
    const quantity = Number(raw?.quantity);

    if (!packageId) {
      problems.push("A cart line is missing its package id.");
      continue;
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      problems.push(`Invalid quantity for "${packageId}".`);
      continue;
    }
    if (quantity > MAX_LINE_QUANTITY) {
      problems.push(`Quantity for "${packageId}" exceeds the ${MAX_LINE_QUANTITY} unit limit.`);
      continue;
    }

    const pkg = findProductById(packageId);
    if (!pkg) {
      problems.push(`Unknown product "${packageId}".`);
      continue;
    }

    items.push({
      packageId,
      packageName: pkg.name,
      quantity,
      unitPrice: round2(pkg.salePrice),
    });
  }

  const subtotal = round2(items.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0));
  const trackingFee = subtotal > 0 ? TRACKING_FEE_USD : 0;
  const shipping = subtotal > 0 ? SHIPPING_USD : 0;

  return {
    items,
    subtotal,
    trackingFee,
    shipping,
    total: round2(subtotal + trackingFee + shipping),
    problems,
  };
}
