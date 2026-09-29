<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/d7f1b6a1-c05f-4aab-8a20-891a4b4e48b8

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Set an `ADMIN_TOKEN` (see below) so staff can verify payments
4. Run the app:
   `npm run dev`

## Staff order portal & manual payment verification

Payments are captured **manually** - there is no provider webhook. The customer pays
directly to a ranch wallet (or buys USDT through the MoonPay card on-ramp), reports
the transaction hash, and ranch staff confirm the deposit against the wallet before
the order is released for butchering. Shipping progress is likewise advanced by hand.

**The flow**

1. Checkout posts the cart to `POST /api/orders`. The order is stored server-side in
   SQLite (`orders` + `order_events`) with the price and crypto quote **computed by the
   server** - a tampered browser cannot change what is owed.
2. The receipt shows the exact amount, the deposit address and the order reference
   (`GFS-XXXXXXXX`). The customer sends the funds.
3. The customer pastes the transaction hash (`POST /api/orders/:id/tx`). This is a
   *claim only* - it moves the order to `under_review`, never to `paid`.
4. Staff check the hash against the receiving address in a block explorer, then mark
   it verified. That is the only action that sets `paid`, and it is what releases the
   order for packing.
5. Staff update logistics by hand: `packing` -> `shipped` (with carrier + tracking
   number) -> `delivered`. Customers see these updates in the tracker, looked up from
   the server - so tracking survives a cleared browser and works on any device.

**Card payments (MoonPay)**

Card checkout is optional, and hidden entirely unless it is fully configured.
MoonPay collects the card payment and delivers USDT (TRC20) to the ranch wallet -
but only if the widget URL is **signed** with your secret key, because MoonPay
requires a signature whenever a destination wallet address is pre-filled. Without
it, the buyer is asked for a wallet address of their own and the money never
reaches the ranch. The signature is therefore generated on the server by
`GET /api/orders/:id/moonpay-url`; the browser never sees the secret key.

Set `MOONPAY_PUBLISHABLE_KEY` and `MOONPAY_SECRET_KEY` (live keys need KYB at
dashboard.moonpay.com) and the card tab appears. The signed URL pins the order's
own deposit address, the exact crypto amount (`quoteCurrencyAmount`, so MoonPay's
fees are not quietly deducted from what you receive) and `externalTransactionId` =
the invoice reference, which is what staff see next to the payment in the MoonPay
dashboard. Afterwards MoonPay returns the customer to
`/api/orders/:id/moonpay-return`, which files the MoonPay transaction reference as
a **claim** - exactly like a manually submitted hash, it never marks an order paid.

Two caveats: card orders settle in USDT, so the wallet receives the crypto amount
MoonPay quotes; and MoonPay documents the signed customer-IP hash
(`allowedIpAddress`) as required to go live, which is what `MOONPAY_INCLUDE_IP`
controls - enable it only once `TRUST_PROXY` matches your deployment, because a
mismatched hash stops the widget from loading.

**Customer accounts & sign-in history**

The portal's **Customer accounts** tab lists everyone who opened an account: name,
email, phone, address, join date, signup IP, last sign-in (time + IP) and a
sign-in count, with the recent sessions expandable per account (start time, end
time or "no logout recorded", IP and client). Staff hit the same data with
`GET /api/admin/users`. Passwords are never selected by that query, so they
cannot appear in the response.

Every registration and login records a session row (`user_sessions`), including
registration, which signs the customer in. Logging out calls `POST /api/logout` to
close that session; a session with no end time simply means no logout was
recorded, which is not proof the customer is still there.

**IP addresses are only as good as the deployment.** Requests record `req.ip`,
which behind a reverse proxy or CDN is the *proxy's* address unless the server
knows to trust it. Set `TRUST_PROXY=1` once that matches your hosting; until then
the portal shows an amber warning rather than quietly presenting misleading
addresses. Sessions and IPs of accounts created before this feature was added
show as blank.

Two things worth knowing about this data: it contains personal data (IPs),
particularly under GDPR/CCPA, so keep it only as long as you need it; and account
passwords are currently stored **in plain text** — hash them (bcrypt/argon2)
before taking real signups.

**Two ways to do the staff work**

*Web portal:* open the app, click **Staff Portal** in the footer, and enter the staff
access token. The portal shows the payment queue, the expected amount, the deposit
address, one-click block-explorer links, and buttons for verify / packing / shipped /
delivered / cancel.

