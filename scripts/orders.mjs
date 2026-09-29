#!/usr/bin/env node
/**
 * Ranch order CLI - manual payment verification and logistics updates.
 *
 * This talks to the running server's staff API (it does not touch the database
 * directly) so every action goes through the same validation, permission check
 * and audit-trail logging as the staff web portal.
 *
 * Usage:
 *   npm run orders -- list [status]
 *   npm run orders -- show GFS-XXXXXXXX
 *   npm run orders -- verify GFS-XXXXXXXX [--tx 0xabc...] [--note "matched on wallet"]
 *   npm run orders -- status GFS-XXXXXXXX shipped --carrier "Estes" --tracking "123456"
 *
 * Requires ADMIN_TOKEN in the server environment (.env). Reads:
 *   ADMIN_TOKEN     - staff access token (must match the server)
 *   RANCH_API_URL   - defaults to http://127.0.0.1:3000
 */

import dotenv from "dotenv";

dotenv.config();

const API_URL = (process.env.RANCH_API_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";

const COLORS = {
  reset: "\u001b[0m",
  dim: "\u001b[2m",
  bold: "\u001b[1m",
  red: "\u001b[31m",
  green: "\u001b[32m",
  yellow: "\u001b[33m",
  cyan: "\u001b[36m",
};

const STATUS_TONE = {
  awaiting_payment: COLORS.yellow,
  under_review: COLORS.yellow,
  paid: COLORS.cyan,
  packing: COLORS.cyan,
  shipped: COLORS.cyan,
  delivered: COLORS.green,
  cancelled: COLORS.red,
};

function usage(exitCode = 1) {
  console.log(`
${COLORS.bold}Ranch order CLI${COLORS.reset}

  list [status]                                list recent orders
  show <invoice>                               show one order (customer view, no token needed)
  verify <invoice> [--tx HASH] [--note TEXT]   mark payment verified  (staff)
  status <invoice> <status> [options]          update status          (staff)

Options for "status":
  --carrier TEXT --tracking TEXT --tx HASH --note TEXT

Statuses: awaiting_payment | under_review | paid | packing | shipped | delivered | cancelled
`);
  process.exit(exitCode);
}

function parseArgs(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

async function api(path, { method = "GET", body, requireToken = false } = {}) {
  if (requireToken && !ADMIN_TOKEN) {
    console.error(
      `${COLORS.red}ADMIN_TOKEN is not set.${COLORS.reset} Add it to .env (it must match the server) and try again.`
    );
    process.exit(2);
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(requireToken ? { "x-admin-token": ADMIN_TOKEN } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch (error) {
    console.error(`${COLORS.red}Could not reach ${API_URL}.${COLORS.reset} Is the server running? (${error.message})`);
    process.exit(2);
  }

  const text = await response.text();
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = { error: text.slice(0, 300) };
  }

  if (!response.ok) {
    console.error(`${COLORS.red}${payload?.error || `Request failed (${response.status})`}${COLORS.reset}`);
    process.exit(1);
  }
  return payload;
}

function money(value) {
  return `$${Number(value || 0).toFixed(2)}`;
}

function statusTag(status) {
  const tone = STATUS_TONE[status] || COLORS.reset;
  return `${tone}${String(status).padEnd(16)}${COLORS.reset}`;
}

function printOrder(order, { detail = false } = {}) {
  console.log("");
  console.log(`${COLORS.bold}${order.invoiceId}${COLORS.reset}  ${statusTag(order.status)}  ${money(order.total)}`);
  console.log(
    `${COLORS.dim}${order.shippingAddress.name} · ${order.shippingAddress.email} · ${order.shippingAddress.phone}${COLORS.reset}`
  );
  console.log(`${COLORS.dim}${order.shippingAddress.address}${COLORS.reset}`);
  console.log(
    `${COLORS.dim}method:${COLORS.reset} ${order.paymentMethod}   ` +
      `${COLORS.dim}send:${COLORS.reset} ${order.crypto.amount} ${order.crypto.symbol}   ` +
      `${COLORS.dim}to:${COLORS.reset} ${order.crypto.address}`
  );
  if (order.txHash) console.log(`${COLORS.dim}customer claimed tx:${COLORS.reset} ${order.txHash}`);
  if (order.carrier || order.trackingNumber) {
    console.log(
      `${COLORS.dim}carrier:${COLORS.reset} ${order.carrier || "-"}   ${COLORS.dim}tracking:${COLORS.reset} ${order.trackingNumber || "-"}`
    );
  }
  console.log(`${COLORS.dim}created ${order.createdAt} · updated ${order.updatedAt}${COLORS.reset}`);

  if (detail) {
    console.log(`${COLORS.dim}items:${COLORS.reset}`);
    for (const line of order.items || []) {
      console.log(`  - ${line.quantity} x ${line.packageName} @ ${money(line.unitPrice)}`);
    }
    if (order.events?.length) {
      console.log(`${COLORS.dim}history:${COLORS.reset}`);
      for (const event of order.events) {
        console.log(`  ${event.at}  ${event.event}${event.detail ? ` ${COLORS.dim}(${event.detail})${COLORS.reset}` : ""}`);
      }
    }
  }
}

const { positional, flags } = parseArgs(process.argv.slice(2));
const [command, ...rest] = positional;

if (!command || command === "help" || flags.help) usage(command ? 0 : 1);

if (command === "list") {
  const [status] = rest;
  const query = status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  const payload = await api(`/api/admin/orders${query}`, { requireToken: true });

  const counts = payload.counts || {};
  const summary = Object.entries(counts)
    .map(([key, value]) => `${key}: ${value}`)
    .join("  ");
  console.log(`\n${COLORS.bold}${payload.orders.length} order(s)${COLORS.reset}${summary ? `   ${COLORS.dim}${summary}${COLORS.reset}` : ""}`);

  if (payload.orders.length === 0) {
    console.log(`${COLORS.dim}Nothing to show.${COLORS.reset}`);
  }
  for (const order of payload.orders) printOrder(order);

  console.log(`\n${COLORS.dim}Verify a payment with: npm run orders -- verify <invoice> --tx <hash>${COLORS.reset}\n`);
  process.exit(0);
}

if (command === "show") {
  const invoice = rest[0];
  if (!invoice) usage(1);
  const payload = await api(`/api/orders/${encodeURIComponent(invoice.toUpperCase())}`);
  printOrder(payload.order, { detail: true });
  console.log("");
  process.exit(0);
}

if (command === "verify") {
  const invoice = rest[0];
  if (!invoice) usage(1);
  const payload = await api(`/api/admin/orders/${encodeURIComponent(invoice.toUpperCase())}/verify`, {
    method: "POST",
    requireToken: true,
    body: { txHash: typeof flags.tx === "string" ? flags.tx : "", note: typeof flags.note === "string" ? flags.note : "" },
  });
  console.log(`\n${COLORS.green}Payment marked as verified for ${payload.order.invoiceId}.${COLORS.reset}`);
  printOrder(payload.order, { detail: true });
  console.log(`\n${COLORS.dim}Next: npm run orders -- status ${payload.order.invoiceId} packing${COLORS.reset}\n`);
  process.exit(0);
}

if (command === "status") {
  const [invoice, status] = rest;
  if (!invoice || !status) usage(1);
  const payload = await api(`/api/admin/orders/${encodeURIComponent(invoice.toUpperCase())}/status`, {
    method: "POST",
    requireToken: true,
    body: {
      status,
      carrier: typeof flags.carrier === "string" ? flags.carrier : "",
      trackingNumber: typeof flags.tracking === "string" ? flags.tracking : "",
      txHash: typeof flags.tx === "string" ? flags.tx : "",
      note: typeof flags.note === "string" ? flags.note : "",
    },
  });
  console.log(`\n${COLORS.green}${payload.order.invoiceId} -> ${payload.order.status}${COLORS.reset}`);
  printOrder(payload.order);
  console.log("");
  process.exit(0);
}

console.error(`${COLORS.red}Unknown command "${command}".${COLORS.reset}`);
usage(1);
