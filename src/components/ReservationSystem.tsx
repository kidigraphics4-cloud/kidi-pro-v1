import React, { useState, useEffect } from "react";
import { BEEF_PACKAGES, RANCH_INFO, findProductById } from "../data";
import { priceCart } from "../pricing";
import { ORDER_STATUS_LABELS } from "../orderStatus";
import { User, CartItem, Invoice, ServerOrder, PaymentConfig } from "../types";
import { 
  ShoppingCart, ShieldCheck, CreditCard, Lock, Copy, Check, 
  ArrowRight, Users, Sparkles, RefreshCw, AlertCircle, Phone, 
  MapPin, Mail, Landmark, FileText, CheckCircle, Bitcoin, Coins, QrCode, Clock
} from "lucide-react";

interface CheckoutPortalProps {
  cartItems: CartItem[];
  onUpdateCartQty: (packageId: string, quantity: number) => void;
  onClearCart: () => void;
  user: User | null;
  onLogin: (userData: User) => void;
  darkMode?: boolean;
  onCheckoutComplete?: (invoice: Invoice) => void;
  onShopRedirect?: () => void;
  onNavigate?: (screenId: string) => void;
}

export default function ReservationSystem({
  cartItems,
  onUpdateCartQty,
  onClearCart,
  user,
  onLogin,
  darkMode = false,
  onCheckoutComplete,
  onShopRedirect,
  onNavigate
}: CheckoutPortalProps) {
  // Navigation tabs for Auth
  const [authTab, setAuthTab] = useState<"login" | "signup">("signup");
  
  // Login / Signup Inputs
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authAddress, setAuthAddress] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");

  // Copy Tracking Code state
  const [copied, setCopied] = useState(false);
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const [copiedAddress, setCopiedAddress] = useState(false);
  const handleCopyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2000);
  };

  // Shipping details form
  const [shippingName, setShippingName] = useState("");
  const [shippingEmail, setShippingEmail] = useState("");
  const [shippingPhone, setShippingPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");

  // Sync shipping details with logged in user
  useEffect(() => {
    if (user) {
      setShippingName(user.name);
      setShippingEmail(user.email);
      setShippingPhone(user.phone);
      setShippingAddress(user.address);
    }
  }, [user]);

  // Payment methods and deposit addresses are owned by the server. The browser
  // must never hardcode a wallet: the MoonPay widget URL is signed server-side
  // from the stored order, so what the customer pays and where it lands are
  // guaranteed to match the order record.
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig | null>(null);
  const cardEnabled = paymentConfig ? paymentConfig.methods.card : true;
  const dogeEnabled = Boolean(paymentConfig?.methods?.doge);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "btc" | "usdt" | "doge">("card");
  const [moonpayError, setMoonpayError] = useState("")

  // NOTE: raw card number / CVV fields are intentionally absent. Card payments
  // are captured by the MoonPay hosted page, so this app never sees them.

  // Remember login state on this device
  const [rememberMe, setRememberMe] = useState(true);
  const [savedAccounts, setSavedAccounts] = useState<any[]>([]);

  useEffect(() => {
    // Load existing users for easy fast relogin listing
    const rawUsers = localStorage.getItem("ranch_users");
    if (rawUsers) {
      try {
        setSavedAccounts(JSON.parse(rawUsers));
      } catch (err) {
        console.error(err);
      }
    }

    // Prefill remembered credentials
    const remembered = localStorage.getItem("ranch_remembered_credentials");
    if (remembered) {
      try {
        const { email, password } = JSON.parse(remembered);
        setAuthEmail(email);
        setAuthPassword(password);
      } catch (err) {
        console.error(err);
      }
    }
  }, []);

  useEffect(() => {
    // Load which payment routes the server can actually offer.
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/payment-config");
        if (!response.ok) return;
        const data = await response.json();
        if (!cancelled && data?.methods) setPaymentConfig(data as PaymentConfig);
      } catch (err) {
        console.error("Could not load the payment configuration:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Never leave the customer on a dead end: if card checkout is not configured
  // on the server, move them to a crypto route that has an address.
  useEffect(() => {
    if (!paymentConfig) return;
    if (paymentMethod === "card" && !paymentConfig.methods.card) {
      setPaymentMethod(paymentConfig.methods.usdt ? "usdt" : paymentConfig.methods.btc ? "btc" : "usdt");
    }
  }, [paymentConfig, paymentMethod]);

  // Checkout loading state
  const [processingState, setProcessingState] = useState<string | null>(null);
  const [validationPopup, setValidationPopup] = useState("");
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [checkoutError, setCheckoutError] = useState("");

  // Customer-reported deposit (a claim that staff verify manually)
  const [txHashInput, setTxHashInput] = useState("");
  const [txSubmitting, setTxSubmitting] = useState(false);
  const [txError, setTxError] = useState("");
  const [txSubmitted, setTxSubmitted] = useState(false);

  // Cart Calculations - delegated to the shared pricing module. The server
  // re-prices the cart with the same module, so the amount shown here is exactly
  // what gets stored on the order and what staff verify against.
  const { subtotal, trackingFee, shipping, total } = priceCart(cartItems);

  // Calculate analytics for logged-in user review
  const getOrderAnalytics = () => {
    let totalWeight = 0;
    let totalSavings = 0;
    cartItems.forEach((item) => {
      const pkg = findProductById(item.packageId);
      if (pkg) {
        totalWeight += pkg.weightLbs * item.quantity;
        totalSavings += (pkg.regularPrice - pkg.salePrice) * item.quantity;
      }
    });
    const estServings = totalWeight * 2; // ~0.5 lbs per serving
    const freezerCuFt = (totalWeight / 35).toFixed(1);
    const avgMealCost = estServings > 0 ? (total / estServings).toFixed(2) : "0.00";
    return { totalWeight, totalSavings, estServings, freezerCuFt, avgMealCost };
  };

  const analytics = getOrderAnalytics();

  // Deposit address issued by the server for this order. The fallback (for very
  // old local receipts) also comes from the server config, never a constant.
  const depositAddress =
    invoice?.cryptoAddress ||
    (invoice?.paymentMethod === "btc" ? paymentConfig?.addresses?.btc : paymentConfig?.addresses?.usdt) ||
    "";

  // Backend Signup handler
  const handleLocalSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (!authName || !authEmail || !authPhone || !authAddress || !authPassword) {
      setAuthError("All fields are required to create an account.");
      return;
    }
    
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: authName, email: authEmail, phone: authPhone, address: authAddress, password: authPassword })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setAuthError(data.error || "Failed to register account.");
        return;
      }
      
      if (rememberMe) {
        localStorage.setItem("ranch_remembered_credentials", JSON.stringify({ email: authEmail, password: authPassword }));
      } else {
        localStorage.removeItem("ranch_remembered_credentials");
      }
      
      onLogin(data.user);
    } catch (err) {
      setAuthError("Network error connecting to the server.");
    }
  };

  // Backend Login handler
  const handleLocalLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (!authEmail || !authPassword) {
      setAuthError("Email and Password are required.");
      return;
    }

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setAuthError(data.error || "Invalid email or password.");
        return;
      }
      
      if (rememberMe) {
        localStorage.setItem("ranch_remembered_credentials", JSON.stringify({ email: authEmail, password: authPassword }));
      } else {
        localStorage.removeItem("ranch_remembered_credentials");
      }
      
      onLogin(data.user);
    } catch (err) {
      setAuthError("Network error connecting to the server.");
    }
  };

  // Address validation: Enforces a valid, complete delivery home address
  const isValidHomeAddress = (addressStr: string): boolean => {
    const trimmed = addressStr.trim();
    if (trimmed.length < 10) return false;
    
    // Check for a street number (at least one sequence of digits)
    const hasStreetNumber = /\d+/.test(trimmed);
    
    // Check for some text letters representing the street name / city
    const hasStreetText = /[a-zA-Z]{3,}/.test(trimmed);
    
    // Check for a valid US State abbreviation or common indicators
    const hasStateOrZip = (/\b[A-Z]{2}\b/i.test(trimmed) || /\b\d{5}\b/.test(trimmed));
    
    return hasStreetNumber && hasStreetText && hasStateOrZip;
  };


  const finalizeCheckout = async (txHash?: string) => {
    setCheckoutError("");
    setProcessingState("Recording your order and reserving your share...");

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cartItems,
          shippingAddress: {
            name: shippingName,
            email: shippingEmail,
            phone: shippingPhone,
            address: shippingAddress
          },
          paymentMethod,
          txHash: txHash || undefined
        })
      });

      const data = await response.json().catch(() => null);

      // Never fabricate an order locally: without a server-side record there is
      // nothing for ranch staff to verify the payment against.
      if (!response.ok || !data?.order) {
        throw new Error(data?.error || "The ranch order server could not record this order. Please try again.");
      }

      const serverOrder: ServerOrder = data.order;

      const newInvoice: Invoice = {
        id: serverOrder.invoiceId,
        items: serverOrder.items.map((line) => ({
          packageId: line.packageId,
          packageName: line.packageName,
          quantity: line.quantity,
          price: line.unitPrice
        })),
        subtotal: serverOrder.subtotal,
        shipping: serverOrder.shipping,
        trackingFee: serverOrder.trackingFee,
        total: serverOrder.total,
        paymentMethod: serverOrder.paymentMethod,
        cryptoPaidAmount: serverOrder.crypto.amount,
        cryptoSymbol: serverOrder.crypto.symbol,
        cryptoAddress: serverOrder.crypto.address,
        status:
          serverOrder.status === "awaiting_payment" || serverOrder.status === "under_review" ? "pending" : "paid",
        date: new Date(serverOrder.createdAt).toLocaleDateString(),
        shippingAddress: serverOrder.shippingAddress,
        serverStatus: serverOrder.status,
        serverUpdatedAt: serverOrder.updatedAt,
        txHash: serverOrder.txHash,
        carrier: serverOrder.carrier,
        trackingNumber: serverOrder.trackingNumber
      };


      setInvoice(newInvoice);
      
      const existingInvoicesRaw = localStorage.getItem("ranch_invoices");
      const existingInvoices: Invoice[] = existingInvoicesRaw ? JSON.parse(existingInvoicesRaw) : [];
      const withoutDuplicate = existingInvoices.filter((inv) => inv.id !== newInvoice.id);
      withoutDuplicate.push(newInvoice);
      localStorage.setItem("ranch_invoices", JSON.stringify(withoutDuplicate.slice(-25)));
      // Send the next visit straight to the live tracking stream for this order.
      localStorage.setItem("ranch_active_tracking_id", newInvoice.id);

      onClearCart();

      if (onCheckoutComplete) {
        onCheckoutComplete(newInvoice);
      }

      return newInvoice;
    } catch (err: any) {
      setCheckoutError(
        err?.message || "There was an error placing your order. Nothing was charged - please try again."
      );
      return null;
    } finally {
      setProcessingState(null);
    }
  };

  // Checkout: record the order server-side first, then hand the customer their
  // payment route. Deposits are verified MANUALLY by ranch staff, so there is no
  // simulated gateway/mempool progress here - only real network work.
  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValidHomeAddress(shippingAddress)) {
      setValidationPopup("Please enter a valid, complete delivery home address (including street number, street name, city, state, and ZIP) so our refrigerated cold-freight carrier can correctly route your sub-zero container.");
      return;
    }

    // A card payment can only be started once the order exists, because the
    // MoonPay URL is signed server-side from that order. Open the window inside
    // this click (so popup blockers allow it) and point it at the signed URL.
    const cardWindow = paymentMethod === "card" ? window.open("", "_blank", "width=480,height=650") : null;

    const created = await finalizeCheckout();

    if (paymentMethod === "card") {
      if (!created) {
        cardWindow?.close();
        return;
      }
      try {
        const response = await fetch(`/api/orders/${encodeURIComponent(created.id)}/moonpay-url`);
        const data = await response.json().catch(() => null);
        if (!response.ok || !data?.url) {
          throw new Error(data?.error || "Card checkout is unavailable right now.");
        }
        if (cardWindow && !cardWindow.closed) {
          cardWindow.location.href = data.url;
        }
        // If the popup was blocked or closed, the receipt shows a button that
        // opens the same signed URL from a fresh click.
      } catch (err: any) {
        cardWindow?.close();
        setMoonpayError(err?.message || "Card checkout is unavailable right now.");
      }
    }
  };

  /** Opens the server-signed MoonPay widget for this order. */
  const openCardCheckout = async () => {
    if (!invoice) return;
    setMoonpayError("");
    const popup = window.open("", "_blank", "width=480,height=650");
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(invoice.id)}/moonpay-url`);
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.url) {
        throw new Error(data?.error || "Card checkout is unavailable right now.");
      }
      if (popup) {
        popup.location.href = data.url;
      } else {
        // Popup blocked entirely - navigate this tab instead of leaving the
        // customer with nothing.
        window.location.href = data.url;
      }
    } catch (err: any) {
      popup?.close();
      setMoonpayError(err?.message || "Card checkout is unavailable right now.");
    }
  };

  /**
   * The customer reports a deposit. This only files the claim for manual
   * review - it can never mark an order as paid.
   */
  const handleTxSubmit = async () => {
    if (!invoice) return;
    const hash = txHashInput.trim();
    if (hash.length < 8) {
      setTxError("Please paste the full transaction hash from your wallet or exchange.");
      return;
    }

    setTxSubmitting(true);
    setTxError("");
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(invoice.id)}/tx`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ txHash: hash })
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.order) {
        throw new Error(data?.error || "Could not record your transaction hash. Please try again.");
      }

      const updated: ServerOrder = data.order;
      const nextInvoice: Invoice = {
        ...invoice,
        txHash: updated.txHash,
        serverStatus: updated.status,
        serverUpdatedAt: updated.updatedAt
      };
      setInvoice(nextInvoice);
      setTxSubmitted(true);

      // Keep the local receipt copy in sync so the tracker shows the same state.
      const raw = localStorage.getItem("ranch_invoices");
      if (raw) {
        try {
          const stored: Invoice[] = JSON.parse(raw);
          localStorage.setItem(
            "ranch_invoices",
            JSON.stringify(stored.map((inv) => (inv.id === nextInvoice.id ? nextInvoice : inv)))
          );
        } catch (err) {
          console.error("Could not sync the local receipt copy:", err);
        }
      }
    } catch (err: any) {
      setTxError(err?.message || "Could not record your transaction hash. Please try again.");
    } finally {
      setTxSubmitting(false);
    }
  };


  // Card entry helpers were removed: card details are captured by the MoonPay
  // hosted page and must never pass through this app.

  return (
    <section 
      id="checkout" 
      className={`py-20 border-b transition-colors duration-300 ${
        darkMode 
          ? "bg-[#0A0A0A] text-[#F5F5F0] border-white/10" 
          : "bg-[#F8F7F4] text-[#1A1A1A] border-[#1A1A1A]/10"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className={`font-mono text-[10px] uppercase tracking-[0.2em] mb-3 block font-bold transition-colors ${
            darkMode ? "text-[#FF6347]" : "text-[#800020]"
          }`}>
            100% SECURE DIRECT CHECKOUT
          </span>
          <h2 className="font-sans text-4xl sm:text-5xl font-normal italic tracking-tight mb-4">
            Grassfed Order Portal
          </h2>
          <div className={`h-[1px] w-24 mx-auto mb-6 transition-colors ${
            darkMode ? "bg-white/20" : "bg-[#1A1A1A]/20"
          }`}></div>
          <p className={`font-sans text-xs sm:text-sm font-light leading-relaxed transition-colors ${
            darkMode ? "text-[#F5F5F0]/70" : "text-[#1A1A1A]/70"
          }`}>
            All our bulk orders are shipped directly from our Sulphur Rock pastures. Complete your shipping details and choose between our privacy-focused fiat-to-crypto credit card system or direct cryptocurrency payment.
          </p>
        </div>

        {/* CASE 1: Invoice Receipt View after successful checkout */}
        {invoice ? (
          <div className="max-w-3xl mx-auto bg-white border border-[#1A1A1A]/15 p-6 sm:p-10 rounded-none shadow-md relative">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#800020]"></div>

            <div className="flex flex-col items-center text-center border-b border-[#1A1A1A]/10 pb-8 mb-8">
              {invoice.status === "paid" ? (
                <>
                  <div className="bg-[#800020] text-white p-4 rounded-full mb-4 shadow-md animate-pulse">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  <h3 className="font-sans text-2xl sm:text-3xl font-bold text-[#1A1A1A] uppercase tracking-wide">
                    Order Settled Successfully
                  </h3>
                </>
              ) : (
                <>
                  <div className="bg-[#FF6347] text-white p-4 rounded-full mb-4 shadow-md animate-pulse">
                    <AlertCircle className="w-8 h-8" />
                  </div>
                  <h3 className="font-sans text-2xl sm:text-3xl font-bold text-[#1A1A1A] uppercase tracking-wide">
                    Awaiting Payment
                  </h3>
                </>
              )}
              <p className="font-mono text-xs text-[#800020] mt-2 tracking-widest uppercase font-bold">
                INVOICE ID: {invoice.id} · STATUS:{" "}
                {invoice.serverStatus ? ORDER_STATUS_LABELS[invoice.serverStatus] : invoice.status.toUpperCase()}
              </p>
              <p className="text-xs text-[#1A1A1A]/40 mt-1 font-sans">
                Order recorded on {invoice.date}. Payments are verified manually by ranch staff.
              </p>
            </div>

            {invoice.status === "pending" && (
              <div className="mb-8 p-6 bg-[#F8F7F4] dark:bg-white/5 border border-[#800020]/20 text-left">
                <h4 className="font-sans text-lg font-bold mb-3 text-[#800020] dark:text-[#FF6347]">Complete Your Payment</h4>

                {txSubmitted || invoice.txHash ? (
                  <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/30 p-4 mb-4 text-left">
                    <Clock className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                    <div className="text-xs leading-relaxed text-[#1A1A1A]/80 dark:text-white/80">
                      <span className="font-bold uppercase tracking-wider block mb-1 text-amber-700 dark:text-amber-400">
                        Awaiting manual verification
                      </span>
                      We recorded your transaction hash <strong className="font-mono break-all">{invoice.txHash}</strong>. Ranch staff match deposits against the wallet by hand — the status above changes to Payment verified once it is confirmed.
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#1A1A1A]/70 dark:text-white/70 mb-4 leading-relaxed">
                    {invoice.paymentMethod === "card" ? (
                      <>Open the secure card checkout below and pay <strong className="font-mono">{invoice.cryptoPaidAmount} USDT</strong>. MoonPay collects the card payment and delivers that exact amount to the ranch wallet - our team verifies it by hand. If you would rather send crypto yourself, use the address below and submit the transaction hash.</>
                    ) : (
                      <>Send exactly <strong className="font-mono">{invoice.cryptoPaidAmount} {invoice.cryptoSymbol}</strong> to the address below — the amount is fixed for this order.</>
                    )}
                  </p>
                )}

                <div className="flex items-center justify-between bg-white dark:bg-[#141414] border border-[#1A1A1A]/10 p-4 mb-4">
                  <div className="min-w-0">
                    <span className="font-mono text-[9px] uppercase tracking-wider block opacity-50 mb-1">
                      {invoice.cryptoSymbol} deposit address
                    </span>
                    <code className="text-xs font-bold text-[#800020] dark:text-[#FF6347] tracking-wider break-all">
                      {depositAddress}
                    </code>
                  </div>
                  <button type="button" onClick={() => handleCopyAddress(depositAddress)} className="ml-4 p-2 bg-[#800020]/10 hover:bg-[#800020]/20 text-[#800020] transition-colors rounded cursor-pointer">
                    {copiedAddress ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                {invoice.paymentMethod === "card" && cardEnabled && (
                  <button
                    type="button"
                    onClick={openCardCheckout}
                    className="w-full mb-4 flex items-center justify-center gap-2 py-3 bg-[#1A1A1A] text-white hover:bg-[#800020] font-mono text-[10px] font-bold uppercase tracking-widest transition-colors"
                  >
                    <CreditCard className="w-4 h-4" />
                    Open secure card checkout
                  </button>
                )}

                {moonpayError && (
                  <p className="mb-4 text-[11px] text-red-600 dark:text-red-400 flex items-start gap-2">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{moonpayError}</span>
                  </p>
                )}

                {!(txSubmitted || invoice.txHash) && (
                  <div className="border-t border-[#1A1A1A]/10 dark:border-white/10 pt-4">
                    <label className="block font-mono uppercase tracking-wider text-[9px] mb-2 opacity-60">
                      Already sent the payment? Submit your transaction hash for manual review
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={txHashInput}
                        onChange={(e) => { setTxHashInput(e.target.value); setTxError(""); }}
                        placeholder="e.g. 0x9f2c… or 3f9a1c…"
                        className="flex-1 border px-3 py-2.5 font-mono text-xs focus:outline-none bg-white dark:bg-[#0A0A0A] border-[#1A1A1A]/10 dark:border-white/10 text-[#1A1A1A] dark:text-white focus:border-[#800020] dark:focus:border-[#FF6347]"
                      />
                      <button
                        type="button"
                        onClick={handleTxSubmit}
                        disabled={txSubmitting}
                        className="px-5 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest bg-[#1A1A1A] text-white hover:bg-[#800020] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        {txSubmitting ? "Submitting…" : "Submit hash"}
                      </button>
                    </div>
                    {txError && (
                      <p className="mt-2 text-[11px] text-red-600 dark:text-red-400 flex items-start gap-2">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{txError}</span>
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Receipt Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              {/* Ordered Items */}
              <div>
                <span className="font-mono text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest block mb-3 font-bold">
                  ORDERED MEAT SHARES
                </span>
                <div className="flex flex-col gap-2.5">
                  {invoice.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 bg-[#F5F4F0] border border-[#1A1A1A]/10 font-sans text-xs">
                      <span className="text-[#1A1A1A]/80 font-normal">
                        {item.packageName} <span className="font-mono text-[#800020] ml-1.5 font-bold">x{item.quantity}</span>
                      </span>
                      <span className="font-mono text-[#1A1A1A] font-bold">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-[#1A1A1A]/15 pt-4 mt-4 font-mono text-xs flex flex-col gap-1.5">
                  <div className="flex justify-between text-[#1A1A1A]/60">
                    <span>Subtotal:</span>
                    <span>${invoice.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#1A1A1A]/60">
                    <span>Insulated Shipping:</span>
                    <span className="text-emerald-700 font-semibold uppercase tracking-wider">FREE</span>
                  </div>
                  {invoice.trackingFee && (
                    <div className="flex justify-between text-[#1A1A1A]/60">
                      <span>GPS Satellite Tracking Fee:</span>
                      <span className="text-[#800020] font-semibold">${invoice.trackingFee.toFixed(2)}</span>
                    </div>
                  )}
                   <div className="flex justify-between text-[#1A1A1A] font-bold text-sm border-t border-[#1A1A1A]/10 pt-2.5 mt-1">
                     <span>Total Settled:</span>
                     <span className="text-[#800020]">${invoice.total.toFixed(2)} USD</span>
                   </div>
                   <div className="flex justify-between text-[#1A1A1A]/60 text-[10px] mt-1.5 border-t border-dashed border-[#1A1A1A]/10 pt-1.5">
                     <span>Payment Method:</span>
                     <span className="font-bold text-[#1A1A1A]">
                       {invoice.paymentMethod === "card" && "Credit Card"}
                       {invoice.paymentMethod === "btc" && "Bitcoin (BTC)"}
                       {invoice.paymentMethod === "usdt" && "USDT (TRC20)"}
                       {invoice.paymentMethod === "doge" && "Dogecoin (DOGE)"}
                     </span>
                   </div>
                   {invoice.paymentMethod !== "card" && invoice.cryptoPaidAmount && (
                     <div className="flex justify-between text-[#1A1A1A]/60 text-[10px] mt-1">
                       <span>Crypto Settled Amount:</span>
                       <span className="font-mono font-bold text-emerald-700">
                         {invoice.cryptoPaidAmount} {invoice.cryptoSymbol}
                       </span>
                     </div>
                   )}
                </div>
              </div>

              {/* Delivery Destination */}
              <div>
                <span className="font-mono text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest block mb-3 font-bold">
                  DELIVERY DESTINATION
                </span>
                <div className="bg-[#F5F4F0] border border-[#1A1A1A]/10 p-4 flex flex-col gap-3 font-sans text-xs text-[#1A1A1A]/70">
                  <div className="flex gap-2">
                    <Users className="w-4 h-4 text-[#800020] shrink-0" />
                    <span><strong className="text-[#1A1A1A]">Recipient:</strong> {invoice.shippingAddress.name}</span>
                  </div>
                  <div className="flex gap-2">
                    <Mail className="w-4 h-4 text-[#800020] shrink-0" />
                    <span><strong className="text-[#1A1A1A]">Email:</strong> {invoice.shippingAddress.email}</span>
                  </div>
                  <div className="flex gap-2">
                    <Phone className="w-4 h-4 text-[#800020] shrink-0" />
                    <span><strong className="text-[#1A1A1A]">Phone:</strong> {invoice.shippingAddress.phone}</span>
                  </div>
                  <div className="flex gap-2">
                    <MapPin className="w-4 h-4 text-[#800020] shrink-0" />
                    <span><strong className="text-[#1A1A1A]">Address:</strong> {invoice.shippingAddress.address}</span>
                  </div>
                </div>

                {/* Tracking Details & Copy Code Portal */}
                <div className="mt-4 bg-[#800020]/5 border border-[#800020]/20 p-4 flex flex-col gap-3 text-xs font-mono leading-relaxed text-[#1A1A1A]">
                  <span className="font-bold text-[#800020] uppercase tracking-wider text-[10px]">
                    🛰️ SATELLITE COLD-CHAIN TELEMETRY ACTIVE:
                  </span>
                  
                  <div className="flex flex-col gap-1 bg-white border border-[#800020]/10 p-2.5">
                    <span className="text-[9px] text-[#1A1A1A]/50 uppercase">Your Tracking Reference ID:</span>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <span className="font-bold text-sm tracking-tight text-[#1A1A1A]">{invoice.id}</span>
                      <button
                        onClick={() => handleCopyCode(invoice.id)}
                        className="px-2 py-1 text-[9px] uppercase tracking-wider font-bold border border-[#800020]/30 text-[#800020] hover:bg-[#800020] hover:text-white transition-all cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy Code</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <p className="text-[10px] text-[#1A1A1A]/70 leading-normal">
                    Refrigerated transit tracking is officially triggered. Copy the tracking reference ID above or click the button below to view live telemetry updates.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3.5 justify-center border-t border-[#1A1A1A]/10 pt-8 mt-4">
              <button
                onClick={() => {
                  // Direct navigation to the live cold-chain transit tracker
                  localStorage.setItem("ranch_active_tracking_id", invoice.id);
                  // Dispatch a storage event so that our Tracking view intercepts it instantly
                  window.dispatchEvent(new Event("storage"));
                  if (onNavigate) {
                    onNavigate("tracking");
                  }
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-sans font-bold uppercase tracking-widest px-8 py-3 rounded-none text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-sm"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Track Your Order Automatically</span>
              </button>
              
              <button
                onClick={() => setInvoice(null)}
                className="border border-[#1A1A1A]/30 hover:border-[#1A1A1A] hover:bg-[#1A1A1A]/5 text-[#1A1A1A] font-sans font-bold uppercase tracking-widest px-8 py-3 rounded-none text-xs transition-colors cursor-pointer"
              >
                Return to Ranch Store
              </button>
            </div>
          </div>
        ) : cartItems.length === 0 ? (
          /* CASE 2: Empty Cart State or Auth Gate for Empty Cart */
          <div className="space-y-8">
            {!user ? (
              <div className="max-w-md mx-auto">
                <div className="mb-6 text-center">
                  <h3 className="font-sans text-xl font-normal mb-2">Sign In to Save Progress</h3>
                  <p className={`font-sans text-xs leading-relaxed ${darkMode ? "text-white/50" : "text-[#1A1A1A]/50"}`}>
                    Create an account or sign in to save your profile, browse packages, and track orders.
                  </p>
                </div>
                
                <div className={`border p-6 sm:p-8 rounded-none shadow-sm transition-colors ${
                  darkMode ? "bg-[#141414] border-white/10 text-white" : "bg-white border-[#1A1A1A]/10 text-[#1A1A1A]"
                }`}>
                  {/* Account Tabs */}
                  <div className={`flex border-b mb-6 transition-colors ${
                    darkMode ? "border-white/10" : "border-[#1A1A1A]/10"
                  }`}>
                    <button
                      onClick={() => { setAuthTab("signup"); setAuthError(""); }}
                      className={`flex-1 pb-3 text-center font-sans text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                        authTab === "signup"
                          ? darkMode
                            ? "border-[#FF6347] text-[#FF6347] font-bold"
                            : "border-[#800020] text-[#800020] font-bold"
                          : darkMode
                            ? "border-transparent text-white/40 hover:text-white"
                            : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A]"
                      }`}
                    >
                      Create Ranch Account
                    </button>
                    <button
                      onClick={() => { setAuthTab("login"); setAuthError(""); }}
                      className={`flex-1 pb-3 text-center font-sans text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                        authTab === "login"
                          ? darkMode
                            ? "border-[#FF6347] text-[#FF6347] font-bold"
                            : "border-[#800020] text-[#800020] font-bold"
                          : darkMode
                            ? "border-transparent text-white/40 hover:text-white"
                            : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A]"
                      }`}
                    >
                      Sign In
                    </button>
                  </div>

                  {authError && (
                     <div className="bg-red-50 border border-red-200 p-3 mb-6 text-xs text-red-700 flex items-center gap-2">
                       <AlertCircle className="w-4 h-4 shrink-0" />
                       <span>{authError}</span>
                     </div>
                  )}

                  {authTab === "signup" ? (
                    <form onSubmit={handleLocalSignup} className="flex flex-col gap-4 font-sans text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Full Name</label>
                          <input
                            type="text"
                            required
                            id="signupName"
                            name="name"
                            autoComplete="name"
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            placeholder="John Doe"
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                          />
                        </div>
                        <div>
                          <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Email Address</label>
                          <input
                            type="email"
                            required
                            id="signupEmail"
                            name="email"
                            autoComplete="email"
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            placeholder="johndoe@example.com"
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Phone Number</label>
                          <input
                            type="tel"
                            required
                            value={authPhone}
                            onChange={(e) => setAuthPhone(e.target.value)}
                            placeholder="(555) 000-0000"
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                          />
                        </div>
                        <div>
                          <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Home Address</label>
                          <input
                            type="text"
                            required
                            value={authAddress}
                            onChange={(e) => setAuthAddress(e.target.value)}
                            placeholder="123 Ranch Rd, Sulphur Rock, AR"
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Password</label>
                        <input
                          type="password"
                          required
                          id="loginPassword"
                          name="current-password"
                          autoComplete="current-password"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                        />
                      </div>

                      <button
                        type="submit"
                        className={`w-full mt-2 font-sans font-bold uppercase tracking-widest py-3 text-center transition-colors cursor-pointer text-xs ${
                          darkMode ? "bg-[#FF6347] text-black hover:bg-white" : "bg-[#800020] text-white hover:bg-[#6F350A]"
                        }`}
                      >
                        Register Account
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleLocalLogin} className="flex flex-col gap-4 font-sans text-xs">
                      <div>
                        <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Email Address</label>
                        <input
                          type="email"
                          required
                          id="loginEmail"
                          name="email"
                          autoComplete="email"
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          placeholder="johndoe@example.com"
                          className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                        />
                      </div>

                      <div>
                        <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Password</label>
                        <input
                          type="password"
                          required
                          id="loginPassword"
                          name="current-password"
                          autoComplete="current-password"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                        />
                      </div>

                      <button
                        type="submit"
                        className={`w-full mt-2 font-sans font-bold uppercase tracking-widest py-3 text-center transition-colors cursor-pointer text-xs ${
                          darkMode ? "bg-[#FF6347] text-black hover:bg-white" : "bg-[#800020] text-white hover:bg-[#6F350A]"
                        }`}
                      >
                        Sign In
                      </button>
                    </form>
                  )}

                  <div className="mt-6 text-center border-t border-[#1A1A1A]/10 pt-4">
                    <button
                      onClick={onShopRedirect}
                      className={`text-[10px] font-mono uppercase tracking-wider underline hover:opacity-80 transition-opacity cursor-pointer ${
                        darkMode ? "text-[#FF6347]" : "text-[#800020]"
                      }`}
                    >
                      Or browse beef packages first
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className={`max-w-md mx-auto text-center border p-10 rounded-none shadow-sm flex flex-col items-center transition-colors ${
                darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/10"
              }`}>
                <ShoppingCart className={`w-12 h-12 mb-4 animate-pulse ${darkMode ? "text-white/20" : "text-[#1A1A1A]/20"}`} />
                <h3 className="font-sans text-xl font-normal mb-2">Welcome back, {user.name}</h3>
                <p className={`font-sans text-xs leading-relaxed mb-8 ${darkMode ? "text-white/50" : "text-[#1A1A1A]/50"}`}>
                  Your shopping cart is currently empty. Scroll to our catalog and select a package to begin.
                </p>
                <button
                  onClick={onShopRedirect}
                  className={`font-sans font-bold uppercase tracking-widest px-6 py-3 text-[11px] transition-all duration-300 shadow-md cursor-pointer ${
                    darkMode ? "bg-[#FF6347] text-black hover:bg-white" : "bg-[#800020] text-white hover:bg-[#6F350A]"
                  }`}
                >
                  Browse Beef Packages
                </button>
              </div>
            )}
          </div>
        ) : (
          /* CASE 3: Active Cart & Checkout Form */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            
            {/* Left Column: Cart Review / Itemized list (5 cols) */}
            <div className={`lg:col-span-5 border p-6 sm:p-8 rounded-none shadow-xs transition-colors ${
              darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/10"
            }`}>
              <span className={`font-mono text-[9px] uppercase tracking-[0.2em] mb-4 block font-bold ${
                darkMode ? "text-white/40" : "text-[#1A1A1A]/40"
              }`}>
                1. Review Your Order
              </span>

              <div className="flex flex-col gap-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
                {cartItems.map((item) => {
                  const pkg = findProductById(item.packageId);
                  if (!pkg) return null;

                  return (
                    <div 
                      key={item.packageId} 
                      className={`flex items-center gap-3 p-3 border transition-colors ${
                        darkMode ? "bg-[#0A0A0A] border-white/5" : "bg-[#F8F7F4] border-[#1A1A1A]/10"
                      }`}
                    >
                      <div className={`w-12 h-12 border overflow-hidden shrink-0 transition-colors ${
                        darkMode ? "bg-white/5 border-white/10" : "bg-[#1A1A1A]/5 border-[#1A1A1A]/15"
                      }`}>
                        <img 
                          src={pkg.imageUrl} 
                          alt={pkg.name} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="font-sans text-sm font-normal truncate">
                          {pkg.name.split(" (")[0]}
                        </h4>
                        <span className={`font-mono text-[10px] font-bold block mt-0.5 ${
                          darkMode ? "text-[#FF6347]" : "text-[#800020]"
                        }`}>
                          ${pkg.salePrice.toFixed(2)}
                        </span>
                      </div>

                      {/* Adjust quantity panel */}
                      <div className={`flex items-center border shrink-0 transition-colors ${
                        darkMode ? "bg-[#141414] border-white/10" : "bg-[#F8F7F4] border-[#1A1A1A]/10"
                      }`}>
                        <button
                          onClick={() => onUpdateCartQty(item.packageId, item.quantity - 1)}
                          className={`px-2 py-1 transition-colors font-bold text-xs cursor-pointer ${
                            darkMode ? "text-white hover:text-[#FF6347]" : "text-[#1A1A1A] hover:text-[#800020]"
                          }`}
                        >
                          -
                        </button>
                        <span className="px-2 font-mono text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateCartQty(item.packageId, item.quantity + 1)}
                          className={`px-2 py-1 transition-colors font-bold text-xs cursor-pointer ${
                            darkMode ? "text-white hover:text-[#FF6347]" : "text-[#1A1A1A] hover:text-[#800020]"
                          }`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Calculations list */}
              <div className={`border-t pt-4 font-mono text-xs flex flex-col gap-2 transition-colors ${
                darkMode ? "border-white/10" : "border-[#1A1A1A]/10"
              }`}>
                <div className={`flex justify-between ${darkMode ? "text-white/60" : "text-[#1A1A1A]/55"}`}>
                  <span>Cart Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className={`flex justify-between ${darkMode ? "text-white/60" : "text-[#1A1A1A]/55"}`}>
                  <span>Insulated Shipping:</span>
                  <span className="text-emerald-500 font-semibold uppercase tracking-wider">FREE</span>
                </div>
                <div className={`flex justify-between ${darkMode ? "text-white/60" : "text-[#1A1A1A]/55"}`}>
                  <span>Refrigerated GPS Tracking Fee:</span>
                  <span className={`${darkMode ? "text-[#FF6347]" : "text-[#800020]"} font-semibold`}>$15.00</span>
                </div>
                <div className={`flex justify-between font-bold text-sm border-t pt-3.5 mt-1.5 transition-colors ${
                  darkMode 
                    ? "border-white/10 text-white" 
                    : "border-[#1A1A1A]/10 text-[#1A1A1A]"
                }`}>
                  <span>Grand Total:</span>
                  <span className={darkMode ? "text-[#FF6347]" : "text-[#800020]"}>${total.toFixed(2)} USD</span>
                </div>
              </div>

              <div className={`mt-6 p-3.5 flex gap-3 items-start text-[11px] font-mono leading-relaxed transition-colors ${
                darkMode 
                  ? "bg-[#FF6347]/5 border border-[#FF6347]/15 text-white/70" 
                  : "bg-[#800020]/5 border border-[#800020]/10 text-[#1A1A1A]/60"
              }`}>
                <ShieldCheck className={`w-4 h-4 shrink-0 mt-0.5 ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`} />
                <span>
                  All ranch bulk orders are fresh-frozen at our locker, vacuum-sealed, packed inside heavily insulated container chambers with dry ice, and shipped directly to your physical address.
                </span>
              </div>
            </div>

            {/* Right Column: Account Login / Shipping / Payment portal (7 cols) */}
            <div className="lg:col-span-7 flex flex-col gap-6 text-left">

              {/* LEVEL A: Account gate if not logged in */}
              {!user ? (
                <div className={`border p-6 sm:p-8 rounded-none shadow-sm transition-colors ${
                  darkMode ? "bg-[#141414] border-white/10 text-white" : "bg-white border-[#1A1A1A]/10 text-[#1A1A1A]"
                }`}>
                  {/* Account Tabs */}
                  <div className={`flex border-b mb-6 transition-colors ${
                    darkMode ? "border-white/10" : "border-[#1A1A1A]/10"
                  }`}>
                    <button
                      onClick={() => { setAuthTab("signup"); setAuthError(""); }}
                      className={`flex-1 pb-3 text-center font-sans text-sm uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                        authTab === "signup"
                          ? darkMode
                            ? "border-[#FF6347] text-[#FF6347] font-bold"
                            : "border-[#800020] text-[#800020] font-bold"
                          : darkMode
                            ? "border-transparent text-white/40 hover:text-white"
                            : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A]"
                      }`}
                    >
                      Create Ranch Account
                    </button>
                    <button
                      onClick={() => { setAuthTab("login"); setAuthError(""); }}
                      className={`flex-1 pb-3 text-center font-sans text-sm uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                        authTab === "login"
                          ? darkMode
                            ? "border-[#FF6347] text-[#FF6347] font-bold"
                            : "border-[#800020] text-[#800020] font-bold"
                          : darkMode
                            ? "border-transparent text-white/40 hover:text-white"
                            : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A]"
                      }`}
                    >
                      Sign In
                    </button>
                  </div>

                  {authError && (
                    <div className="bg-red-50 border border-red-200 p-3 mb-6 text-xs text-red-700 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{authError}</span>
                    </div>
                  )}

                  {authTab === "signup" ? (
                    <form onSubmit={handleLocalSignup} className="flex flex-col gap-4 font-sans text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Full Name</label>
                          <input
                            type="text"
                            required
                            id="signupName"
                            name="name"
                            autoComplete="name"
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            placeholder="John Doe"
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                          />
                        </div>
                        <div>
                          <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Email Address</label>
                          <input
                            type="email"
                            required
                            id="signupEmail"
                            name="email"
                            autoComplete="email"
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            placeholder="johndoe@example.com"
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Phone Number</label>
                          <input
                            type="tel"
                            required
                            value={authPhone}
                            onChange={(e) => setAuthPhone(e.target.value)}
                            placeholder="+1 (555) 019-2834"
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                          />
                        </div>
                        <div>
                          <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Account Password</label>
                          <input
                            type="password"
                            required
                            value={authPassword}
                            onChange={(e) => setAuthPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Default Delivery Address</label>
                        <input
                          type="text"
                          required
                          value={authAddress}
                          onChange={(e) => setAuthAddress(e.target.value)}
                          placeholder="Street, City, State, ZIP code"
                          className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                        />
                      </div>

                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="checkbox"
                          id="rememberMeSignup"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded-none accent-[#800020]"
                        />
                        <label htmlFor="rememberMeSignup" className="text-[10px] font-mono uppercase tracking-wider text-gray-500 cursor-pointer">
                          Remember my login credentials on this device
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="bg-[#1A1A1A] hover:bg-[#800020] text-white font-sans font-bold uppercase tracking-widest py-3 text-xs mt-2 rounded-none transition-colors cursor-pointer"
                      >
                        Create Account & Proceed
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleLocalLogin} className="flex flex-col gap-4 font-sans text-xs">
                      <div>
                        <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Email Address</label>
                        <input
                          type="email"
                          required
                          id="loginEmail"
                          name="email"
                          autoComplete="email"
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          placeholder="johndoe@example.com"
                          className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                        />
                      </div>

                      <div>
                        <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Account Password</label>
                        <input
                          type="password"
                          required
                          id="loginPassword"
                          name="current-password"
                          autoComplete="current-password"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#800020]"
                        />
                      </div>

                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="checkbox"
                          id="rememberMeLogin"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded-none accent-[#800020]"
                        />
                        <label htmlFor="rememberMeLogin" className="text-[10px] font-mono uppercase tracking-wider text-gray-500 cursor-pointer">
                          Remember my login credentials on this device
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="bg-[#1A1A1A] hover:bg-[#800020] text-white font-sans font-bold uppercase tracking-widest py-3 text-xs mt-2 rounded-none transition-colors cursor-pointer"
                      >
                        Sign In & Proceed
                      </button>

                      {savedAccounts.length > 0 && (
                        <div className="mt-4 border-t pt-4 border-dashed border-gray-200 dark:border-white/10">
                          <span className="block text-[8px] font-mono uppercase tracking-wider text-gray-500 mb-2 font-bold">
                            Accounts Saved on this Device
                          </span>
                          <div className="flex flex-col gap-2 max-h-[140px] overflow-y-auto">
                            {savedAccounts.map((acc, index) => (
                              <button
                                key={index}
                                type="button"
                                onClick={() => {
                                  setAuthEmail(acc.email);
                                  setAuthPassword(acc.password || "");
                                }}
                                className={`flex items-center justify-between p-2 text-left border transition-all cursor-pointer ${
                                  darkMode 
                                    ? "bg-white/5 border-white/5 hover:border-[#FF6347]/50 text-white" 
                                    : "bg-gray-50 border-gray-100 hover:border-[#800020]/40 text-[#1A1A1A]"
                                }`}
                              >
                                <div className="flex flex-col">
                                  <span className="font-bold text-[10px]">{acc.name}</span>
                                  <span className="text-[9px] opacity-70 font-mono">{acc.email}</span>
                                </div>
                                <span className={`text-[8px] font-mono uppercase tracking-wider ${
                                  darkMode ? "text-[#FF6347]" : "text-[#800020]"
                                }`}>
                                  Select Account
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </form>
                  )}

                  <div className="mt-4 text-center font-mono text-[9px] text-[#1A1A1A]/30 uppercase tracking-wider">
                    ALL ACCOUNT REGISTRATION AND PROFILE DATA IS STORED SECURELY ON YOUR LOCAL DEVICE.
                  </div>
                </div>
              ) : (
                /* LEVEL B: Active Checkout Fields and Secure Payment Wizard */
                <form onSubmit={handleCheckoutSubmit} className="flex flex-col gap-6">
                  
                  {/* Logged in Welcome & Order Analytics Dashboard */}
                  {user && (
                    <div className={`border p-6 sm:p-8 rounded-none shadow-xs flex flex-col gap-4 text-xs font-sans transition-colors ${
                      darkMode ? "bg-[#141414] border-white/10 text-white" : "bg-white border-[#1A1A1A]/10 text-[#1A1A1A]"
                    }`}>
                      <div className="flex justify-between items-center border-b pb-3 border-[#1A1A1A]/10 dark:border-white/10">
                        <div className="flex flex-col">
                          <span className={`font-mono text-[9px] uppercase tracking-[0.2em] font-bold ${
                            darkMode ? "text-[#FF6347]" : "text-[#800020]"
                          }`}>
                            RANCH MEMBER PROFILE LOGGED IN
                          </span>
                          <h4 className="font-sans text-base font-normal mt-0.5">Welcome back, {user.name}</h4>
                        </div>
                        <span className="font-mono text-[8px] uppercase tracking-wider px-2 py-0.5 bg-emerald-500/10 text-emerald-500 font-bold border border-emerald-500/20">
                          Secure Session Active
                        </span>
                      </div>

                      <span className={`font-mono text-[9px] uppercase tracking-[0.15em] block mb-1 font-bold ${
                        darkMode ? "text-white/40" : "text-[#1A1A1A]/50"
                      }`}>
                        Calculated Beef Share Logistics
                      </span>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                        <div className={`p-3 border transition-colors ${
                          darkMode ? "bg-white/5 border-white/5" : "bg-[#F8F7F4] border-[#1A1A1A]/5"
                        }`}>
                          <span className="text-[8px] font-mono uppercase tracking-wider text-gray-500 block">Total weight</span>
                          <span className="font-sans text-base font-bold block mt-0.5">{analytics.totalWeight} lbs</span>
                          <span className="text-[7px] font-mono text-gray-400 block mt-0.5">Premium custom cuts</span>
                        </div>
                        <div className={`p-3 border transition-colors ${
                          darkMode ? "bg-white/5 border-white/5" : "bg-[#F8F7F4] border-[#1A1A1A]/5"
                        }`}>
                          <span className="text-[8px] font-mono uppercase tracking-wider text-gray-500 block">Freezer Space</span>
                          <span className="font-sans text-base font-bold block mt-0.5">{analytics.freezerCuFt} cu ft</span>
                          <span className="text-[7px] font-mono text-gray-400 block mt-0.5">Approx. volume required</span>
                        </div>
                        <div className={`p-3 border transition-colors ${
                          darkMode ? "bg-white/5 border-white/5" : "bg-[#F8F7F4] border-[#1A1A1A]/5"
                        }`}>
                          <span className="text-[8px] font-mono uppercase tracking-wider text-gray-500 block">Est. Servings</span>
                          <span className="font-sans text-base font-bold block mt-0.5">{analytics.estServings} meals</span>
                          <span className="text-[7px] font-mono text-gray-400 block mt-0.5">Average portion sizes</span>
                        </div>
                        <div className={`p-3 border transition-colors ${
                          darkMode ? "bg-white/5 border-white/5" : "bg-[#F8F7F4] border-[#1A1A1A]/5"
                        }`}>
                          <span className="text-[8px] font-mono uppercase tracking-wider text-emerald-600 block">Bulk Savings</span>
                          <span className="font-sans text-base font-bold text-emerald-600 block mt-0.5">${analytics.totalSavings} USD</span>
                          <span className="text-[7px] font-mono text-emerald-500 block mt-0.5">VS retail grocery stores</span>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center p-3.5 bg-emerald-500/5 border border-emerald-500/10 font-mono text-[9px] mt-1.5 text-emerald-600 dark:text-emerald-400">
                        <span>AVERAGE PRICE PER PORTION FOR YOUR STOCK:</span>
                        <span className="font-bold font-sans text-xs">${analytics.avgMealCost} / portion</span>
                      </div>
                    </div>
                  )}
                  
                  {/* Shipping Form Confirmation */}
                  <div className={`border p-6 sm:p-8 rounded-none shadow-xs flex flex-col gap-4 text-xs font-sans transition-colors ${
                    darkMode ? "bg-[#141414] border-white/10 text-white" : "bg-white border-[#1A1A1A]/10 text-[#1A1A1A]"
                  }`}>
                    <span className={`font-mono text-[9px] uppercase tracking-[0.2em] font-bold block mb-1 transition-colors ${
                      darkMode ? "text-[#FF6347]" : "text-[#800020]"
                    }`}>
                      2. Shipping & Physical Delivery Address
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={`block mb-1 font-mono uppercase tracking-wider text-[9px] ${darkMode ? "text-white/40" : "text-[#1A1A1A]/50"}`}>Recipient Name</label>
                        <input
                          type="text"
                          required
                          value={shippingName}
                          onChange={(e) => setShippingName(e.target.value)}
                          className={`w-full border px-3 py-2.5 transition-colors focus:outline-none ${
                            darkMode 
                              ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#FF6347]" 
                              : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#800020]"
                          }`}
                        />
                      </div>
                      <div>
                        <label className={`block mb-1 font-mono uppercase tracking-wider text-[9px] ${darkMode ? "text-white/40" : "text-[#1A1A1A]/50"}`}>Email Address</label>
                        <input
                          type="email"
                          required
                          value={shippingEmail}
                          onChange={(e) => setShippingEmail(e.target.value)}
                          className={`w-full border px-3 py-2.5 transition-colors focus:outline-none ${
                            darkMode 
                              ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#FF6347]" 
                              : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#800020]"
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={`block mb-1 font-mono uppercase tracking-wider text-[9px] ${darkMode ? "text-white/40" : "text-[#1A1A1A]/50"}`}>Phone Number</label>
                        <input
                          type="tel"
                          required
                          value={shippingPhone}
                          onChange={(e) => setShippingPhone(e.target.value)}
                          className={`w-full border px-3 py-2.5 transition-colors focus:outline-none ${
                            darkMode 
                              ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#FF6347]" 
                              : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#800020]"
                          }`}
                        />
                      </div>
                      <div>
                        <label className={`block mb-1 font-mono uppercase tracking-wider text-[9px] ${darkMode ? "text-white/40" : "text-[#1A1A1A]/50"}`}>Destination Shipping Address</label>
                        <input
                          type="text"
                          required
                          value={shippingAddress}
                          onChange={(e) => setShippingAddress(e.target.value)}
                          className={`w-full border px-3 py-2.5 transition-colors focus:outline-none ${
                            darkMode 
                              ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#FF6347]" 
                              : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#800020]"
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Payment System */}
                  <div className={`border p-6 sm:p-8 rounded-none shadow-xs flex flex-col gap-6 text-xs font-sans transition-colors ${
                    darkMode ? "bg-[#141414] border-white/10 text-white" : "bg-white border-[#1A1A1A]/10 text-[#1A1A1A]"
                  }`}>
                    <span className={`font-mono text-[9px] uppercase tracking-[0.2em] font-bold block transition-colors ${
                      darkMode ? "text-[#FF6347]" : "text-[#800020]"
                    }`}>
                      3. Select Payment Method
                    </span>

                    {/* Method Selector Tabs */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {cardEnabled && (
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("card")}
                        className={`flex flex-col items-center gap-1.5 p-3 border transition-all text-center cursor-pointer ${
                          paymentMethod === "card"
                            ? darkMode
                              ? "bg-[#FF6347]/10 border-[#FF6347] text-[#FF6347]"
                              : "bg-[#800020]/5 border-[#800020] text-[#800020] font-bold"
                            : darkMode
                              ? "bg-white/5 border-white/5 text-white/50 hover:text-white"
                              : "bg-[#F8F7F4] border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                        }`}
                      >
                        <CreditCard className="w-4 h-4 shrink-0" />
                        <span className="font-mono text-[8px] uppercase tracking-wider font-bold">Credit Card</span>
                      </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setPaymentMethod("btc")}
                        className={`flex flex-col items-center gap-1.5 p-3 border transition-all text-center cursor-pointer ${
                          paymentMethod === "btc"
                            ? darkMode
                              ? "bg-[#FF6347]/10 border-[#FF6347] text-[#FF6347]"
                              : "bg-[#800020]/5 border-[#800020] text-[#800020] font-bold"
                            : darkMode
                              ? "bg-white/5 border-white/5 text-white/50 hover:text-white"
                              : "bg-[#F8F7F4] border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                        }`}
                      >
                        <Bitcoin className="w-4 h-4 shrink-0" />
                        <span className="font-mono text-[8px] uppercase tracking-wider font-bold">Bitcoin</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod("usdt")}
                        className={`flex flex-col items-center gap-1.5 p-3 border transition-all text-center cursor-pointer ${
                          paymentMethod === "usdt"
                            ? darkMode
                              ? "bg-[#FF6347]/10 border-[#FF6347] text-[#FF6347]"
                              : "bg-[#800020]/5 border-[#800020] text-[#800020] font-bold"
                            : darkMode
                              ? "bg-white/5 border-white/5 text-white/50 hover:text-white"
                              : "bg-[#F8F7F4] border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                        }`}
                      >
                        <Coins className="w-4 h-4 shrink-0" />
                        <span className="font-mono text-[8px] uppercase tracking-wider font-bold">USDT (TRC20)</span>
                      </button>

                      {dogeEnabled && (
                        <button
                          type="button"
                          onClick={() => setPaymentMethod("doge")}
                          className={`flex flex-col items-center gap-1.5 p-3 border transition-all text-center cursor-pointer ${
                            paymentMethod === "doge"
                              ? darkMode
                                ? "bg-[#FF6347]/10 border-[#FF6347] text-[#FF6347]"
                                : "bg-[#800020]/5 border-[#800020] text-[#800020] font-bold"
                              : darkMode
                                ? "bg-white/5 border-white/5 text-white/50 hover:text-white"
                                : "bg-[#F8F7F4] border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                          }`}
                        >
                          <Coins className="w-4 h-4 shrink-0" />
                          <span className="font-mono text-[8px] uppercase tracking-wider font-bold">Dogecoin</span>
                        </button>
                      )}

                      
                    </div>

                    <div className="flex flex-col gap-4 animate-fade-in">
                      {paymentMethod === "card" ? (
                        <>
                          {/* Secure Card inputs */}
                          <div className={`border p-4 rounded-none font-sans text-xs leading-relaxed flex gap-3.5 items-start transition-colors ${
                            darkMode 
                              ? "bg-[#FF6347]/5 border-[#FF6347]/20 text-white/90" 
                              : "bg-[#800020]/5 border-[#800020]/30 p-4 text-[#1A1A1A]/90"
                          }`}>
                            <Lock className={`w-5 h-5 shrink-0 mt-0.5 ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`} />
                            <div>
                              <span className={`font-bold block uppercase tracking-wider mb-0.5 ${darkMode ? "text-[#FF6347]" : "text-[#1A1A1A]"}`}>CARD PAYMENT VIA MOONPAY</span>
                              Your card details are entered on MoonPay's hosted page and never touch this site. MoonPay delivers USDT (TRC20) to the ranch wallet, and our team verifies the deposit by hand before your share enters Hendrick's butchering queue.
                            </div>
                          </div>
                          <div className="mt-4 text-xs bg-emerald-700/10 border border-emerald-700/20 text-emerald-700 dark:text-emerald-400 p-4 text-center font-bold font-mono tracking-widest uppercase">
                            Placing the order below files your order, then opens MoonPay's secure card page for the exact amount.
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Crypto Payment Panel */}
                          <div className={`border p-4 rounded-none font-sans text-xs leading-relaxed flex gap-3.5 items-start transition-colors ${
                            darkMode 
                              ? "bg-[#FF6347]/5 border-[#FF6347]/20 text-white/90" 
                              : "bg-[#800020]/5 border-[#800020]/30 p-4 text-[#1A1A1A]/90"
                          }`}>
                            <Coins className={`w-5 h-5 shrink-0 mt-0.5 ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`} />
                            <div>
                              <span className={`font-bold block uppercase tracking-wider mb-0.5 ${darkMode ? "text-[#FF6347]" : "text-[#1A1A1A]"}`}>DIRECT CRYPTOCURRENCY SETTLEMENT</span>
                              Placing the order issues the exact amount and the deposit address for <strong>this</strong> order. Send the funds from your wallet, then submit the transaction hash — our team matches every deposit manually against the ranch wallet before anything leaves the ranch.
                            </div>
                          </div>
                          <div className="mt-4 text-xs bg-emerald-700/10 border border-emerald-700/20 text-emerald-700 dark:text-emerald-400 p-4 text-center font-bold font-mono tracking-widest uppercase">
                            Placing the order below files your order and shows the deposit address for manual review.
                          </div>
                        </>
                      )}
                    </div>

                    {/* Final submission block */}
                    <button
                      type="submit"
                      className={`w-full font-sans font-bold uppercase tracking-widest py-4.5 rounded-none text-xs transition-colors cursor-pointer flex justify-center items-center gap-2 shadow-md mt-2 ${
                        darkMode
                          ? "bg-[#FF6347] text-black hover:bg-white"
                          : "bg-[#800020] text-white hover:bg-[#6F350A]"
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>
                        {paymentMethod === "card"
                          ? "Place Secure Order"
                          : "Place Order & Get Deposit Address"}
                      </span>
                    </button>

                    {checkoutError && (
                      <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 p-4 text-[11px] text-red-700 dark:text-red-300 flex items-start gap-2.5 leading-relaxed">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{checkoutError}</span>
                      </div>
                    )}

                  </div>

                </form>
              )}

            </div>

          </div>
        )}

      </div>

      
      {validationPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in" onClick={() => setValidationPopup("")}>
          <div className="bg-white dark:bg-[#141414] border border-[#800020]/20 max-w-sm w-full p-6 text-center flex flex-col items-center shadow-2xl relative" onClick={e => e.stopPropagation()}>
            <button type="button" className="absolute top-2 right-3 text-2xl text-gray-400 hover:text-black dark:hover:text-white cursor-pointer" onClick={() => setValidationPopup("")}>&times;</button>
            <AlertCircle className="w-12 h-12 text-[#800020] dark:text-[#FF6347] mb-4" />
            <h3 className="font-sans text-xl mb-2 dark:text-white">Shipping Details Required</h3>
            <p className="text-xs font-sans text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
              {validationPopup}
            </p>
            <button type="button" onClick={() => setValidationPopup("")} className="bg-[#800020] hover:bg-[#6F350A] text-white px-8 py-2.5 font-mono text-[10px] tracking-widest uppercase font-bold w-full transition-colors cursor-pointer">
              Acknowledge
            </button>
          </div>
        </div>
      )}

      {/* Secure payment processing transition overlay */}
      {processingState && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-fade-in">
          <div className="max-w-md w-full text-center flex flex-col items-center">
            
            {/* Spinning indicator */}
            <div className={`w-12 h-12 border-4 border-dashed rounded-full animate-spin mb-6 ${
              darkMode ? "border-[#FF6347] border-t-transparent" : "border-[#800020] border-t-transparent"
            }`}></div>
            
            <h3 className="font-sans text-xl sm:text-2xl text-white font-normal italic mb-3 tracking-wide animate-pulse">
              {processingState}
            </h3>
            <p className="text-xs font-sans text-white/50 tracking-wide mb-6">
              Securing TLS 1.3 connection and transmitting encrypted order parameters...
            </p>

            <span className="font-mono text-[9px] text-white/40 uppercase tracking-widest">
              Please do not refresh or close this window
            </span>
          </div>
        </div>
      )}

    </section>
  );
}