*CLI:*

```bash
npm run orders -- list                      # payment queue and counts
npm run orders -- list under_review         # one status only
npm run orders -- show GFS-4K7M2QXP         # one order, no token needed
npm run orders -- verify GFS-4K7M2QXP --tx 3f9a1c... --note "matched 1815 USDT"
npm run orders -- status GFS-4K7M2QXP shipped --carrier "Estes Express" --tracking "PRO-884213"
```

**Statuses:** `awaiting_payment` -> `under_review` -> `paid` -> `packing` ->
`shipped` -> `delivered`, plus `cancelled`.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `ADMIN_TOKEN` | Shared secret for `/api/admin/*`. **If unset, the staff portal is disabled and no order can ever be verified** - deliberately, so there is no default password. |
| `MOONPAY_PUBLISHABLE_KEY` / `MOONPAY_SECRET_KEY` | Optional MoonPay card checkout. The card tab stays hidden until both are set. The secret key signs the widget URL server-side and must never reach the browser. |
| `MOONPAY_CURRENCY_CODE` | Network-specific MoonPay code for the token delivered to your wallet (default `usdt_trx` = USDT on Tron). Verify against your dashboard. |
| `MOONPAY_INCLUDE_IP` | `on` adds the signed customer-IP hash MoonPay requires to go live. Only enable once `TRUST_PROXY` is correct. |
| `APP_BASE_URL` | Public site URL, used for the MoonPay return redirect. |
| `MERCHANT_BTC_ADDRESS` / `MERCHANT_USDT_ADDRESS` / `MERCHANT_DOGE_ADDRESS` | Receiving wallets. Defaults come from `src/data.ts`; DOGE stays hidden at checkout until a real address is supplied. |
| `BTC_USD_RATE` / `DOGE_USD_RATE` | Rate used to freeze the quote at order time (manual verification compares against the frozen amount, so no live feed is needed). |
| `TRUST_PROXY` | Set to `1` behind a reverse proxy so rate limiting sees the real client IP. |
| `RANCH_API_URL` | Base URL used by `scripts/orders.mjs` (default `http://127.0.0.1:3000`). |

Generate a token with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### API reference

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/orders` | public | Create an order (prices/quote computed server-side) |
| `POST` | `/api/checkout` | public | Legacy alias of `/api/orders` |
| `GET` | `/api/orders/:invoiceId` | public | Customer status lookup |
| `POST` | `/api/orders/status-batch` | public | Bulk status for the tracker |
| `POST` | `/api/orders/:invoiceId/tx` | public | Customer reports a deposit (claim only) |
| `GET` | `/api/payment-config` | public | Which payment routes and deposit addresses are available |
| `GET` | `/api/orders/:invoiceId/moonpay-url` | public | Signed MoonPay card-checkout URL for one order |
| `GET` | `/api/orders/:invoiceId/moonpay-return` | public | MoonPay return: files the claim, then redirects to the tracker |
| `GET` | `/api/admin/orders` | staff token | List orders + per-status counts |
| `POST` | `/api/admin/orders/:id/verify` | staff token | **Mark payment verified** |
| `POST` | `/api/admin/orders/:id/status` | staff token | Manual logistics update |
| `GET` | `/api/admin/users` | staff token | Customer accounts + sign-in sessions (never passwords) |
| `POST` | `/api/logout` | public | Closes a login session |
| `POST` | `/api/register` | public | Creates an account and opens its first session |
| `POST` | `/api/login` | public | Records a sign-in session with IP and client |

Public write/lookup endpoints are rate limited, invoice references are 8 random
characters from a 32-character alphabet (not enumerable), and the staff token is
compared in constant time with lockout after repeated failures.

### Test it

```bash
# terminal 1 - any value works locally, it just has to match in both terminals
$env:ADMIN_TOKEN='local-dev-token'; npx tsx server.ts

# terminal 2
$env:ADMIN_TOKEN='local-dev-token'; node scripts/smoke-orders.mjs
```

The smoke test covers server-side pricing authority, validation, the deposit claim,
staff auth, manual verification, manual dispatch, and customer visibility. It writes
one test order to the local database - add `--cleanup` to remove it, or
`node scripts/smoke-orders.mjs --cleanup-only` to clear leftovers.
