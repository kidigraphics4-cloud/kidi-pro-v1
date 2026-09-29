import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  RefreshCw,
  KeyRound,
  Copy,
  Check,
  ExternalLink,
  AlertCircle,
  CheckCircle2,
  Truck,
  Package,
  XCircle,
  LogOut,
  Clock,
  Users
} from "lucide-react";
import AdminUsers from "./AdminUsers";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_DESCRIPTIONS,
  ORDER_STATUS_TONE,
  PAYMENT_METHOD_LABELS
} from "../orderStatus";
import { OrderStatus, ServerOrder } from "../types";

/**
 * Staff order portal.
 *
 * Payment capture is manual by design: the customer pays to a ranch wallet (or
 * through the MoonPay card on-ramp) and reports the transaction hash. Staff check
 * the hash against the receiving address in a block explorer and only then mark
 * the order as paid. Shipping progress is likewise advanced by hand from here.
 *
 * The access token is a shared secret (ADMIN_TOKEN on the server) held in
 * sessionStorage only, so closing the tab signs you out.
 */

interface AdminOrdersProps {
  darkMode?: boolean;
}

type Filter = "queue" | "all" | OrderStatus;

const TOKEN_KEY = "ranch_admin_token";

const money = (value: number) => `$${Number(value || 0).toFixed(2)}`;

const formatDate = (iso?: string) => {
  if (!iso) return "-";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString();
};

/** Block-explorer deep link so staff can check a deposit in one click. */
function explorerUrl(method: string, address: string, txHash?: string | null): string | null {
  const isBtc = method === "btc";
  const base = txHash
    ? isBtc
      ? "https://mempool.space/tx/"
      : "https://tronscan.org/#/transaction/"
    : isBtc
      ? "https://mempool.space/address/"
      : "https://tronscan.org/#/address/";
  const value = txHash || address;
  if (!value) return null;
  return `${base}${value}`;
}

const toneClasses: Record<string, string> = {
  amber: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30",
  blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
  emerald: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  red: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
};

