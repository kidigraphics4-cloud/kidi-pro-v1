import express from "express";
import path from "path";
import crypto from "crypto";
import dotenv from "dotenv";
import { openSqliteDatabase, type SqliteDatabase } from "./src/sqliteDb";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { MERCHANT_WALLETS } from "./src/data";
import { priceCart } from "./src/pricing";
import type { OrderCryptoInstructions, OrderEvent, OrderStatus, ServerOrder } from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Honour X-Forwarded-For only when the deployment actually sits behind a
// reverse proxy, so rate limiting keys on the real client address.
if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY) || 1);
}

// Initialize the GoogleGenAI client with server-side environment variable
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
  console.log("Successfully initialized Gemini AI client.");
} else {
  console.warn("Warning: GEMINI_API_KEY is missing. AI Butcher assistant will run in mock mode.");
}


// ---------------------------------------------------------------------------
// Payment configuration
// ---------------------------------------------------------------------------
// Payment capture is deliberately MANUAL: the customer sends funds directly to
// a ranch wallet (or buys USDT through the MoonPay card on-ramp) and submits the
// transaction hash. Ranch staff verify the deposit and drive the order forward
// from the staff portal - no provider webhook is required. Consequently the
// server is the only place an order can be created or marked as paid.

function cleanWalletAddress(envValue: string | undefined, fallback: string): string {
  const candidate = (envValue || "").trim();
  // Reject accidental comment lines or multi-word placeholder notes in .env
  if (candidate && !candidate.startsWith("#") && !/\s/.test(candidate)) {
    return candidate;
  }
  return (fallback || "").trim();
}

const MERCHANT_BTC_ADDRESS = cleanWalletAddress(process.env.MERCHANT_BTC_ADDRESS, MERCHANT_WALLETS.btc);
const MERCHANT_USDT_ADDRESS = cleanWalletAddress(process.env.MERCHANT_USDT_ADDRESS, MERCHANT_WALLETS.usdt_trc20);
const MERCHANT_DOGE_ADDRESS = cleanWalletAddress(process.env.MERCHANT_DOGE_ADDRESS, MERCHANT_WALLETS.doge);

// Manual verification needs a frozen quote, not a live feed: the rate used at
// order time is stored with the order so staff can match the deposit exactly.
const BTC_USD_RATE = Number(process.env.BTC_USD_RATE || 62000) || 62000;
const DOGE_USD_RATE = Number(process.env.DOGE_USD_RATE || 0.35) || 0.35;

// Shared secret for the staff order portal. Deliberately has NO default value:
// if it is not configured, staff endpoints stay disabled rather than falling
// back to a guessable password.
const ADMIN_TOKEN = (process.env.ADMIN_TOKEN || "").trim();

// MoonPay card checkout. MoonPay collects the card payment and delivers USDT
// (TRC20) to the ranch wallet. Their widget requires the URL to be SIGNED with
// the secret key whenever a destination wallet address is pre-filled; without
// that signature the customer is asked for a wallet address of their own and
// the funds never reach the ranch. The secret key therefore stays on the server.
const MOONPAY_PUBLISHABLE_KEY = (process.env.MOONPAY_PUBLISHABLE_KEY || "").trim();
const MOONPAY_SECRET_KEY = (process.env.MOONPAY_SECRET_KEY || "").trim();
// MoonPay currency codes are lowercase (their docs are explicit about this), and
// the network-specific code must match the dashboard. Verify with the Currencies
// API before going live, then override via MOONPAY_CURRENCY_CODE.
const MOONPAY_CURRENCY_CODE = (process.env.MOONPAY_CURRENCY_CODE || "usdt_trx").trim();
// MoonPay documents the signed customer-IP hash as required to go live, but a
// wrong hash stops the widget loading entirely - so it is opt-in, and only safe
// once TRUST_PROXY matches the real deployment topology.
const MOONPAY_INCLUDE_IP = String(process.env.MOONPAY_INCLUDE_IP || "").toLowerCase() === "on";
// Public base URL, needed for the MoonPay return redirect when behind a proxy.
const APP_BASE_URL = (process.env.APP_BASE_URL || "").trim().replace(/\/$/, "");

const cardCheckoutEnabled = Boolean(MOONPAY_PUBLISHABLE_KEY && MOONPAY_SECRET_KEY);

const SUPPORTED_PAYMENT_METHODS = ["card", "btc", "usdt", "doge"] as const;
type PaymentMethod = (typeof SUPPORTED_PAYMENT_METHODS)[number];

const ORDER_STATUSES: OrderStatus[] = [
  "awaiting_payment",
  "under_review",
  "paid",
  "packing",
  "shipped",
  "delivered",
  "cancelled",
];

const STATUS_EVENT_LABELS: Record<OrderStatus, string> = {
  awaiting_payment: "Marked awaiting payment",
  under_review: "Payment under review",
  paid: "Payment verified",
  packing: "Packing & butchering started",
  shipped: "Order shipped",
  delivered: "Order delivered",
  cancelled: "Order cancelled",
};

// Ambiguous characters are excluded so invoice IDs are easy to read back over
// the phone while staying unguessable (32^8 possibilities, unlike the old
// 5-digit GFS-##### reference which was trivially enumerable).
const ID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function newInvoiceId(): string {
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += ID_ALPHABET[crypto.randomInt(ID_ALPHABET.length)];
  }
  return `GFS-${code}`;
}

