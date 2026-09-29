#!/usr/bin/env node
/**
 * End-to-end smoke test for the manual-verification order flow.
 *
 * Runs against a local dev server (default http://127.0.0.1:3000) and needs the
 * same ADMIN_TOKEN the server was started with.
 *
 *   $env:ADMIN_TOKEN='local-dev-token'; npx tsx server.ts      # in one terminal
 *   $env:ADMIN_TOKEN='local-dev-token'; node scripts/smoke-orders.mjs
 *
 * It creates one real test order in the local database. Pass --cleanup to delete
 * the orders it creates, or --cleanup-only to delete every leftover
 * smoke-test order ("smoke@example.com") without running any checks.
 */

import dotenv from "dotenv";
import crypto from "crypto";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";

dotenv.config();

const BASE = (process.env.RANCH_API_URL || "http://127.0.0.1:3000").replace(/\/$/, "");
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
const CLEANUP = process.argv.includes("--cleanup");
const CLEANUP_ONLY = process.argv.includes("--cleanup-only");

const SMOKE_ACCOUNT_EMAIL = "smoke-account@example.com";

let failures = 0;
let createdInvoice = "";

if (CLEANUP_ONLY) {
  // Optionally target specific references: --cleanup-only GFS-XXXXXXXX
  const explicit = process.argv.slice(2).filter((arg) => /^GFS-/i.test(arg)).map((arg) => arg.toUpperCase());
  if (explicit.length > 0) {
    await cleanupOrders(explicit);
  } else {
    await cleanupSmokeOrders();
  }
  process.exit(0);
}

if (!ADMIN_TOKEN) {
  console.error("ADMIN_TOKEN must be set, and must match the token the server was started with.");
  process.exit(2);
}

function check(label, condition, detail = "") {
  const mark = condition ? "PASS" : "FAIL";
  if (!condition) failures++;
  console.log(`  [${mark}] ${label}${detail ? ` — ${detail}` : ""}`);
}

async function api(path, { method = "GET", body, token } = {}) {
  const response = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "x-admin-token": token } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await response.text();
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = { raw: text };
  }
  return { status: response.status, payload };
}

const address = {
  name: "Smoke Test Buyer",
  email: "smoke@example.com",
  phone: "+15551234567",
  address: "123 Main Street, Sulphur Rock, AR 72579",
};

console.log(`\nOrder flow smoke test against ${BASE}\n`);

// ---------------------------------------------------------------------------
console.log("1. Server-side pricing authority");
{
  const { status, payload } = await api("/api/orders", {
    method: "POST",
    body: {
      // The browser tries to underpay: 840 + 2*480 + 15 tracking = 1815 expected.
      cartItems: [
        { packageId: "quarter-beef", quantity: 1, price: 1 },
        { packageId: "eighth-beef", quantity: 2, price: 1 },
      ],
      shippingAddress: address,
      paymentMethod: "usdt",
    },
  });
  check("order created", status === 200 && !!payload?.order, `HTTP ${status}`);
  const order = payload?.order;
  if (order) {
    createdInvoice = order.invoiceId;
    check("client-supplied price ignored", order.total === 1815, `total=${order.total} (expected 1815)`);
    check("line prices from server table", order.items[0].unitPrice === 840, `unitPrice=${order.items[0].unitPrice}`);
    check("tracking fee applied", order.trackingFee === 15, `trackingFee=${order.trackingFee}`);
    check("status starts awaiting_payment", order.status === "awaiting_payment", order.status);
    check(
      "crypto quote frozen with rate",
      order.crypto.symbol === "USDT" && order.crypto.amount === 1815 && order.crypto.usdRate === 1,
      `${order.crypto.amount} ${order.crypto.symbol} @ ${order.crypto.usdRate}`
    );
    check("deposit address issued", typeof order.crypto.address === "string" && order.crypto.address.length > 20, order.crypto.address);
    check("invoice reference is unguessable", /^GFS-[A-Z2-9]{8}$/.test(order.invoiceId), order.invoiceId);
  }
}

