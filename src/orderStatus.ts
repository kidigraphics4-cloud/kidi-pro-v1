import { OrderStatus } from "./types";

/**
 * Single source of truth for how an order status is presented.
 *
 * Payment verification and shipping progress are performed MANUALLY by ranch
 * staff (see the staff order portal). Nothing here is inferred from elapsed
 * time when a server status is available.
 */

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  awaiting_payment: "Awaiting payment",
  under_review: "Payment under review",
  paid: "Payment verified",
  packing: "Packing & butchering",
  shipped: "On transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const ORDER_STATUS_DESCRIPTIONS: Record<OrderStatus, string> = {
  awaiting_payment:
    "We have not received your payment yet. Send the exact amount to the address below, then submit your transaction hash so our team can match it.",
  under_review:
    "Your transaction hash was received. Our team verifies deposits manually against the wallet, usually within a few business hours.",
  paid: "Payment verified against the wallet. Your share is reserved and queued for custom butchering.",
  packing:
    "Your cuts are being prepared, vacuum-sealed and packed with dry ice for the cold-freight carrier.",
  shipped:
    "Your order left the ranch on a refrigerated LTL carrier. Use the carrier tracking number below for live position.",
  delivered: "Delivered. Your beef is deep-frozen and ready for the freezer.",
  cancelled: "This order was cancelled. Contact the ranch if you believe this is an error.",
};

/** Customer-facing payment actions are only accepted in these states. */
export const PAYMENT_OPEN_STATUSES: OrderStatus[] = ["awaiting_payment", "under_review"];

/** Colour intent used by the tracker / staff portal badges. */
export const ORDER_STATUS_TONE: Record<OrderStatus, "amber" | "blue" | "emerald" | "red"> = {
  awaiting_payment: "amber",
  under_review: "amber",
  paid: "blue",
  packing: "blue",
  shipped: "blue",
  delivered: "emerald",
  cancelled: "red",
};

/**
 * Collapse the fine-grained status onto the three-node transit timeline used by
 * the customer tracker UI.
 */
export function toTimelineStatus(status: OrderStatus): "Processing" | "On transit" | "Delivered" {
  if (status === "shipped") return "On transit";
  if (status === "delivered") return "Delivered";
  return "Processing";
}

export function toTimelineProgress(status: OrderStatus): number {
  switch (status) {
    case "awaiting_payment":
      return 10;
    case "under_review":
      return 25;
    case "paid":
      return 40;
    case "packing":
      return 55;
    case "shipped":
      return 75;
    case "delivered":
      return 100;
    case "cancelled":
      return 0;
    default:
      return 15;
  }
}

/** Statuses staff can move an order to from the portal. */
export const STAFF_STATUS_OPTIONS: OrderStatus[] = [
  "awaiting_payment",
  "under_review",
  "paid",
  "packing",
  "shipped",
  "delivered",
  "cancelled",
];

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  card: "Credit card (MoonPay)",
  btc: "Bitcoin (BTC)",
  usdt: "USDT (TRC20)",
  doge: "Dogecoin (DOGE)",
};