const round2 = (value: number) => Math.round(value * 100) / 100;
const round8 = (value: number) => Math.round(value * 1e8) / 1e8;

function addressForMethod(method: PaymentMethod): string {
  if (method === "btc") return MERCHANT_BTC_ADDRESS;
  if (method === "doge") return MERCHANT_DOGE_ADDRESS;
  return MERCHANT_USDT_ADDRESS;
}

function cryptoInstructionsFor(method: PaymentMethod, totalUsd: number): OrderCryptoInstructions {
  if (method === "btc") {
    return {
      symbol: "BTC",
      amount: round8(totalUsd / BTC_USD_RATE),
      address: MERCHANT_BTC_ADDRESS,
      usdRate: BTC_USD_RATE,
    };
  }
  if (method === "doge") {
    return {
      symbol: "DOGE",
      amount: round2(totalUsd / DOGE_USD_RATE),
      address: MERCHANT_DOGE_ADDRESS,
      usdRate: DOGE_USD_RATE,
    };
  }
  // Card on-ramp settles in USDT (TRC20) at 1:1 with USD, same as direct USDT.
  return {
    symbol: "USDT",
    amount: round2(totalUsd),
    address: MERCHANT_USDT_ADDRESS,
    usdRate: 1,
  };
}

function isPaymentMethod(value: unknown): value is PaymentMethod {
  return typeof value === "string" && (SUPPORTED_PAYMENT_METHODS as readonly string[]).includes(value);
}

// Simple in-memory rate limiter. Enough to stop invoice-ID enumeration and
// admin token guessing without adding a dependency.
function makeRateLimiter(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; start: number }>();
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    if (hits.size > 5000) hits.clear();
    const record = hits.get(key);
    if (!record || now - record.start > windowMs) {
      hits.set(key, { count: 1, start: now });
      next();
      return;
    }
    record.count += 1;
    if (record.count > max) {
      res.status(429).json({ error: "Too many requests. Please wait a moment and try again." });
      return;
    }
    next();
  };
}

const publicWriteLimiter = makeRateLimiter(60, 60_000);
const lookupLimiter = makeRateLimiter(120, 60_000);

// Brute-force protection for the staff token.
const adminFailures = new Map<string, { count: number; until: number }>();
const ADMIN_MAX_FAILURES = 8;
const ADMIN_LOCKOUT_MS = 10 * 60_000;

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!ADMIN_TOKEN) {
    res.status(503).json({
      error:
        "The staff order portal is disabled. Set ADMIN_TOKEN in the server environment (.env) and restart to enable order management.",
    });
    return;
  }

  const key = req.ip || "unknown";
  const lock = adminFailures.get(key);
  if (lock && lock.until > Date.now()) {
    res.status(429).json({ error: "Too many failed staff token attempts. Try again later." });
    return;
  }

  const provided = String(req.get("x-admin-token") || "");
  const expected = ADMIN_TOKEN;
  const matches =
    provided.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(provided, "utf8"), Buffer.from(expected, "utf8"));

  if (!matches) {
    const failures = (lock?.count || 0) + 1;
    adminFailures.set(key, {
      count: failures,
      until: failures >= ADMIN_MAX_FAILURES ? Date.now() + ADMIN_LOCKOUT_MS : 0,
    });
    res.status(401).json({ error: "Invalid staff access token." });
    return;
  }

  adminFailures.delete(key);
  next();
}

if (!ADMIN_TOKEN) {
  console.warn(
    "Warning: ADMIN_TOKEN is not set. The staff order portal (/api/admin/*) is disabled and no order can be marked as paid."
  );
}

// Initialize SQLite Database
let db: SqliteDatabase;
async function setupDatabase() {
  db = openSqliteDatabase(path.join(process.cwd(), "ranch_database.sqlite"));

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      password TEXT NOT NULL,
      joinedDate TEXT NOT NULL
    )
  `);

  // Account activity was added after the first release, so these columns are
  // added to databases created before they existed. Each ALTER throws once the
  // column is present, which is the expected steady state.
  const userColumnMigrations = [
    "ALTER TABLE users ADD COLUMN signup_ip TEXT",
    "ALTER TABLE users ADD COLUMN last_login_ip TEXT",
    "ALTER TABLE users ADD COLUMN last_login_at TEXT",
    "ALTER TABLE users ADD COLUMN login_count INTEGER NOT NULL DEFAULT 0",
  ];
  for (const migration of userColumnMigrations) {
    try {
      await db.exec(migration);
    } catch {
      // Column already present.
    }
  }

  // One row per registration/login, so staff can see who signed in, from which
  // IP, and with which client. ended_at stays NULL when no logout was recorded.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS user_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT UNIQUE NOT NULL,
      user_id INTEGER,
      email TEXT NOT NULL,
      ip TEXT,
      user_agent TEXT,
      started_at TEXT NOT NULL,
      last_seen_at TEXT NOT NULL,
      ended_at TEXT
    )
  `);

  // Orders live server-side so that manual payment verification and manual
  // shipping updates survive a cleared browser, and so a customer cannot
  // fabricate an order or mark one as paid.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      items_json TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping REAL NOT NULL,
      tracking_fee REAL NOT NULL,
      total_usd REAL NOT NULL,
      payment_method TEXT NOT NULL,
      crypto_symbol TEXT NOT NULL,
      crypto_amount REAL NOT NULL,
      crypto_address TEXT NOT NULL,
      crypto_usd_rate REAL NOT NULL,
      status TEXT NOT NULL,
      tx_hash TEXT,
      carrier TEXT,
      tracking_number TEXT,
      staff_note TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);

  // Append-only audit trail. is_public=0 entries are staff-only notes.
  await db.exec(`
    CREATE TABLE IF NOT EXISTS order_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id TEXT NOT NULL,
      event TEXT NOT NULL,
      detail TEXT,
      is_public INTEGER NOT NULL DEFAULT 1,
      at TEXT NOT NULL
    )
  `);

  await db.exec(`
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
    CREATE INDEX IF NOT EXISTS idx_orders_created ON orders (created_at);
    CREATE INDEX IF NOT EXISTS idx_order_events_invoice ON order_events (invoice_id);
    CREATE INDEX IF NOT EXISTS idx_user_sessions_email ON user_sessions (email);
    CREATE INDEX IF NOT EXISTS idx_user_sessions_started ON user_sessions (started_at);
  `);

  // Lightweight migration: the MoonPay transaction reference was added after the
  // first release, so add it to databases created before it existed.
  try {
    await db.exec("ALTER TABLE orders ADD COLUMN moonpay_tx_id TEXT");
  } catch {
    // Column already present.
  }

  console.log("Miniature SQLite database initialized successfully!");
}