// ---------------------------------------------------------------------------
console.log("\n2. Validation");
{
  const doge = await api("/api/orders", {
    method: "POST",
    body: { cartItems: [{ packageId: "quarter-beef", quantity: 1 }], shippingAddress: address, paymentMethod: "doge" },
  });
  check("doge rejected while no address configured", doge.status === 400, `HTTP ${doge.status}: ${doge.payload?.error}`);

  const unknown = await api("/api/orders", {
    method: "POST",
    body: { cartItems: [{ packageId: "free-beef", quantity: 1 }], shippingAddress: address, paymentMethod: "btc" },
  });
  check("unknown product rejected", unknown.status === 400, `HTTP ${unknown.status}: ${unknown.payload?.error}`);

  const badAddress = await api("/api/orders", {
    method: "POST",
    body: {
      cartItems: [{ packageId: "quarter-beef", quantity: 1 }],
      shippingAddress: { name: "X", email: "nope", phone: "1", address: "short" },
      paymentMethod: "btc",
    },
  });
  check("incomplete customer details rejected", badAddress.status === 400, `HTTP ${badAddress.status}: ${badAddress.payload?.error}`);

  const tooMany = await api("/api/orders", {
    method: "POST",
    body: { cartItems: [{ packageId: "quarter-beef", quantity: 999 }], shippingAddress: address, paymentMethod: "btc" },
  });
  check("absurd quantity rejected", tooMany.status === 400, `HTTP ${tooMany.status}`);
}

// ---------------------------------------------------------------------------
console.log("\n3. Customer reports a deposit (claim only)");
{
  const short = await api(`/api/orders/${createdInvoice}/tx`, { method: "POST", body: { txHash: "abc" } });
  check("short hash rejected", short.status === 400, `HTTP ${short.status}`);

  const tx = "3f9a1c8e77b25d4a0f6c1b93e5d2847a901c6e5f4b3a2d1c0e9f8a7b6c5d4e3f";
  const claimed = await api(`/api/orders/${createdInvoice}/tx`, { method: "POST", body: { txHash: tx } });
  check("valid hash recorded", claimed.status === 200, `HTTP ${claimed.status}`);
  check("claim moves order to under_review, never to paid", claimed.payload?.order?.status === "under_review", claimed.payload?.order?.status);
}

// ---------------------------------------------------------------------------
console.log("\n4. Staff authentication");
{
  const anonymous = await api("/api/admin/orders");
  check("admin list requires a token", anonymous.status === 401, `HTTP ${anonymous.status}`);

  const wrong = await api("/api/admin/orders", { token: "definitely-wrong" });
  check("wrong token rejected", wrong.status === 401, `HTTP ${wrong.status}`);

  const good = await api("/api/admin/orders", { token: ADMIN_TOKEN });
  check("correct token accepted", good.status === 200, `HTTP ${good.status}`);
  check("payment queue counted", (good.payload?.counts?.under_review || 0) >= 1, JSON.stringify(good.payload?.counts || {}));
}

// ---------------------------------------------------------------------------
console.log("\n5. Manual payment verification");
{
  const selfVerify = await api(`/api/orders/${createdInvoice}/tx`, {
    method: "POST",
    body: { status: "paid" },
  });
  check("customer cannot mark an order paid", selfVerify.status === 400, `HTTP ${selfVerify.status}`);

  const verify = await api(`/api/admin/orders/${createdInvoice}/verify`, {
    method: "POST",
    token: ADMIN_TOKEN,
    body: { txHash: "3f9a1c8e77b25d4a0f6c1b93e5d2847a901c6e5f4b3a2d1c0e9f8a7b6c5d4e3f", note: "matched 1815 USDT on Tronscan" },
  });
  check("staff verification marks the order paid", verify.payload?.order?.status === "paid", `HTTP ${verify.status}`);
  check("verification is written to the audit trail", (verify.payload?.order?.events || []).some((e) => e.event === "Payment verified"));
}