export default function AdminOrders({ darkMode = false }: AdminOrdersProps) {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem(TOKEN_KEY) || "");
  const [tab, setTab] = useState<"orders" | "users">("orders");
  const [tokenInput, setTokenInput] = useState("");
  const [orders, setOrders] = useState<ServerOrder[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState<Filter>("queue");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");
  const [copiedKey, setCopiedKey] = useState("");
  const [drafts, setDrafts] = useState<Record<string, { carrier: string; tracking: string; tx: string; note: string }>>({});

  const card = darkMode ? "bg-[#141414] border-white/10 text-white" : "bg-white border-[#1A1A1A]/10 text-[#1A1A1A]";
  const muted = darkMode ? "text-white/50" : "text-[#1A1A1A]/50";
  const field = `w-full border px-3 py-2 font-mono text-xs focus:outline-none ${
    darkMode
      ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#FF6347]"
      : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#800020]"
  }`;

  const getDraft = (order: ServerOrder) =>
    drafts[order.invoiceId] ?? {
      carrier: order.carrier || "",
      tracking: order.trackingNumber || "",
      tx: order.txHash || "",
      note: "",
    };

  const updateDraft = (invoiceId: string, patch: Partial<{ carrier: string; tracking: string; tx: string; note: string }>) => {
    setDrafts((prev) => ({
      ...prev,
      [invoiceId]: { ...(prev[invoiceId] ?? { carrier: "", tracking: "", tx: "", note: "" }), ...patch },
    }));
  };

  const loadOrders = useCallback(
    async (activeToken: string) => {
      if (!activeToken) return;
      setLoading(true);
      setError("");
      try {
        const response = await fetch("/api/admin/orders?limit=200", {
          headers: { "x-admin-token": activeToken },
        });
        const data = await response.json().catch(() => null);

        if (response.status === 401) {
          sessionStorage.removeItem(TOKEN_KEY);
          setToken("");
          setOrders([]);
          setError("That staff token was rejected. Please check ADMIN_TOKEN on the server.");
          return;
        }
        if (!response.ok) {
          throw new Error(data?.error || `Could not load orders (${response.status}).`);
        }

        setOrders(data.orders || []);
        setCounts(data.counts || {});
      } catch (err: any) {
        setError(err?.message || "Could not load orders.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Only poll the order queue while it is the tab on screen.
  useEffect(() => {
    if (!token || tab !== "orders") return;
    loadOrders(token);
    const interval = setInterval(() => loadOrders(token), 30_000);
    return () => clearInterval(interval);
  }, [token, tab, loadOrders]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const candidate = tokenInput.trim();
    if (!candidate) return;

    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/orders?limit=1", { headers: { "x-admin-token": candidate } });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error || `Sign in failed (${response.status}).`);
      }
      sessionStorage.setItem(TOKEN_KEY, candidate);
      setToken(candidate);
      setTokenInput("");
    } catch (err: any) {
      setError(err?.message || "Sign in failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken("");
    setOrders([]);
    setCounts({});
    setDrafts({});
  };

  const copyToClipboard = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 2000);
  };

  /** Manual verification - the single action that marks an order as paid. */
  const verifyPayment = async (order: ServerOrder) => {
    const draft = getDraft(order);
    setBusyId(order.invoiceId);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.invoiceId)}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify({ txHash: draft.tx.trim(), note: draft.note.trim() }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || "Could not verify this payment.");

      setOrders((prev) => prev.map((o) => (o.invoiceId === order.invoiceId ? data.order : o)));
      setNotice(`${order.invoiceId} marked as paid.`);
      loadOrders(token);
    } catch (err: any) {
      setError(err?.message || "Could not verify this payment.");
    } finally {
      setBusyId("");
    }
  };

  const updateStatus = async (order: ServerOrder, status: OrderStatus, extra?: { carrier?: string; tracking?: string }) => {
    const draft = getDraft(order);
    setBusyId(order.invoiceId);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(order.invoiceId)}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify({
          status,
          carrier: extra?.carrier ?? draft.carrier.trim(),
          trackingNumber: extra?.tracking ?? draft.tracking.trim(),
          note: draft.note.trim(),
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error || "Could not update this order.");

      setOrders((prev) => prev.map((o) => (o.invoiceId === order.invoiceId ? data.order : o)));
      setNotice(`${order.invoiceId} updated to "${ORDER_STATUS_LABELS[status]}".`);
      loadOrders(token);
    } catch (err: any) {
      setError(err?.message || "Could not update this order.");
    } finally {
      setBusyId("");
    }
  };

  const queueCount = (counts.awaiting_payment || 0) + (counts.under_review || 0);

  const visibleOrders = useMemo(() => {
    if (filter === "all") return orders;
    if (filter === "queue") {
      return orders.filter((o) => o.status === "awaiting_payment" || o.status === "under_review");
    }
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  const filterChips: { id: Filter; label: string; count: number }[] = [
    { id: "queue", label: "Payment queue", count: queueCount },
    { id: "paid", label: "Paid", count: counts.paid || 0 },
    { id: "packing", label: "Packing", count: counts.packing || 0 },
    { id: "shipped", label: "In transit", count: counts.shipped || 0 },
    { id: "delivered", label: "Delivered", count: counts.delivered || 0 },
    { id: "cancelled", label: "Cancelled", count: counts.cancelled || 0 },
    { id: "all", label: "All", count: orders.length },
  ];

  // ---------------------------------------------------------------- sign in
  if (!token) {
    return (
      <div className={`max-w-md mx-auto border p-8 shadow-sm ${card}`}>
        <div className="flex items-center gap-3 mb-4">
          <ShieldCheck className={`w-6 h-6 ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`} />
          <h2 className="font-sans text-xl font-bold">Ranch Staff Portal</h2>
        </div>
        <p className={`font-sans text-xs leading-relaxed mb-6 ${muted}`}>
          Enter the staff access token to review customer deposits and update shipping progress. Payment verification
          is always manual — this portal never marks an order as paid on its own.
        </p>

        <form onSubmit={handleSignIn} className="flex flex-col gap-3">
          <label className="font-mono text-[9px] uppercase tracking-wider opacity-60">Staff access token</label>
          <input
            type="password"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="ADMIN_TOKEN from the server .env"
            className={field}
            autoFocus
          />
          <button
            type="submit"
            disabled={loading || !tokenInput.trim()}
            className={`flex items-center justify-center gap-2 py-3 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              darkMode ? "bg-[#FF6347] text-black hover:bg-white" : "bg-[#800020] text-white hover:bg-[#6F350A]"
            }`}
          >
            <KeyRound className="w-4 h-4" />
            {loading ? "Checking…" : "Unlock order queue"}
          </button>
        </form>

        {error && (
          <div className="mt-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 p-3 text-[11px] text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <p className={`mt-5 font-mono text-[9px] leading-relaxed ${muted}`}>
          The token is kept in this tab only. If the server has no ADMIN_TOKEN configured, the portal stays locked and
          no order can be verified.
        </p>
      </div>
    );
  }

  // ---------------------------------------------------------------- tabs
  const renderTabs = () => (
    <div className="flex flex-wrap gap-2">
      {[
        { id: "orders" as const, label: `Orders${queueCount > 0 ? ` (${queueCount})` : ""}`, icon: Package },
        { id: "users" as const, label: "Customer accounts", icon: Users },
      ].map((entry) => {
        const Icon = entry.icon;
        const active = tab === entry.id;
        return (
          <button
            key={entry.id}
            type="button"
            onClick={() => setTab(entry.id)}
            className={`flex items-center gap-2 px-4 py-2.5 border font-mono text-[10px] font-bold uppercase tracking-widest transition-colors ${
              active
                ? darkMode
                  ? "bg-[#FF6347]/15 border-[#FF6347] text-[#FF6347]"
                  : "bg-[#800020]/10 border-[#800020] text-[#800020]"
                : darkMode
                  ? "border-white/10 text-white/60 hover:text-white"
                  : "border-[#1A1A1A]/10 text-[#1A1A1A]/60 hover:text-[#1A1A1A]"
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            {entry.label}
          </button>
        );
      })}
    </div>
  );

  /** The server rejected the token while loading accounts: sign out cleanly. */
  const handleUnauthorized = (message: string) => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken("");
    setOrders([]);
    setCounts({});
    setError(message);
  };

  // ---------------------------------------------------------------- accounts
  if (tab === "users") {
    return (
      <div className="space-y-5">
        {renderTabs()}
        <AdminUsers token={token} darkMode={darkMode} onUnauthorized={handleUnauthorized} />
      </div>
    );
  }

  // ---------------------------------------------------------------- portal
  return (
    <div className="space-y-5">
      {renderTabs()}
      <div className={`border p-6 sm:p-8 shadow-sm ${card}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className={`font-mono text-[9px] uppercase tracking-[0.2em] font-bold ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`}>
              Manual payment verification
            </span>
            <h1 className="font-sans text-2xl sm:text-3xl font-normal italic mt-1">Order Control Desk</h1>
            <p className={`font-sans text-xs mt-2 ${muted}`}>
              {queueCount === 0
                ? "No deposits are waiting for review."
                : `${queueCount} order${queueCount === 1 ? "" : "s"} waiting for payment review.`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadOrders(token)}
              disabled={loading}
              className={`flex items-center gap-2 px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest border transition-colors disabled:opacity-50 ${
                darkMode ? "border-white/20 hover:bg-white/10" : "border-[#1A1A1A]/15 hover:bg-[#1A1A1A]/5"
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className={`flex items-center gap-2 px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest border transition-colors ${
                darkMode ? "border-white/20 hover:bg-white/10" : "border-[#1A1A1A]/15 hover:bg-[#1A1A1A]/5"
              }`}
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-6">
          {filterChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilter(chip.id)}
              className={`px-3 py-2 border font-mono text-[10px] uppercase tracking-wider transition-colors ${
                filter === chip.id
                  ? darkMode
                    ? "bg-[#FF6347]/15 border-[#FF6347] text-[#FF6347] font-bold"
                    : "bg-[#800020]/10 border-[#800020] text-[#800020] font-bold"
                  : darkMode
                    ? "border-white/10 text-white/60 hover:text-white"
                    : "border-[#1A1A1A]/10 text-[#1A1A1A]/60 hover:text-[#1A1A1A]"
              }`}
            >
              {chip.label} ({chip.count})
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 p-4 text-[11px] text-red-700 dark:text-red-300 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 p-4 text-[11px] text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      )}

      {visibleOrders.length === 0 && !loading && (
        <div className={`border border-dashed p-10 text-center font-mono text-[10px] uppercase tracking-wider ${card} ${muted}`}>
          Nothing in this queue.
        </div>
      )}

      {visibleOrders.map((order) => {
        const draft = getDraft(order);
        const tone = toneClasses[ORDER_STATUS_TONE[order.status]];
        const busy = busyId === order.invoiceId;
        const isPaid = ["paid", "packing", "shipped", "delivered"].includes(order.status);
        const explorerAddress = explorerUrl(order.paymentMethod, order.crypto.address);
        const explorerTx = order.txHash ? explorerUrl(order.paymentMethod, order.crypto.address, order.txHash) : null;

        return (
          <div key={order.invoiceId} className={`border shadow-sm ${card}`}>
            {/* Header */}
            <div className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 border-b ${darkMode ? "border-white/10" : "border-[#1A1A1A]/10"}`}>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-bold">{order.invoiceId}</span>
                <span className={`px-2 py-1 border font-mono text-[9px] uppercase tracking-wider ${tone}`}>
                  {ORDER_STATUS_LABELS[order.status]}
                </span>
              </div>
              <div className="flex items-center gap-4 font-mono text-xs">
                <span className={`${muted} uppercase text-[9px] tracking-wider`}>{PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod}</span>
                <span className="font-bold">{money(order.total)}</span>
              </div>
            </div>

            <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Payment side */}
              <div className="space-y-3">
                <span className={`font-mono text-[9px] uppercase tracking-widest font-bold ${muted}`}>Payment to verify</span>

                <div className={`border p-3 ${darkMode ? "border-white/10 bg-white/5" : "border-[#1A1A1A]/10 bg-[#F8F7F4]"}`}>
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className={`block font-mono text-[9px] uppercase tracking-wider mb-1 ${muted}`}>
                        Expected {order.crypto.symbol}
                      </span>
                      <span className="font-mono text-sm font-bold">
                        {order.crypto.amount} {order.crypto.symbol}
                      </span>
                      <span className={`block font-mono text-[9px] mt-1 ${muted}`}>
                        @ {money(order.crypto.usdRate)} / unit
                      </span>
                    </div>
                  </div>
                </div>

                <div className={`border p-3 ${darkMode ? "border-white/10 bg-white/5" : "border-[#1A1A1A]/10 bg-[#F8F7F4]"}`}>
                  <span className={`block font-mono text-[9px] uppercase tracking-wider mb-1 ${muted}`}>Receiving address</span>
                  <div className="flex items-start gap-2">
                    <code className="text-[11px] break-all flex-1">{order.crypto.address}</code>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(`${order.invoiceId}-addr`, order.crypto.address)}
                      className={`p-1.5 border transition-colors ${darkMode ? "border-white/10 hover:bg-white/10" : "border-[#1A1A1A]/10 hover:bg-[#1A1A1A]/5"}`}
                      title="Copy address"
                    >
                      {copiedKey === `${order.invoiceId}-addr` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    {explorerAddress && (
                      <a
                        href={explorerAddress}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`p-1.5 border transition-colors ${darkMode ? "border-white/10 hover:bg-white/10" : "border-[#1A1A1A]/10 hover:bg-[#1A1A1A]/5"}`}
                        title="Open in block explorer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div>
                  <label className={`block font-mono text-[9px] uppercase tracking-wider mb-1 ${muted}`}>
                    Customer-reported transaction hash
                  </label>
                  <input
                    type="text"
                    value={draft.tx}
                    onChange={(e) => updateDraft(order.invoiceId, { tx: e.target.value })}
                    placeholder="Paste the hash you matched on the explorer"
                    className={field}
                  />
                  {order.txHash && (
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`font-mono text-[10px] break-all ${muted}`}>
                        customer submitted: {order.txHash}
                      </span>
                      {explorerTx && (
                        <a href={explorerTx} target="_blank" rel="noopener noreferrer" className="shrink-0 underline font-mono text-[10px]">
                          check
                        </a>
                      )}
                    </div>
                  )}

                  {/* MoonPay's own reference, for looking the payment up in the
                      MoonPay dashboard (no webhook is used, so this arrives via
                      the widget's return redirect or not at all). */}
                  {order.moonpayTxId && (
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`font-mono text-[10px] break-all ${muted}`}>
                        MoonPay tx: {order.moonpayTxId}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(`${order.invoiceId}-moonpay`, order.moonpayTxId || "")}
                        className={`shrink-0 p-1 border transition-colors ${
                          darkMode ? "border-white/10 hover:bg-white/10" : "border-[#1A1A1A]/10 hover:bg-[#1A1A1A]/5"
                        }`}
                        title="Copy the MoonPay transaction reference"
                      >
                        {copiedKey === `${order.invoiceId}-moonpay` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className={`block font-mono text-[9px] uppercase tracking-wider mb-1 ${muted}`}>
                    Internal note (also stored on the order)
                  </label>
                  <input
                    type="text"
                    value={draft.note}
                    onChange={(e) => updateDraft(order.invoiceId, { note: e.target.value })}
                    placeholder="e.g. matched 840 USDT on Tronscan"
                    className={field}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => verifyPayment(order)}
                  disabled={busy || isPaid}
                  className={`w-full flex items-center justify-center gap-2 py-3 font-mono text-[10px] font-bold uppercase tracking-widest transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                    darkMode ? "bg-[#FF6347] text-black hover:bg-white" : "bg-[#800020] text-white hover:bg-[#6F350A]"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  {isPaid ? "Payment already verified" : busy ? "Saving…" : "Mark payment verified"}
                </button>

                <p className={`font-mono text-[9px] leading-relaxed ${muted}`}>
                  Confirm the amount and address in the explorer yourself before verifying. This is the only action
                  that releases the order for butchering.
                </p>
              </div>

              {/* Customer + logistics side */}
              <div className="space-y-3">
                <span className={`font-mono text-[9px] uppercase tracking-widest font-bold ${muted}`}>Customer & logistics</span>

                <div className={`border p-3 font-sans text-xs space-y-1.5 ${darkMode ? "border-white/10 bg-white/5" : "border-[#1A1A1A]/10 bg-[#F8F7F4]"}`}>
                  <div><strong>{order.shippingAddress.name}</strong></div>
                  <div>{order.shippingAddress.email}</div>
                  <div>{order.shippingAddress.phone}</div>
                  <div className={muted}>{order.shippingAddress.address}</div>
                  <div className={`font-mono text-[10px] pt-1.5 ${muted}`}>placed {formatDate(order.createdAt)}</div>
                </div>

                <div className={`border p-3 font-mono text-[11px] space-y-1 ${darkMode ? "border-white/10 bg-white/5" : "border-[#1A1A1A]/10 bg-[#F8F7F4]"}`}>
                  {order.items.map((line) => (
                    <div key={line.packageId} className="flex justify-between gap-3">
                      <span className="truncate">{line.quantity} × {line.packageName}</span>
                      <span>{money(line.unitPrice * line.quantity)}</span>
                    </div>
                  ))}
                  <div className={`flex justify-between pt-1.5 border-t ${darkMode ? "border-white/10" : "border-[#1A1A1A]/10"}`}>
                    <span>Tracking fee</span>
                    <span>{money(order.trackingFee)}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>{money(order.total)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={`block font-mono text-[9px] uppercase tracking-wider mb-1 ${muted}`}>Carrier</label>
                    <input
                      type="text"
                      value={draft.carrier}
                      onChange={(e) => updateDraft(order.invoiceId, { carrier: e.target.value })}
                      placeholder="e.g. Estes Express"
                      className={field}
                    />
                  </div>
                  <div>
                    <label className={`block font-mono text-[9px] uppercase tracking-wider mb-1 ${muted}`}>Tracking number</label>
                    <input
                      type="text"
                      value={draft.tracking}
                      onChange={(e) => updateDraft(order.invoiceId, { tracking: e.target.value })}
                      placeholder="LTL PRO number"
                      className={field}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => updateStatus(order, "packing")}
                    disabled={busy}
                    className={`flex items-center justify-center gap-2 py-2.5 border font-mono text-[9px] font-bold uppercase tracking-wider transition-colors disabled:opacity-40 ${darkMode ? "border-white/15 hover:bg-white/10" : "border-[#1A1A1A]/15 hover:bg-[#1A1A1A]/5"}`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    Packing
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(order, "shipped")}
                    disabled={busy}
                    className={`flex items-center justify-center gap-2 py-2.5 border font-mono text-[9px] font-bold uppercase tracking-wider transition-colors disabled:opacity-40 ${darkMode ? "border-white/15 hover:bg-white/10" : "border-[#1A1A1A]/15 hover:bg-[#1A1A1A]/5"}`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Shipped
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(order, "delivered")}
                    disabled={busy}
                    className={`flex items-center justify-center gap-2 py-2.5 border font-mono text-[9px] font-bold uppercase tracking-wider transition-colors disabled:opacity-40 ${darkMode ? "border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10" : "border-emerald-600/30 text-emerald-700 hover:bg-emerald-500/10"}`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Delivered
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(order, "cancelled")}
                    disabled={busy}
                    className={`flex items-center justify-center gap-2 py-2.5 border font-mono text-[9px] font-bold uppercase tracking-wider transition-colors disabled:opacity-40 ${darkMode ? "border-red-500/40 text-red-400 hover:bg-red-500/10" : "border-red-600/30 text-red-700 hover:bg-red-500/10"}`}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                </div>

                <p className={`font-sans text-[10px] leading-relaxed ${muted}`}>
                  {ORDER_STATUS_DESCRIPTIONS[order.status]}
                </p>

                {order.events && order.events.length > 0 && (
                  <div className={`border-t pt-3 ${darkMode ? "border-white/10" : "border-[#1A1A1A]/10"}`}>
                    <span className={`font-mono text-[9px] uppercase tracking-widest font-bold ${muted}`}>History</span>
                    <div className="mt-2 space-y-1.5">
                      {[...order.events].reverse().map((event, index) => (
                        <div key={`${event.at}-${index}`} className={`flex items-start gap-2 font-mono text-[10px] ${muted}`}>
                          <Clock className="w-3 h-3 shrink-0 mt-0.5" />
                          <span className="flex-1">
                            <span className={darkMode ? "text-white/80" : "text-[#1A1A1A]/80"}>{event.event}</span>
                            {event.detail ? ` — ${event.detail}` : ""}
                            <span className="block opacity-60">{formatDate(event.at)}</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