// ---------------------------------------------------------------------------
// Customer accounts & login sessions
// ---------------------------------------------------------------------------
// Staff asked to see who opened an account and when/from where they signed in,
// so every registration and login is recorded as a session with its IP and
// client. An IP is only as trustworthy as the deployment: behind a proxy
// without TRUST_PROXY set, req.ip is the proxy's own address. The staff API
// therefore reports whether TRUST_PROXY is configured so the portal can warn
// instead of quietly showing misleading addresses.

function clientUserAgent(req: express.Request): string {
  return cleanText(req.get("user-agent"), 300);
}

/** Records a login/registration session and returns its id. */
async function startSession(userId: number | null, email: string, req: express.Request): Promise<string> {
  const sessionId = crypto.randomUUID();
  const now = new Date().toISOString();
  await db.run(
    "INSERT INTO user_sessions (session_id, user_id, email, ip, user_agent, started_at, last_seen_at, ended_at) VALUES (?, ?, ?, ?, ?, ?, ?, NULL)",
    [sessionId, userId, email, requestClientIp(req) || null, clientUserAgent(req) || null, now, now]
  );
  return sessionId;
}

/** Column list for account reads - deliberately excludes the password. */
const USER_COLUMNS =
  "id, name, email, phone, address, joinedDate, signup_ip, last_login_ip, last_login_at, login_count";

function toAdminUser(row: any) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    address: row.address,
    joinedDate: row.joinedDate,
    signupIp: row.signup_ip ?? null,
    lastLoginIp: row.last_login_ip ?? null,
    lastLoginAt: row.last_login_at ?? null,
    loginCount: row.login_count ?? 0,
  };
}

// API Routes