// ---------------------------------------------------------------------------
console.log("\n6. Manual dispatch");
{
  const shipped = await api(`/api/admin/orders/${createdInvoice}/status`, {
    method: "POST",
    token: ADMIN_TOKEN,
    body: { status: "shipped", carrier: "Estes Express", trackingNumber: "PRO-884213" },
  });
  check("status can be advanced by hand", shipped.payload?.order?.status === "shipped", `HTTP ${shipped.status}`);
  check("carrier stored", shipped.payload?.order?.carrier === "Estes Express", shipped.payload?.order?.carrier);
  check("tracking number stored", shipped.payload?.order?.trackingNumber === "PRO-884213", shipped.payload?.order?.trackingNumber);

  const delivered = await api(`/api/admin/orders/${createdInvoice}/status`, {
    method: "POST",
    token: ADMIN_TOKEN,
    body: { status: "delivered" },
  });
  check("delivered recorded", delivered.payload?.order?.status === "delivered", delivered.payload?.order?.status);
}

// ---------------------------------------------------------------------------
console.log("\n7. Customer sees the real (manually set) status");
{
  const view = await api(`/api/orders/${createdInvoice}`);
  check("lookup by reference works", view.status === 200, `HTTP ${view.status}`);
  check("customer sees delivered", view.payload?.order?.status === "delivered", view.payload?.order?.status);
  check("carrier details exposed to customer", view.payload?.order?.carrier === "Estes Express");
  check("internal staff note is not exposed", view.payload?.order?.staff_note === undefined);

  const batch = await api("/api/orders/status-batch", {
    method: "POST",
    body: { ids: [createdInvoice, "GFS-NOPE2345", "not-an-id"] },
  });
  check("batch lookup returns only real orders", (batch.payload?.statuses || []).length === 1, JSON.stringify(batch.payload?.statuses));

  const missing = await api("/api/orders/GFS-NOPE2345");
  check("unknown reference returns 404", missing.status === 404, `HTTP ${missing.status}`);
}

// ---------------------------------------------------------------------------
console.log("\n8. Frozen quote per order (BTC)");
{
  const btc = await api("/api/orders", {
    method: "POST",
    body: { cartItems: [{ packageId: "whole-beef", quantity: 1 }], shippingAddress: address, paymentMethod: "btc" },
  });
  const order = btc.payload?.order;
  check("BTC order created", btc.status === 200, `HTTP ${btc.status}`);
  if (order) {
    check("BTC amount derived from server rate", order.crypto.symbol === "BTC" && order.crypto.amount > 0, `${order.crypto.amount} BTC @ ${order.crypto.usdRate}`);
    check("BTC address issued", order.crypto.address.startsWith("1"), order.crypto.address);
    if (CLEANUP) {
      await cleanupOrders([order.invoiceId]);
    }
  }
}

// ---------------------------------------------------------------------------
console.log("\n9. MoonPay card checkout (server-signed)");
{
  const config = await api("/api/payment-config");
  check("payment config exposed", config.status === 200, `HTTP ${config.status}`);

  if (config.payload?.cardCheckoutEnabled !== true) {
    console.log("  (card checkout not configured - verifying the disabled path)");
    check("card hidden when unconfigured", config.payload?.methods?.card === false, JSON.stringify(config.payload?.methods));
    const refused = await api(`/api/orders/${createdInvoice}/moonpay-url`);
    check("no signed url when unconfigured", refused.status === 503, `HTTP ${refused.status}: ${refused.payload?.error}`);
  } else {
    const cardOrder = await api("/api/orders", {
      method: "POST",
      body: { cartItems: [{ packageId: "quarter-beef", quantity: 1 }], shippingAddress: address, paymentMethod: "card" },
    });
    const order = cardOrder.payload?.order;
    check("card order created", cardOrder.status === 200, `HTTP ${cardOrder.status}`);

    if (order) {
      const signed = await api(`/api/orders/${order.invoiceId}/moonpay-url`);
      check("signed url returned", signed.status === 200 && !!signed.payload?.url, `HTTP ${signed.status}`);

      const raw = signed.payload?.url || "";
      // The signature is appended last, so everything before it is signed content.
      const [queryPart, sigPart] = raw.split("&signature=");
      const url = new URL(queryPart);

      check("points at the MoonPay widget", url.host === "buy.moonpay.com", url.host);
      check("publishable key attached", url.searchParams.get("apiKey") === process.env.MOONPAY_PUBLISHABLE_KEY, "apiKey");
      check(
        "pays the address issued for THIS order",
        url.searchParams.get("walletAddress") === order.crypto.address,
        `${url.searchParams.get("walletAddress")}`
      );
      check(
        "exact crypto amount requested",
        url.searchParams.get("quoteCurrencyAmount") === String(order.crypto.amount),
        `${url.searchParams.get("quoteCurrencyAmount")}`
      );
      check(
        "invoice attached as externalTransactionId",
        url.searchParams.get("externalTransactionId") === order.invoiceId,
        `${url.searchParams.get("externalTransactionId")}`
      );
      check(
        "returns through the ranch handler",
        (url.searchParams.get("redirectURL") || "").includes(`/api/orders/${order.invoiceId}/moonpay-return`),
        "redirectURL"
      );

      // Recompute the HMAC independently to prove the signature scheme is right.
      const expected = crypto
        .createHmac("sha256", process.env.MOONPAY_SECRET_KEY || "")
        .update(url.search)
        .digest("base64");
      check("signature matches the documented scheme", decodeURIComponent(sigPart || "") === expected, "signature");

      const returned = await fetch(
        `${BASE}/api/orders/${order.invoiceId}/moonpay-return?transactionId=MP-TEST-123&transactionStatus=pending`,
        { redirect: "manual" }
      );
      check("return redirects the customer", returned.status === 302, `HTTP ${returned.status}`);

      const afterReturn = await api(`/api/orders/${order.invoiceId}`);
      check(
        "MoonPay reference recorded for staff",
        afterReturn.payload?.order?.moonpayTxId === "MP-TEST-123",
        afterReturn.payload?.order?.moonpayTxId
      );
      check(
        "MoonPay return is a claim, never auto-paid",
        afterReturn.payload?.order?.status === "under_review",
        afterReturn.payload?.order?.status
      );

      if (CLEANUP) await cleanupOrders([order.invoiceId]);
    }
  }
}

// ---------------------------------------------------------------------------
console.log("\n10. Customer accounts and login sessions");
{
  const PASSWORD = "smoke-password-123";
  const profile = {
    name: "Smoke Account",
    email: SMOKE_ACCOUNT_EMAIL,
    phone: "+15550002222",
    address: "9 Ranch Road, Sulphur Rock, AR 72579",
    password: PASSWORD,
  };

  // Clear leftovers from an earlier run so registration can succeed.
  await cleanupAccount(SMOKE_ACCOUNT_EMAIL);

  const registered = await api("/api/register", { method: "POST", body: profile });
  check("account created", registered.status === 200, `HTTP ${registered.status}: ${registered.payload?.error || ""}`);
  check(
    "registration opens a session",
    typeof registered.payload?.user?.sessionId === "string" && registered.payload.user.sessionId.length > 10,
    "sessionId"
  );
  check("password not echoed back", !JSON.stringify(registered.payload || {}).includes(PASSWORD));

  const login = await api("/api/login", { method: "POST", body: { email: SMOKE_ACCOUNT_EMAIL, password: PASSWORD } });
  check("login succeeds", login.status === 200, `HTTP ${login.status}`);
  const loginSessionId = login.payload?.user?.sessionId || "";
  check(
    "login opens a new session",
    loginSessionId.length > 10 && loginSessionId !== registered.payload?.user?.sessionId,
    "sessionId"
  );

  const wrongPassword = await api("/api/login", {
    method: "POST",
    body: { email: SMOKE_ACCOUNT_EMAIL, password: "definitely-wrong" },
  });
  check("wrong password rejected", wrongPassword.status === 400, `HTTP ${wrongPassword.status}`);

  const anonymous = await api("/api/admin/users");
  check("accounts require a staff token", anonymous.status === 401, `HTTP ${anonymous.status}`);

  const staffView = await api("/api/admin/users", { token: ADMIN_TOKEN });
  check("accounts listed for staff", staffView.status === 200, `HTTP ${staffView.status}`);

  const account = (staffView.payload?.users || []).find((u) => u.email === SMOKE_ACCOUNT_EMAIL);
  check("new account appears in the list", !!account);
  if (account) {
    check("name and email visible", account.name === "Smoke Account" && account.email === SMOKE_ACCOUNT_EMAIL);
    check("signup IP recorded", typeof account.signupIp === "string" && account.signupIp.length > 0, account.signupIp);
    check("proxy prefix stripped from the IP", !String(account.signupIp).startsWith("::ffff:"), account.signupIp);
    check(
      "last sign-in recorded with its own IP",
      !!account.lastLoginAt && account.lastLoginIp === account.signupIp,
      `${account.lastLoginAt} / ${account.lastLoginIp}`
    );
    check("sign-in count incremented", account.loginCount >= 2, String(account.loginCount));
    check("sessions recorded", (account.sessions || []).length >= 2, String((account.sessions || []).length));
    check("sessions carry IP and client", (account.sessions || []).every((s) => s.ip && s.startedAt && "userAgent" in s));
    check("password never exposed to staff view", !JSON.stringify(staffView.payload || {}).includes(PASSWORD));
  }
  check("account counts reported", (staffView.payload?.counts?.users || 0) >= 1, JSON.stringify(staffView.payload?.counts));
  check(
    "trust-proxy flag is accurate",
    staffView.payload?.trustProxyConfigured === Boolean(process.env.TRUST_PROXY),
    String(staffView.payload?.trustProxyConfigured)
  );

  const logout = await api("/api/logout", { method: "POST", body: { sessionId: loginSessionId } });
  check("logout accepted", logout.status === 200, `HTTP ${logout.status}`);

  const afterLogout = await api("/api/admin/users", { token: ADMIN_TOKEN });
  const closed = ((afterLogout.payload?.users || []).find((u) => u.email === SMOKE_ACCOUNT_EMAIL)?.sessions || []).find(
    (s) => s.sessionId === loginSessionId
  );
  check("logged-out session is marked ended", !!closed?.endedAt, String(closed?.endedAt));

  if (CLEANUP) await cleanupAccount(SMOKE_ACCOUNT_EMAIL);
}