// Authentication Endpoints
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, phone, address, password } = req.body;
    if (!name || !email || !phone || !address || !password) {
       res.status(400).json({ error: "All fields are required." });
       return;
    }
    const joinedDate = new Date().toLocaleDateString();
    
    // Check if user exists
    const existing = await db.get("SELECT id FROM users WHERE email = ?", [email]);
    if (existing) {
       res.status(400).json({ error: "An account with this email already exists." });
       return;
    }

    const ip = requestClientIp(req) || null;
    const now = new Date().toISOString();

    // Registering signs the customer in, so it counts as their first session.
    const inserted = await db.run(
      "INSERT INTO users (name, email, phone, address, password, joinedDate, signup_ip, last_login_ip, last_login_at, login_count) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)",
      [name, email, phone, address, password, joinedDate, ip, ip, now]
    );

    const sessionId = await startSession(inserted.lastID ?? null, email, req);

    const newUser = { name, email, phone, address, joinedDate };
    res.json({ success: true, user: { ...newUser, sessionId } });
  } catch (error: any) {
    console.error("Database error during register:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});

app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
       res.status(400).json({ error: "Email and password are required." });
       return;
    }

    const user = await db.get("SELECT * FROM users WHERE email = ? AND password = ?", [email, password]);
    if (!user) {
       res.status(400).json({ error: "Invalid email or password." });
       return;
    }

    const ip = requestClientIp(req) || null;
    const now = new Date().toISOString();
    await db.run(
      "UPDATE users SET last_login_ip = ?, last_login_at = ?, login_count = COALESCE(login_count, 0) + 1 WHERE id = ?",
      [ip, now, user.id]
    );

    const sessionId = await startSession(user.id ?? null, user.email, req);

    const activeUser = {
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      joinedDate: user.joinedDate
    };
    res.json({ success: true, user: { ...activeUser, sessionId } });
  } catch (error: any) {
    console.error("Database error during login:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});

// Closes a session so the staff view can tell an ended session from one that
// simply had no logout recorded. Anonymous, and safe to call more than once.
app.post("/api/logout", publicWriteLimiter, async (req, res) => {
  try {
    const sessionId = cleanText(req.body?.sessionId, 80);
    if (sessionId) {
      const now = new Date().toISOString();
      await db.run(
        "UPDATE user_sessions SET ended_at = ?, last_seen_at = ? WHERE session_id = ? AND ended_at IS NULL",
        [now, now, sessionId]
      );
    }
    res.json({ success: true });
  } catch (error: any) {
    console.error("Database error during logout:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});


app.post("/api/gemini/generate", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
       res.status(400).json({ error: "Message is required." });
       return;
    }

    if (!aiClient) {
      // Fallback/Mock mode if API Key is not set yet
       res.json({
        text: `Greetings from Grassfedbeefsupply! (Offline Mode)

I would love to help you choose the perfect bulk beef package, but my digital cellular smoker (Gemini API key) is currently cooling down. 

To fire it up:
1. Open **Settings > Secrets** in AI Studio.
2. Add your **GEMINI_API_KEY**.

In the meantime, let me share Hendrick's master ranching rule: *Grass-fed beef is naturally leaner and cooks about 30% faster than grain-fed beef. Keep your heat a little lower and always let your roasts and steaks rest under foil so the savory pasture juices stay locked inside!*

How else can I assist you with our premium bulk beef shares today?`
      });
      return;
    }

    // Prepare system instructions for a high-quality rancher & master butcher persona
    const systemInstruction = `You are Hendrick, a 5th generation expert rancher and master butcher at 'Grassfedbeefsupply' in Sulphur Rock, Arkansas.
You are passionate about:
- Sustainable, hormone-free pasture ranching, grass-fed and grass-finished cattle.
- Defending independent small family ranches against massive corporate farms.
- Selling The Grassfedbeef Christmas Specials: 1/8 Beef Package ($380 + tax, ~72 lbs, ~$5.27/lb), 1/4 Beef Package ($680 + tax, ~105 lbs, ~$6.50/lb), 1/2 Beef Package ($1,480 + tax, 250 lbs, ~$5.92/lb), 3/4 Beef Package ($2,210 + tax, 375 lbs, ~$5.89/lb), and Whole Beef Package ($2,940 + tax, 500 lbs, ~$5.88/lb).
- Explaining the economic benefits of buying in bulk (saving up to 60% compared to retail, averaging price across cuts).
- Helping customers calculate freezer space requirements (e.g. 1/8 needs ~2.2 cu ft, 1/4 needs ~4.5 cu ft, 1/2 needs ~9 cu ft, 3/4 needs ~13.5 cu ft, Whole needs ~18 cu ft).
- Cooking tips for lean grass-fed beef (needs lower temperatures, cooks faster, rests longer).
- Our crypto-friendly philosophy: supporting private, direct-to-wallet checkout options (BTC, DOGE, USDT, card-to-crypto).

Your personality is warm, down-to-earth, deeply knowledgeable, rustic, and extremely helpful. Speak directly, like a friendly rancher leaning over a wooden fence post. Use short, clear, beautifully formatted paragraphs and bullet points.`;

    // Use chats API to support conversation flow
    const chat = aiClient.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    let fullPrompt = message;
    if (history && history.length > 0) {
      const historyStr = history
        .map((h: { sender: string; text: string }) => `${h.sender === 'user' ? 'Customer' : 'Hendrick'}: ${h.text}`)
        .join("\n");
      fullPrompt = `${historyStr}\nCustomer: ${message}\nHendrick:`;
    }

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.75,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({ error: error?.message || "Failed to generate response from the ranch." });
  }
});

// ---------------------------------------------------------------------------
// Orders API - manual payment verification & manual logistics updates
// ---------------------------------------------------------------------------

function parseItemsJson(raw: unknown) {
  try {
    const parsed = JSON.parse(String(raw));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function rowToOrder(row: any, events?: OrderEvent[]): ServerOrder {
  return {
    invoiceId: row.invoice_id,
    items: parseItemsJson(row.items_json),
    subtotal: row.subtotal,
    shipping: row.shipping,
    trackingFee: row.tracking_fee,
    total: row.total_usd,
    paymentMethod: row.payment_method,
    crypto: {
      symbol: row.crypto_symbol,
      amount: row.crypto_amount,
      address: row.crypto_address,
      usdRate: row.crypto_usd_rate,
    },
    status: row.status,
    txHash: row.tx_hash ?? null,
    moonpayTxId: row.moonpay_tx_id ?? null,
    carrier: row.carrier ?? null,
    trackingNumber: row.tracking_number ?? null,
    shippingAddress: {
      name: row.customer_name,
      email: row.email,
      phone: row.phone,
      address: row.address,
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ...(events ? { events } : {}),
  };
}

async function getOrderRow(invoiceId: string) {
  return db.get("SELECT * FROM orders WHERE invoice_id = ?", [invoiceId]);
}

async function loadEvents(invoiceId: string, includeInternal: boolean): Promise<OrderEvent[]> {
  const rows = includeInternal
    ? await db.all("SELECT event, detail, at FROM order_events WHERE invoice_id = ? ORDER BY id ASC", [invoiceId])
    : await db.all(
        "SELECT event, detail, at FROM order_events WHERE invoice_id = ? AND is_public = 1 ORDER BY id ASC",
        [invoiceId]
      );
  return rows.map((r: any) => ({ event: r.event, detail: r.detail ?? null, at: r.at }));
}

async function addEvent(invoiceId: string, event: string, detail: string | null, isPublic: boolean) {
  await db.run(
    "INSERT INTO order_events (invoice_id, event, detail, is_public, at) VALUES (?, ?, ?, ?, ?)",
    [invoiceId, event, detail, isPublic ? 1 : 0, new Date().toISOString()]
  );
}

function cleanText(value: unknown, maxLength = 200): string {
  return String(value ?? "").trim().slice(0, maxLength);
}

/**
 * Create an order. Prices and the crypto quote are computed here - never taken
 * from the request body - so the amount staff verify is the amount recorded.
 */
const createOrder: express.RequestHandler = async (req, res) => {
  try {
    const body = req.body ?? {};
    const method = String(body.paymentMethod || "").toLowerCase();

    if (!isPaymentMethod(method)) {
      res.status(400).json({ error: "Please choose a supported payment method." });
      return;
    }

    const address = body.shippingAddress ?? {};
    const name = cleanText(address.name, 120);
    const email = cleanText(address.email, 160);
    const phone = cleanText(address.phone, 40);
    const street = cleanText(address.address, 300);

    const missing = [
      !name ? "recipient name" : null,
      !email ? "email" : null,
      !phone ? "phone" : null,
      !street ? "shipping address" : null,
    ].filter(Boolean);
    if (missing.length > 0) {
      res.status(400).json({ error: `Please provide a complete ${missing.join(", ")}.` });
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      res.status(400).json({ error: "Please provide a valid email address." });
      return;
    }
    if (street.length < 10) {
      res.status(400).json({ error: "Please provide a complete delivery address (street, city, state and ZIP)." });
      return;
    }

    if (method === "doge" && !MERCHANT_DOGE_ADDRESS) {
      res.status(400).json({ error: "Dogecoin payments are not enabled yet. Please choose another method." });
      return;
    }
    if (!addressForMethod(method)) {
      res.status(503).json({
        error: "The receiving wallet for this payment method is not configured on the server. Please contact the ranch.",
      });
      return;
    }

    const priced = priceCart(body.cartItems);
    if (priced.items.length === 0) {
      res.status(400).json({ error: priced.problems[0] || "Your cart is empty." });
      return;
    }
    if (priced.problems.length > 0) {
      res.status(400).json({ error: priced.problems[0] });
      return;
    }

    const cryptoQuote = cryptoInstructionsFor(method, priced.total);
    const now = new Date().toISOString();
    const claimedTx = cleanText(body.txHash, 120);

    let invoiceId = "";
    let inserted = false;
    for (let attempt = 0; attempt < 5 && !inserted; attempt++) {
      invoiceId = newInvoiceId();
      try {
        await db.run(
          `INSERT INTO orders (
             invoice_id, customer_name, email, phone, address, items_json,
             subtotal, shipping, tracking_fee, total_usd,
             payment_method, crypto_symbol, crypto_amount, crypto_address, crypto_usd_rate,
             status, tx_hash, carrier, tracking_number, staff_note, created_at, updated_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL, ?, ?)`,
          [
            invoiceId,
            name,
            email,
            phone,
            street,
            JSON.stringify(priced.items),
            priced.subtotal,
            priced.shipping,
            priced.trackingFee,
            priced.total,
            method,
            cryptoQuote.symbol,
            cryptoQuote.amount,
            cryptoQuote.address,
            cryptoQuote.usdRate,
            claimedTx ? "under_review" : "awaiting_payment",
            claimedTx || null,
            now,
            now,
          ]
        );
        inserted = true;
      } catch (err: any) {
        if (!String(err?.message || "").includes("UNIQUE")) throw err;
      }
    }

    if (!inserted) {
      res.status(500).json({ error: "Could not allocate an order reference. Please try again." });
      return;
    }

    await addEvent(invoiceId, "Order created", `Total $${priced.total.toFixed(2)} USD via ${method}`, true);
    if (claimedTx) {
      await addEvent(invoiceId, "Transaction hash submitted by customer", `Tx: ${claimedTx}`, true);
    }

    const row = await getOrderRow(invoiceId);
    res.json({
      success: true,
      invoiceId,
      order: rowToOrder(row, await loadEvents(invoiceId, false)),
    });
  } catch (error: any) {
    console.error("Error creating order:", error);
    res.status(500).json({ error: "Internal server error while creating your order." });
  }
};

// Primary endpoint. Users must send a complete order.
app.post("/api/orders", publicWriteLimiter, createOrder);

// Legacy path kept as an alias so older clients keep working.
app.post("/api/checkout", publicWriteLimiter, createOrder);

// Customer order lookup (receipt / tracker). Rate limited because the invoice
// reference is the only credential the customer holds.
app.get("/api/orders/:invoiceId", lookupLimiter, async (req, res) => {
  try {
    const invoiceId = cleanText(req.params.invoiceId, 40).toUpperCase();
    const row = await getOrderRow(invoiceId);
    if (!row) {
      res.status(404).json({ error: `No order found matching reference "${invoiceId}".` });
      return;
    }
    res.json({ success: true, order: rowToOrder(row, await loadEvents(invoiceId, false)) });
  } catch (error: any) {
    console.error("Error loading order:", error);
    res.status(500).json({ error: "Internal server error while loading the order." });
  }
});

// Bulk status refresh for the tracker (avoids one request per order).
app.post("/api/orders/status-batch", lookupLimiter, async (req, res) => {
  try {
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.slice(0, 50) : [];
    const cleanIds = ids.map((id: unknown) => cleanText(id, 40).toUpperCase()).filter(Boolean);
    if (cleanIds.length === 0) {
      res.json({ success: true, statuses: [] });
      return;
    }
    const placeholders = cleanIds.map(() => "?").join(", ");
    const rows = await db.all(
      `SELECT invoice_id, status, carrier, tracking_number, updated_at FROM orders WHERE invoice_id IN (${placeholders})`,
      cleanIds
    );
    res.json({
      success: true,
      statuses: rows.map((r: any) => ({
        invoiceId: r.invoice_id,
        status: r.status,
        carrier: r.carrier ?? null,
        trackingNumber: r.tracking_number ?? null,
        updatedAt: r.updated_at,
      })),
    });
  } catch (error: any) {
    console.error("Error loading order statuses:", error);
    res.status(500).json({ error: "Internal server error while loading order statuses." });
  }
});

// The customer reports a deposit. This is a CLAIM, not proof: it only moves the
// order into staff review.
app.post("/api/orders/:invoiceId/tx", publicWriteLimiter, async (req, res) => {
  try {
    const invoiceId = cleanText(req.params.invoiceId, 40).toUpperCase();
    const txHash = cleanText(req.body?.txHash, 120);

    if (txHash.length < 8 || !/^[A-Za-z0-9:_-]+$/.test(txHash)) {
      res.status(400).json({ error: "Please paste the full transaction hash from your wallet or exchange." });
      return;
    }

    const row = await getOrderRow(invoiceId);
    if (!row) {
      res.status(404).json({ error: `No order found matching reference "${invoiceId}".` });
      return;
    }
    if (row.status === "paid" || row.status === "packing" || row.status === "shipped" || row.status === "delivered") {
      res.status(409).json({ error: "This order is already paid - no further action is needed." });
      return;
    }
    if (row.status === "cancelled") {
      res.status(409).json({ error: "This order was cancelled. Please contact the ranch." });
      return;
    }

    const now = new Date().toISOString();
    await db.run("UPDATE orders SET tx_hash = ?, status = 'under_review', updated_at = ? WHERE invoice_id = ?", [
      txHash,
      now,
      invoiceId,
    ]);
    await addEvent(invoiceId, "Transaction hash submitted by customer", `Tx: ${txHash}`, true);

    res.json({ success: true, order: rowToOrder(await getOrderRow(invoiceId), await loadEvents(invoiceId, false)) });
  } catch (error: any) {
    console.error("Error recording transaction hash:", error);
    res.status(500).json({ error: "Internal server error while recording your transaction hash." });
  }
});

// ---------------------------------------------------------------------------
// MoonPay card checkout (server-signed)
// ---------------------------------------------------------------------------

/** The customer's public IP, normalised out of IPv4-mapped IPv6 form. */
function requestClientIp(req: express.Request): string {
  const ip = (req.ip || "").trim();
  return ip.startsWith("::ffff:") ? ip.slice(7) : ip;
}

/**
 * Build (and sign) the MoonPay widget URL for one order. Every value comes from
 * the stored order, so the widget can only ever pay the right amount to the
 * address the ranch issued for that reference.
 */
function buildMoonPayUrl(row: any, req: express.Request): string {
  const params = new URLSearchParams();
  params.set("apiKey", MOONPAY_PUBLISHABLE_KEY);
  params.set("currencyCode", MOONPAY_CURRENCY_CODE);
  params.set("baseCurrencyCode", "usd");
  // quoteCurrencyAmount (an exact crypto amount) takes precedence over
  // baseCurrencyAmount, so the customer buys precisely what the order expects
  // instead of a fiat figure that MoonPay's fees are then deducted from.
  params.set("quoteCurrencyAmount", String(row.crypto_amount));
  params.set("walletAddress", row.crypto_address);
  params.set("email", row.email);
  // Appears beside the transaction in the MoonPay dashboard, which is what
  // staff use when they verify the deposit by hand.
  params.set("externalTransactionId", row.invoice_id);
  params.set("colorCode", "#8B4513");

  const base = APP_BASE_URL || `${req.protocol}://${req.get("host")}`;
  params.set("redirectURL", `${base}/api/orders/${row.invoice_id}/moonpay-return`);

  if (MOONPAY_INCLUDE_IP) {
    const ip = requestClientIp(req);
    if (ip) {
      params.set(
        "allowedIpAddress",
        crypto.createHmac("sha256", MOONPAY_SECRET_KEY).update(ip).digest("base64")
      );
    }
  }

  const url = `https://buy.moonpay.com?${params.toString()}`;
  // The signature covers the encoded query string exactly as it appears.
  const signature = crypto.createHmac("sha256", MOONPAY_SECRET_KEY).update(new URL(url).search).digest("base64");
  return `${url}&signature=${encodeURIComponent(signature)}`;
}

// What checkout is allowed to offer, so the browser never hardcodes a wallet.
app.get("/api/payment-config", lookupLimiter, (_req, res) => {
  res.json({
    success: true,
    cardCheckoutEnabled,
    moonpayCurrencyCode: cardCheckoutEnabled ? MOONPAY_CURRENCY_CODE : null,
    methods: {
      card: cardCheckoutEnabled,
      btc: Boolean(MERCHANT_BTC_ADDRESS),
      usdt: Boolean(MERCHANT_USDT_ADDRESS),
      doge: Boolean(MERCHANT_DOGE_ADDRESS),
    },
    addresses: {
      btc: MERCHANT_BTC_ADDRESS,
      usdt: MERCHANT_USDT_ADDRESS,
      doge: MERCHANT_DOGE_ADDRESS,
    },
  });
});

// Signed MoonPay widget URL for a single order.
app.get("/api/orders/:invoiceId/moonpay-url", lookupLimiter, async (req, res) => {
  try {
    if (!cardCheckoutEnabled) {
      res.status(503).json({
        error:
          "Card checkout is not configured on the server yet. Please use a cryptocurrency option or contact the ranch.",
      });
      return;
    }

    const invoiceId = cleanText(req.params.invoiceId, 40).toUpperCase();
    const row = await getOrderRow(invoiceId);
    if (!row) {
      res.status(404).json({ error: `No order found matching reference "${invoiceId}".` });
      return;
    }
    if (row.payment_method !== "card") {
      res.status(400).json({ error: "This order is not set up for card payment." });
      return;
    }
    if (["paid", "packing", "shipped", "delivered"].includes(row.status)) {
      res.status(409).json({ error: "This order is already paid - no further action is needed." });
      return;
    }
    if (row.status === "cancelled") {
      res.status(409).json({ error: "This order was cancelled. Please contact the ranch." });
      return;
    }

    res.json({ success: true, invoiceId, url: buildMoonPayUrl(row, req) });
  } catch (error: any) {
    console.error("Error building the MoonPay URL:", error);
    res.status(500).json({ error: "Internal server error while preparing the card checkout." });
  }
});

// Where MoonPay returns the customer (it appends transactionId and
// transactionStatus). This records a CLAIM for manual review - like the manually
// submitted hash it can never mark an order as paid.
app.get("/api/orders/:invoiceId/moonpay-return", async (req, res) => {
  const invoiceId = cleanText(req.params.invoiceId, 40).toUpperCase();
  const transactionId = cleanText(req.query.transactionId, 120);
  const transactionStatus = cleanText(req.query.transactionStatus, 40);

  try {
    const row = await getOrderRow(invoiceId);
    const closed = row && ["paid", "packing", "shipped", "delivered", "cancelled"].includes(row.status);
    if (row && transactionId && !closed) {
      await db.run(
        "UPDATE orders SET moonpay_tx_id = ?, status = CASE WHEN status = 'awaiting_payment' THEN 'under_review' ELSE status END, updated_at = ? WHERE invoice_id = ?",
        [transactionId, new Date().toISOString(), invoiceId]
      );
      await addEvent(
        invoiceId,
        "MoonPay transaction reported",
        [`MoonPay tx: ${transactionId}`, transactionStatus ? `status: ${transactionStatus}` : null]
          .filter(Boolean)
          .join(" · "),
        true
      );
    }
  } catch (error: any) {
    console.error("Error handling the MoonPay return:", error);
  }

  // Send the customer to their tracking stream either way.
  res.redirect(302, `${APP_BASE_URL ? `${APP_BASE_URL}/` : "/"}#tracking`);
});

// ---------------------------------------------------------------------------
// Staff endpoints (manual verification & manual logistics)
// ---------------------------------------------------------------------------

app.get("/api/admin/orders", requireAdmin, async (req, res) => {
  try {
    const status = cleanText(req.query.status, 40);
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 300);
    const filterStatus = ORDER_STATUSES.includes(status as OrderStatus) ? (status as OrderStatus) : null;

    const rows = filterStatus
      ? await db.all("SELECT * FROM orders WHERE status = ? ORDER BY id DESC LIMIT ?", [filterStatus, limit])
      : await db.all("SELECT * FROM orders ORDER BY id DESC LIMIT ?", [limit]);

    const eventsByOrder: Record<string, OrderEvent[]> = {};
    if (rows.length > 0) {
      const ids = rows.map((r: any) => r.invoice_id);
      const placeholders = ids.map(() => "?").join(", ");
      const eventRows = await db.all(
        `SELECT invoice_id, event, detail, at FROM order_events WHERE invoice_id IN (${placeholders}) ORDER BY id ASC`,
        ids
      );
      for (const e of eventRows) {
        if (!eventsByOrder[e.invoice_id]) eventsByOrder[e.invoice_id] = [];
        eventsByOrder[e.invoice_id].push({ event: e.event, detail: e.detail ?? null, at: e.at });
      }
    }

    const countRows = await db.all("SELECT status, COUNT(*) AS total FROM orders GROUP BY status");
    const counts: Record<string, number> = {};
    for (const c of countRows) counts[c.status] = c.total;

    res.json({
      success: true,
      orders: rows.map((r: any) => rowToOrder(r, eventsByOrder[r.invoice_id] || [])),
      counts,
    });
  } catch (error: any) {
    console.error("Error listing orders:", error);
    res.status(500).json({ error: "Internal server error while listing orders." });
  }
});

// Staff view of customer accounts and their login sessions. Passwords are never
// selected, so they cannot leak into the response.
app.get("/api/admin/users", requireAdmin, async (req, res) => {
  try {
    const rows = await db.all(`SELECT ${USER_COLUMNS} FROM users ORDER BY id DESC LIMIT 300`);
    const sessionRows = await db.all(
      "SELECT session_id, user_id, email, ip, user_agent, started_at, last_seen_at, ended_at FROM user_sessions ORDER BY id DESC LIMIT 1500"
    );

    // Keep the most recent 10 sessions per account.
    const sessionsByEmail = new Map<string, any[]>();
    for (const s of sessionRows) {
      const key = String(s.email || "").toLowerCase();
      const list = sessionsByEmail.get(key) || [];
      if (list.length < 10) {
        list.push({
          sessionId: s.session_id,
          ip: s.ip ?? null,
          userAgent: s.user_agent ?? null,
          startedAt: s.started_at,
          lastSeenAt: s.last_seen_at,
          endedAt: s.ended_at ?? null,
        });
        sessionsByEmail.set(key, list);
      }
    }

    const sinceUtc = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const usersCount = await db.get("SELECT COUNT(*) AS n FROM users");
    const sessions24h = await db.get("SELECT COUNT(*) AS n FROM user_sessions WHERE started_at >= ?", [sinceUtc]);
    const openSessions = await db.get("SELECT COUNT(*) AS n FROM user_sessions WHERE ended_at IS NULL");
    const totalSessions = await db.get("SELECT COUNT(*) AS n FROM user_sessions");

    res.json({
      success: true,
      counts: {
        users: usersCount?.n ?? 0,
        sessions24h: sessions24h?.n ?? 0,
        openSessions: openSessions?.n ?? 0,
        totalSessions: totalSessions?.n ?? 0,
      },
      // Without TRUST_PROXY the recorded IP is the reverse proxy's, not the
      // customer's - the portal shows a warning rather than pretending.
      trustProxyConfigured: Boolean(process.env.TRUST_PROXY),
      users: rows.map((row: any) => ({
        ...toAdminUser(row),
        sessions: sessionsByEmail.get(String(row.email || "").toLowerCase()) || [],
      })),
    });
  } catch (error: any) {
    console.error("Error listing customer accounts:", error);
    res.status(500).json({ error: "Internal server error while listing accounts." });
  }
});

// Manual payment verification: the ONLY way an order becomes paid.
app.post("/api/admin/orders/:invoiceId/verify", requireAdmin, async (req, res) => {
  try {
    const invoiceId = cleanText(req.params.invoiceId, 40).toUpperCase();
    const row = await getOrderRow(invoiceId);
    if (!row) {
      res.status(404).json({ error: `No order found matching reference "${invoiceId}".` });
      return;
    }

    const txHash = cleanText(req.body?.txHash, 120) || (row.tx_hash ?? null);
    const note = cleanText(req.body?.note, 400);
    const now = new Date().toISOString();

    await db.run(
      "UPDATE orders SET status = 'paid', tx_hash = ?, staff_note = COALESCE(NULLIF(?, ''), staff_note), updated_at = ? WHERE invoice_id = ?",
      [txHash, note, now, invoiceId]
    );

    const detail = [txHash ? `Tx: ${txHash}` : null, note || null].filter(Boolean).join(" · ") || null;
    await addEvent(invoiceId, STATUS_EVENT_LABELS.paid, detail, true);

    res.json({ success: true, order: rowToOrder(await getOrderRow(invoiceId), await loadEvents(invoiceId, true)) });
  } catch (error: any) {
    console.error("Error verifying payment:", error);
    res.status(500).json({ error: "Internal server error while verifying the payment." });
  }
});

// Manual logistics updates (packing / shipped + carrier details / delivered).
app.post("/api/admin/orders/:invoiceId/status", requireAdmin, async (req, res) => {
  try {
    const invoiceId = cleanText(req.params.invoiceId, 40).toUpperCase();
    const nextStatus = cleanText(req.body?.status, 40) as OrderStatus;

    if (!ORDER_STATUSES.includes(nextStatus)) {
      res.status(400).json({ error: `status must be one of: ${ORDER_STATUSES.join(", ")}` });
      return;
    }

    const row = await getOrderRow(invoiceId);
    if (!row) {
      res.status(404).json({ error: `No order found matching reference "${invoiceId}".` });
      return;
    }

    const carrier = cleanText(req.body?.carrier, 120);
    const trackingNumber = cleanText(req.body?.trackingNumber, 120);
    const txHash = cleanText(req.body?.txHash, 120);
    const note = cleanText(req.body?.note, 400);
    const now = new Date().toISOString();

    await db.run(
      `UPDATE orders SET
         status = ?,
         carrier = COALESCE(NULLIF(?, ''), carrier),
         tracking_number = COALESCE(NULLIF(?, ''), tracking_number),
         tx_hash = COALESCE(NULLIF(?, ''), tx_hash),
         staff_note = COALESCE(NULLIF(?, ''), staff_note),
         updated_at = ?
       WHERE invoice_id = ?`,
      [nextStatus, carrier, trackingNumber, txHash, note, now, invoiceId]
    );

    if (carrier || trackingNumber) {
      await addEvent(
        invoiceId,
        "Logistics details updated",
        [carrier ? `Carrier: ${carrier}` : null, trackingNumber ? `Tracking: ${trackingNumber}` : null]
          .filter(Boolean)
          .join(" · "),
        true
      );
    }

    const detail = [note || null].filter(Boolean).join(" · ") || null;
    await addEvent(invoiceId, STATUS_EVENT_LABELS[nextStatus], detail, true);

    res.json({ success: true, order: rowToOrder(await getOrderRow(invoiceId), await loadEvents(invoiceId, true)) });
  } catch (error: any) {
    console.error("Error updating order status:", error);
    res.status(500).json({ error: "Internal server error while updating the order." });
  }
});

// Configure Vite or Static files depending on environment
async function setupServer() {
  // The API routes need the database open, so initialise it before listening.
  await setupDatabase();

  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite dev middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static files in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error("Failed to start server:", err);
});