if (CLEANUP && createdInvoice) {
  await cleanupOrders([createdInvoice]);
}

console.log(`\n${failures === 0 ? "All checks passed." : `${failures} CHECK(S) FAILED.`}\n`);
if (!CLEANUP && createdInvoice) {
  console.log(`Test order ${createdInvoice} was written to the local database (rerun with --cleanup to remove it).\n`);
}
process.exit(failures === 0 ? 0 : 1);

/** Remove test orders directly from the local SQLite file. */
async function cleanupOrders(invoiceIds) {
  const db = await open({
    filename: path.join(process.cwd(), "ranch_database.sqlite"),
    driver: sqlite3.Database,
  });
  for (const id of invoiceIds) {
    await db.run("DELETE FROM order_events WHERE invoice_id = ?", [id]);
    await db.run("DELETE FROM orders WHERE invoice_id = ?", [id]);
  }
  await db.close();
  console.log(`Cleaned up test order(s): ${invoiceIds.join(", ")}`);
}

/** Remove a smoke-test account together with its sign-in history. */
async function cleanupAccount(email) {
  const db = await open({
    filename: path.join(process.cwd(), "ranch_database.sqlite"),
    driver: sqlite3.Database,
  });
  await db.run("DELETE FROM user_sessions WHERE email = ?", [email]);
  const result = await db.run("DELETE FROM users WHERE email = ?", [email]);
  await db.close();
  return result.changes;
}

/** Delete every order created by this smoke test. */
async function cleanupSmokeOrders() {
  const db = await open({
    filename: path.join(process.cwd(), "ranch_database.sqlite"),
    driver: sqlite3.Database,
  });
  const rows = await db.all("SELECT invoice_id FROM orders WHERE email = ?", ["smoke@example.com"]);
  for (const row of rows) {
    await db.run("DELETE FROM order_events WHERE invoice_id = ?", [row.invoice_id]);
    await db.run("DELETE FROM orders WHERE invoice_id = ?", [row.invoice_id]);
  }
  await db.run("DELETE FROM user_sessions WHERE email = ?", [SMOKE_ACCOUNT_EMAIL]);
  const accounts = await db.run("DELETE FROM users WHERE email = ?", [SMOKE_ACCOUNT_EMAIL]);
  await db.close();
  console.log(
    `Removed ${rows.length} smoke-test order(s) and ${accounts.changes} smoke-test account(s) from the local database.`
  );
}
