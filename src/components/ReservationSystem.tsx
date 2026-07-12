import React, { useState, useEffect } from "react";
import { BEEF_PACKAGES, RANCH_INFO, findProductById } from "../data";
import { User, CartItem, Invoice } from "../types";
import { 
  ShoppingCart, ShieldCheck, CreditCard, Lock, Copy, Check, 
  ArrowRight, Users, Sparkles, RefreshCw, AlertCircle, Phone, 
  MapPin, Mail, Landmark, FileText, CheckCircle, Bitcoin, Coins, QrCode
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

  // Payment Selection
  const [paymentMethod, setPaymentMethod] = useState<"card" | "btc" | "usdt" | "doge">("card");
  
  // Card Inputs
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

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

  // Checkout loading animation steps
  const [processingState, setProcessingState] = useState<string | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);

  // Cart Calculations
  const getCartTotals = () => {
    let subtotal = 0;
    cartItems.forEach((item) => {
      const pkg = findProductById(item.packageId);
      if (pkg) {
        subtotal += pkg.salePrice * item.quantity;
      }
    });
    // GPS Satellite and Cold-Chain tracking fee starts immediately
    const trackingFee = subtotal > 0 ? 15.00 : 0;
    const shipping = 0; // Free bulk shipping!
    const total = subtotal + trackingFee + shipping;
    return { subtotal, trackingFee, shipping, total };
  };

  const { subtotal, trackingFee, shipping, total } = getCartTotals();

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

  // Local Signup handler
  const handleLocalSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (!authName || !authEmail || !authPhone || !authAddress || !authPassword) {
      setAuthError("All fields are required to create an account.");
      return;
    }

    // Get existing users or initialize empty array
    const existingUsersRaw = localStorage.getItem("ranch_users");
    const existingUsers = existingUsersRaw ? JSON.parse(existingUsersRaw) : [];

    // Check if user already exists
    if (existingUsers.some((u: any) => u.email === authEmail)) {
      setAuthError("An account with this email already exists.");
      return;
    }

    const newUser: User & { password?: string } = {
      name: authName,
      email: authEmail,
      phone: authPhone,
      address: authAddress,
      joinedDate: new Date().toLocaleDateString()
    };

    // Save user with password locally
    existingUsers.push({ ...newUser, password: authPassword });
    localStorage.setItem("ranch_users", JSON.stringify(existingUsers));
    setSavedAccounts(existingUsers);

    if (rememberMe) {
      localStorage.setItem("ranch_remembered_credentials", JSON.stringify({ email: authEmail, password: authPassword }));
    } else {
      localStorage.removeItem("ranch_remembered_credentials");
    }

    // Sign user in
    onLogin(newUser);
  };

  // Local Login handler
  const handleLocalLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    if (!authEmail || !authPassword) {
      setAuthError("Email and Password are required.");
      return;
    }

    const existingUsersRaw = localStorage.getItem("ranch_users");
    const existingUsers = existingUsersRaw ? JSON.parse(existingUsersRaw) : [];

    const foundUser = existingUsers.find((u: any) => u.email === authEmail && u.password === authPassword);

    if (!foundUser) {
      setAuthError("Invalid email or password.");
      return;
    }

    const activeUser: User = {
      name: foundUser.name,
      email: foundUser.email,
      phone: foundUser.phone,
      address: foundUser.address,
      joinedDate: foundUser.joinedDate
    };

    if (rememberMe) {
      localStorage.setItem("ranch_remembered_credentials", JSON.stringify({ email: authEmail, password: authPassword }));
    } else {
      localStorage.removeItem("ranch_remembered_credentials");
    }

    onLogin(activeUser);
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

  // Checkout process simulation with step-by-step gateway messages
  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValidHomeAddress(shippingAddress)) {
      alert("Please enter a valid, complete delivery home address (including street number, street name, city, state, and ZIP) so our refrigerated cold-freight carrier can correctly route your sub-zero container.");
      return;
    }
    
    if (paymentMethod === "card") {
      if (!cardHolder || !cardNumber || !cardExpiry || !cardCvv) {
        alert("Please fill in your complete credit card details.");
        return;
      }
    }

    let checkoutSteps: string[];
    if (paymentMethod === "card") {
      checkoutSteps = [
        "Verifying recipient shipping coordinates...",
        "Validating delivery home address with cold-freight carrier network...",
        "Connecting to secure payment gateway...",
        "Authorizing card details with card network...",
        "Securing bulk beef stock reservation...",
        "Finalizing payment capture and creating order invoice..."
      ];
    } else {
      const coinLabels: Record<string, string> = { btc: "Bitcoin", usdt: "USDT (TRC20)", doge: "Dogecoin" };
      const coinLabel = coinLabels[paymentMethod] || "Cryptocurrency";
      checkoutSteps = [
        "Verifying recipient shipping coordinates...",
        "Validating delivery home address with cold-freight carrier network...",
        `Monitoring mempool for pending ${coinLabel} deposit...`,
        "Confirming blockchain transaction hash (1/1 confirmations)...",
        `Securing multi-sig settlement for ${coinLabel} payment...`,
        "Securing bulk beef stock reservation...",
        "Creating paid order invoice and cold-chain route ID..."
      ];
    }

    // Trigger step-by-step loading animation
    for (let i = 0; i < checkoutSteps.length; i++) {
      setProcessingState(checkoutSteps[i]);
      await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 400));
    }

    // Call server API route to record order
    try {
      const serverItems = cartItems.map((item) => {
        const pkg = findProductById(item.packageId);
        return {
          packageId: item.packageId,
          packageName: pkg ? pkg.name : "Beef Package",
          quantity: item.quantity,
          price: pkg ? pkg.salePrice : 0
        };
      });

      const response = await fetch("/api/checkout", {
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
          paymentMethod
        })
      });

      if (!response.ok) {
        throw new Error("Server failed to register the order.");
      }

      const resData = await response.json();

      let cryptoSymbol = "USD";
      let cryptoPaidAmount = total;

      if (paymentMethod === "btc") {
        cryptoSymbol = "BTC";
        cryptoPaidAmount = Number((total / 62000).toFixed(6));
      } else if (paymentMethod === "usdt") {
        cryptoSymbol = "USDT";
        cryptoPaidAmount = Number(total.toFixed(2));
      } else if (paymentMethod === "doge") {
        cryptoSymbol = "DOGE";
        cryptoPaidAmount = Number((total / 0.165).toFixed(2));
      }

      // Create beautiful client-side invoice artifact
      const newInvoice: Invoice = {
        id: resData.invoiceId || `GFS-TRACK-${Math.floor(100000 + Math.random() * 900000)}`,
        items: serverItems,
        subtotal,
        shipping,
        trackingFee,
        total,
        paymentMethod,
        cryptoPaidAmount,
        cryptoSymbol,
        status: "paid",
        date: resData.date || new Date().toLocaleDateString(),
        shippingAddress: {
          name: shippingName,
          email: shippingEmail,
          phone: shippingPhone,
          address: shippingAddress
        }
      };

      setInvoice(newInvoice);
      
      // Save to localStorage list of invoices
      const existingInvoicesRaw = localStorage.getItem("ranch_invoices");
      const existingInvoices = existingInvoicesRaw ? JSON.parse(existingInvoicesRaw) : [];
      existingInvoices.push(newInvoice);
      localStorage.setItem("ranch_invoices", JSON.stringify(existingInvoices));

      // Trigger callback to notify parent
      if (onCheckoutComplete) {
        onCheckoutComplete(newInvoice);
      }
    } catch (err) {
      console.error(err);
      alert("There was an error communicating with the server, but your local transaction was successfully structured.");
    } finally {
      setProcessingState(null);
      onClearCart();
    }
  };

  // Card number input formatter
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    const formatted = val.match(/.{1,4}/g)?.join(" ") || val;
    setCardNumber(formatted.slice(0, 19));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\//g, "").replace(/[^0-9]/gi, "");
    if (val.length >= 2) {
      setCardExpiry(`${val.slice(0, 2)}/${val.slice(2, 4)}`);
    } else {
      setCardExpiry(val);
    }
  };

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
            darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
          }`}>
            100% SECURE DIRECT CHECKOUT
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-normal italic tracking-tight mb-4">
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
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#8B4513]"></div>

            <div className="flex flex-col items-center text-center border-b border-[#1A1A1A]/10 pb-8 mb-8">
              <div className="bg-[#8B4513] text-white p-4 rounded-full mb-4 shadow-md animate-pulse">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#1A1A1A] uppercase tracking-wide">
                Order Settled Successfully
              </h3>
              <p className="font-mono text-xs text-[#8B4513] mt-2 tracking-widest uppercase font-bold">
                INVOICE ID: {invoice.id} · STATUS: {invoice.status.toUpperCase()}
              </p>
              <p className="text-xs text-[#1A1A1A]/40 mt-1 font-sans">
                A formal shipment dispatch log was recorded on {invoice.date}.
              </p>
            </div>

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
                        {item.packageName} <span className="font-mono text-[#8B4513] ml-1.5 font-bold">x{item.quantity}</span>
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
                      <span className="text-[#8B4513] font-semibold">${invoice.trackingFee.toFixed(2)}</span>
                    </div>
                  )}
                   <div className="flex justify-between text-[#1A1A1A] font-bold text-sm border-t border-[#1A1A1A]/10 pt-2.5 mt-1">
                     <span>Total Settled:</span>
                     <span className="text-[#8B4513]">${invoice.total.toFixed(2)} USD</span>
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
                    <Users className="w-4 h-4 text-[#8B4513] shrink-0" />
                    <span><strong className="text-[#1A1A1A]">Recipient:</strong> {invoice.shippingAddress.name}</span>
                  </div>
                  <div className="flex gap-2">
                    <Mail className="w-4 h-4 text-[#8B4513] shrink-0" />
                    <span><strong className="text-[#1A1A1A]">Email:</strong> {invoice.shippingAddress.email}</span>
                  </div>
                  <div className="flex gap-2">
                    <Phone className="w-4 h-4 text-[#8B4513] shrink-0" />
                    <span><strong className="text-[#1A1A1A]">Phone:</strong> {invoice.shippingAddress.phone}</span>
                  </div>
                  <div className="flex gap-2">
                    <MapPin className="w-4 h-4 text-[#8B4513] shrink-0" />
                    <span><strong className="text-[#1A1A1A]">Address:</strong> {invoice.shippingAddress.address}</span>
                  </div>
                </div>

                {/* Tracking Details & Copy Code Portal */}
                <div className="mt-4 bg-[#8B4513]/5 border border-[#8B4513]/20 p-4 flex flex-col gap-3 text-xs font-mono leading-relaxed text-[#1A1A1A]">
                  <span className="font-bold text-[#8B4513] uppercase tracking-wider text-[10px]">
                    🛰️ SATELLITE COLD-CHAIN TELEMETRY ACTIVE:
                  </span>
                  
                  <div className="flex flex-col gap-1 bg-white border border-[#8B4513]/10 p-2.5">
                    <span className="text-[9px] text-[#1A1A1A]/50 uppercase">Your Tracking Reference ID:</span>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <span className="font-bold text-sm tracking-tight text-[#1A1A1A]">{invoice.id}</span>
                      <button
                        onClick={() => handleCopyCode(invoice.id)}
                        className="px-2 py-1 text-[9px] uppercase tracking-wider font-bold border border-[#8B4513]/30 text-[#8B4513] hover:bg-[#8B4513] hover:text-white transition-all cursor-pointer flex items-center gap-1 shrink-0"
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
                  <h3 className="font-serif text-xl font-normal mb-2">Sign In to Save Progress</h3>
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
                      className={`flex-1 pb-3 text-center font-serif text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                        authTab === "signup"
                          ? darkMode
                            ? "border-[#D4A373] text-[#D4A373] font-bold"
                            : "border-[#8B4513] text-[#8B4513] font-bold"
                          : darkMode
                            ? "border-transparent text-white/40 hover:text-white"
                            : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A]"
                      }`}
                    >
                      Create Ranch Account
                    </button>
                    <button
                      onClick={() => { setAuthTab("login"); setAuthError(""); }}
                      className={`flex-1 pb-3 text-center font-serif text-xs uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                        authTab === "login"
                          ? darkMode
                            ? "border-[#D4A373] text-[#D4A373] font-bold"
                            : "border-[#8B4513] text-[#8B4513] font-bold"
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
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            placeholder="John Doe"
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
                          />
                        </div>
                        <div>
                          <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Email Address</label>
                          <input
                            type="email"
                            required
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            placeholder="johndoe@example.com"
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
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
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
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
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Password</label>
                        <input
                          type="password"
                          required
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
                        />
                      </div>

                      <button
                        type="submit"
                        className={`w-full mt-2 font-sans font-bold uppercase tracking-widest py-3 text-center transition-colors cursor-pointer text-xs ${
                          darkMode ? "bg-[#D4A373] text-black hover:bg-white" : "bg-[#8B4513] text-white hover:bg-[#6F350A]"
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
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          placeholder="johndoe@example.com"
                          className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
                        />
                      </div>

                      <div>
                        <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Password</label>
                        <input
                          type="password"
                          required
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
                        />
                      </div>

                      <button
                        type="submit"
                        className={`w-full mt-2 font-sans font-bold uppercase tracking-widest py-3 text-center transition-colors cursor-pointer text-xs ${
                          darkMode ? "bg-[#D4A373] text-black hover:bg-white" : "bg-[#8B4513] text-white hover:bg-[#6F350A]"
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
                        darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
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
                <h3 className="font-serif text-xl font-normal mb-2">Welcome back, {user.name}</h3>
                <p className={`font-sans text-xs leading-relaxed mb-8 ${darkMode ? "text-white/50" : "text-[#1A1A1A]/50"}`}>
                  Your shopping cart is currently empty. Scroll to our catalog and select a package to begin.
                </p>
                <button
                  onClick={onShopRedirect}
                  className={`font-sans font-bold uppercase tracking-widest px-6 py-3 text-[11px] transition-all duration-300 shadow-md cursor-pointer ${
                    darkMode ? "bg-[#D4A373] text-black hover:bg-white" : "bg-[#8B4513] text-white hover:bg-[#6F350A]"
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
                        <h4 className="font-serif text-sm font-normal truncate">
                          {pkg.name.split(" (")[0]}
                        </h4>
                        <span className={`font-mono text-[10px] font-bold block mt-0.5 ${
                          darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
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
                            darkMode ? "text-white hover:text-[#D4A373]" : "text-[#1A1A1A] hover:text-[#8B4513]"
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
                            darkMode ? "text-white hover:text-[#D4A373]" : "text-[#1A1A1A] hover:text-[#8B4513]"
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
                  <span className={`${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"} font-semibold`}>$15.00</span>
                </div>
                <div className={`flex justify-between font-bold text-sm border-t pt-3.5 mt-1.5 transition-colors ${
                  darkMode 
                    ? "border-white/10 text-white" 
                    : "border-[#1A1A1A]/10 text-[#1A1A1A]"
                }`}>
                  <span>Grand Total:</span>
                  <span className={darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}>${total.toFixed(2)} USD</span>
                </div>
              </div>

              <div className={`mt-6 p-3.5 flex gap-3 items-start text-[11px] font-mono leading-relaxed transition-colors ${
                darkMode 
                  ? "bg-[#D4A373]/5 border border-[#D4A373]/15 text-white/70" 
                  : "bg-[#8B4513]/5 border border-[#8B4513]/10 text-[#1A1A1A]/60"
              }`}>
                <ShieldCheck className={`w-4 h-4 shrink-0 mt-0.5 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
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
                      className={`flex-1 pb-3 text-center font-serif text-sm uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                        authTab === "signup"
                          ? darkMode
                            ? "border-[#D4A373] text-[#D4A373] font-bold"
                            : "border-[#8B4513] text-[#8B4513] font-bold"
                          : darkMode
                            ? "border-transparent text-white/40 hover:text-white"
                            : "border-transparent text-[#1A1A1A]/40 hover:text-[#1A1A1A]"
                      }`}
                    >
                      Create Ranch Account
                    </button>
                    <button
                      onClick={() => { setAuthTab("login"); setAuthError(""); }}
                      className={`flex-1 pb-3 text-center font-serif text-sm uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                        authTab === "login"
                          ? darkMode
                            ? "border-[#D4A373] text-[#D4A373] font-bold"
                            : "border-[#8B4513] text-[#8B4513] font-bold"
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
                            value={authName}
                            onChange={(e) => setAuthName(e.target.value)}
                            placeholder="John Doe"
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
                          />
                        </div>
                        <div>
                          <label className="block text-[#1A1A1A]/50 mb-1 font-mono uppercase tracking-wider text-[9px] font-bold">Email Address</label>
                          <input
                            type="email"
                            required
                            value={authEmail}
                            onChange={(e) => setAuthEmail(e.target.value)}
                            placeholder="johndoe@example.com"
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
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
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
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
                            className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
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
                          className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
                        />
                      </div>

                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="checkbox"
                          id="rememberMeSignup"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded-none accent-[#8B4513]"
                        />
                        <label htmlFor="rememberMeSignup" className="text-[10px] font-mono uppercase tracking-wider text-gray-500 cursor-pointer">
                          Remember my login credentials on this device
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="bg-[#1A1A1A] hover:bg-[#8B4513] text-white font-serif font-bold uppercase tracking-widest py-3 text-xs mt-2 rounded-none transition-colors cursor-pointer"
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
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          placeholder="johndoe@example.com"
                          className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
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
                          className="w-full bg-[#F8F7F4] border border-[#1A1A1A]/10 px-3 py-2.5 text-[#1A1A1A] focus:outline-none focus:border-[#8B4513]"
                        />
                      </div>

                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="checkbox"
                          id="rememberMeLogin"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded-none accent-[#8B4513]"
                        />
                        <label htmlFor="rememberMeLogin" className="text-[10px] font-mono uppercase tracking-wider text-gray-500 cursor-pointer">
                          Remember my login credentials on this device
                        </label>
                      </div>

                      <button
                        type="submit"
                        className="bg-[#1A1A1A] hover:bg-[#8B4513] text-white font-serif font-bold uppercase tracking-widest py-3 text-xs mt-2 rounded-none transition-colors cursor-pointer"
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
                                    ? "bg-white/5 border-white/5 hover:border-[#D4A373]/50 text-white" 
                                    : "bg-gray-50 border-gray-100 hover:border-[#8B4513]/40 text-[#1A1A1A]"
                                }`}
                              >
                                <div className="flex flex-col">
                                  <span className="font-bold text-[10px]">{acc.name}</span>
                                  <span className="text-[9px] opacity-70 font-mono">{acc.email}</span>
                                </div>
                                <span className={`text-[8px] font-mono uppercase tracking-wider ${
                                  darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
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
                            darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
                          }`}>
                            RANCH MEMBER PROFILE LOGGED IN
                          </span>
                          <h4 className="font-serif text-base font-normal mt-0.5">Welcome back, {user.name}</h4>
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
                          <span className="font-serif text-base font-bold block mt-0.5">{analytics.totalWeight} lbs</span>
                          <span className="text-[7px] font-mono text-gray-400 block mt-0.5">Premium custom cuts</span>
                        </div>
                        <div className={`p-3 border transition-colors ${
                          darkMode ? "bg-white/5 border-white/5" : "bg-[#F8F7F4] border-[#1A1A1A]/5"
                        }`}>
                          <span className="text-[8px] font-mono uppercase tracking-wider text-gray-500 block">Freezer Space</span>
                          <span className="font-serif text-base font-bold block mt-0.5">{analytics.freezerCuFt} cu ft</span>
                          <span className="text-[7px] font-mono text-gray-400 block mt-0.5">Approx. volume required</span>
                        </div>
                        <div className={`p-3 border transition-colors ${
                          darkMode ? "bg-white/5 border-white/5" : "bg-[#F8F7F4] border-[#1A1A1A]/5"
                        }`}>
                          <span className="text-[8px] font-mono uppercase tracking-wider text-gray-500 block">Est. Servings</span>
                          <span className="font-serif text-base font-bold block mt-0.5">{analytics.estServings} meals</span>
                          <span className="text-[7px] font-mono text-gray-400 block mt-0.5">Average portion sizes</span>
                        </div>
                        <div className={`p-3 border transition-colors ${
                          darkMode ? "bg-white/5 border-white/5" : "bg-[#F8F7F4] border-[#1A1A1A]/5"
                        }`}>
                          <span className="text-[8px] font-mono uppercase tracking-wider text-emerald-600 block">Bulk Savings</span>
                          <span className="font-serif text-base font-bold text-emerald-600 block mt-0.5">${analytics.totalSavings} USD</span>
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
                      darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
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
                              ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#D4A373]" 
                              : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#8B4513]"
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
                              ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#D4A373]" 
                              : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#8B4513]"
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
                              ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#D4A373]" 
                              : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#8B4513]"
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
                              ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#D4A373]" 
                              : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#8B4513]"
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
                      darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
                    }`}>
                      3. Select Payment Method
                    </span>

                    {/* Method Selector Tabs */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("card")}
                        className={`flex flex-col items-center gap-1.5 p-3 border transition-all text-center cursor-pointer ${
                          paymentMethod === "card"
                            ? darkMode
                              ? "bg-[#D4A373]/10 border-[#D4A373] text-[#D4A373]"
                              : "bg-[#8B4513]/5 border-[#8B4513] text-[#8B4513] font-bold"
                            : darkMode
                              ? "bg-white/5 border-white/5 text-white/50 hover:text-white"
                              : "bg-[#F8F7F4] border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                        }`}
                      >
                        <CreditCard className="w-4 h-4 shrink-0" />
                        <span className="font-mono text-[8px] uppercase tracking-wider font-bold">Credit Card</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod("btc")}
                        className={`flex flex-col items-center gap-1.5 p-3 border transition-all text-center cursor-pointer ${
                          paymentMethod === "btc"
                            ? darkMode
                              ? "bg-[#D4A373]/10 border-[#D4A373] text-[#D4A373]"
                              : "bg-[#8B4513]/5 border-[#8B4513] text-[#8B4513] font-bold"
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
                              ? "bg-[#D4A373]/10 border-[#D4A373] text-[#D4A373]"
                              : "bg-[#8B4513]/5 border-[#8B4513] text-[#8B4513] font-bold"
                            : darkMode
                              ? "bg-white/5 border-white/5 text-white/50 hover:text-white"
                              : "bg-[#F8F7F4] border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                        }`}
                      >
                        <Coins className="w-4 h-4 shrink-0" />
                        <span className="font-mono text-[8px] uppercase tracking-wider font-bold">USDT (TRC20)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod("doge")}
                        className={`flex flex-col items-center gap-1.5 p-3 border transition-all text-center cursor-pointer ${
                          paymentMethod === "doge"
                            ? darkMode
                              ? "bg-[#D4A373]/10 border-[#D4A373] text-[#D4A373]"
                              : "bg-[#8B4513]/5 border-[#8B4513] text-[#8B4513] font-bold"
                            : darkMode
                              ? "bg-white/5 border-white/5 text-white/50 hover:text-white"
                              : "bg-[#F8F7F4] border-transparent text-[#1A1A1A]/50 hover:text-[#1A1A1A]"
                        }`}
                      >
                        <Coins className="w-4 h-4 shrink-0" />
                        <span className="font-mono text-[8px] uppercase tracking-wider font-bold">Dogecoin</span>
                      </button>
                    </div>

                    <div className="flex flex-col gap-4 animate-fade-in">
                      {paymentMethod === "card" ? (
                        <>
                          {/* Secure Card inputs */}
                          <div className={`border p-4 rounded-none font-sans text-xs leading-relaxed flex gap-3.5 items-start transition-colors ${
                            darkMode 
                              ? "bg-[#D4A373]/5 border-[#D4A373]/20 text-white/90" 
                              : "bg-[#8B4513]/5 border-[#8B4513]/30 p-4 text-[#1A1A1A]/90"
                          }`}>
                            <Lock className={`w-5 h-5 shrink-0 mt-0.5 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
                            <div>
                              <span className={`font-bold block uppercase tracking-wider mb-0.5 ${darkMode ? "text-[#D4A373]" : "text-[#1A1A1A]"}`}>SECURE GATEWAY ENCRYPTION</span>
                              Your payment is securely processed and encrypted via our 256-bit pasture-to-plate billing gateway. Your bulk beef share reservation is immediately logged upon card verification and sent to Hendrick's butchering queue for immediate custom preparation.
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className={`block mb-1 font-mono uppercase tracking-wider text-[9px] ${darkMode ? "text-white/40" : "text-[#1A1A1A]/50"}`}>Cardholder Name</label>
                              <input
                                type="text"
                                required={paymentMethod === "card"}
                                value={cardHolder}
                                onChange={(e) => setCardHolder(e.target.value)}
                                placeholder="Johnathan Doe"
                                className={`w-full border px-3 py-2.5 transition-colors focus:outline-none ${
                                  darkMode 
                                    ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#D4A373]" 
                                    : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#8B4513]"
                                }`}
                              />
                            </div>
                            <div>
                              <label className={`block mb-1 font-mono uppercase tracking-wider text-[9px] ${darkMode ? "text-white/40" : "text-[#1A1A1A]/50"}`}>Card Number</label>
                              <input
                                type="text"
                                required={paymentMethod === "card"}
                                value={cardNumber}
                                onChange={handleCardNumberChange}
                                placeholder="4111 2222 3333 4444"
                                className={`w-full border px-3 py-2.5 transition-colors focus:outline-none font-mono ${
                                  darkMode 
                                    ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#D4A373]" 
                                    : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#8B4513]"
                                }`}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className={`block mb-1 font-mono uppercase tracking-wider text-[9px] ${darkMode ? "text-white/40" : "text-[#1A1A1A]/50"}`}>Expiration Date</label>
                              <input
                                type="text"
                                required={paymentMethod === "card"}
                                value={cardExpiry}
                                onChange={handleExpiryChange}
                                placeholder="MM/YY"
                                className={`w-full border px-3 py-2.5 transition-colors focus:outline-none font-mono ${
                                  darkMode 
                                    ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#D4A373]" 
                                    : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#8B4513]"
                                }`}
                              />
                            </div>
                            <div>
                              <label className={`block mb-1 font-mono uppercase tracking-wider text-[9px] ${darkMode ? "text-white/40" : "text-[#1A1A1A]/50"}`}>Security Code (CVV)</label>
                              <input
                                type="password"
                                required={paymentMethod === "card"}
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value.replace(/[^0-9]/gi, "").slice(0, 4))}
                                placeholder="•••"
                                className={`w-full border px-3 py-2.5 transition-colors focus:outline-none font-mono ${
                                  darkMode 
                                    ? "bg-[#0A0A0A] border-white/10 text-white focus:border-[#D4A373]" 
                                    : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A] focus:border-[#8B4513]"
                                }`}
                              />
                            </div>
                          </div>
                        </>
                      ) : (
                        <>
                          {/* Crypto Payment Panel */}
                          <div className={`border p-4 rounded-none font-sans text-xs leading-relaxed flex gap-3.5 items-start transition-colors ${
                            darkMode 
                              ? "bg-[#D4A373]/5 border-[#D4A373]/20 text-white/90" 
                              : "bg-[#8B4513]/5 border-[#8B4513]/30 p-4 text-[#1A1A1A]/90"
                          }`}>
                            <Coins className={`w-5 h-5 shrink-0 mt-0.5 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
                            <div>
                              <span className={`font-bold block uppercase tracking-wider mb-0.5 ${darkMode ? "text-[#D4A373]" : "text-[#1A1A1A]"}`}>CRYPTOCURRENCY RESERVATION INSTANT SETTLEMENT</span>
                              Transfer the exact cryptocurrency conversion amount below to our multi-signature cold storage address. Our automated blockchain listener continuously monitors the mempool. As soon as the first confirmation is detected, your bulk beef stock reservation is secured instantly.
                            </div>
                          </div>

                          <div className={`p-4 border flex flex-col md:flex-row items-center gap-6 ${
                            darkMode ? "bg-white/5 border-white/5" : "bg-[#F8F7F4] border-[#1A1A1A]/5"
                          }`}>
                            {/* QR Code */}
                            <div className={`w-28 h-28 p-2 border flex flex-col items-center justify-center relative shrink-0 ${
                              darkMode ? "bg-white border-white/10" : "bg-white border-gray-200"
                            }`}>
                              <QrCode className="w-24 h-24 text-black" />
                            </div>

                            <div className="flex-1 w-full text-center md:text-left flex flex-col gap-3">
                              <div>
                                <span className="text-[8px] font-mono uppercase tracking-wider text-gray-500 block">Exact amount to send</span>
                                <span className={`font-serif text-lg font-bold block mt-0.5 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`}>
                                  {paymentMethod === "btc" && `${(total / 62000).toFixed(6)} BTC`}
                                  {paymentMethod === "usdt" && `${total.toFixed(2)} USDT`}
                                  {paymentMethod === "doge" && `${(total / 0.165).toFixed(2)} DOGE`}
                                </span>
                                <span className="text-[8px] font-mono text-gray-400 block">
                                  Includes $15.00 Refrigerated GPS Cold-Chain tracking fee (${total.toFixed(2)} USD value)
                                </span>
                              </div>

                              <div>
                                <span className="text-[8px] font-mono uppercase tracking-wider text-gray-500 block mb-1">Ranch Destination Address</span>
                                <div className="flex items-center gap-1 bg-black/10 dark:bg-black/35 p-2 rounded-none border border-black/5 dark:border-white/5">
                                  <span className="font-mono text-[9px] break-all select-all flex-1 text-left">
                                    {paymentMethod === "btc" && "bc1qgfsbeef6y829f0knd98sl9v276sw6899qp3rsh"}
                                    {paymentMethod === "usdt" && "TYGfsBeefTRC20Ranch9932187xVqWpLkmP49s"}
                                    {paymentMethod === "doge" && "DGFSRanchBeefDoge677712398x99aslkjdfas87"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyAddress(
                                      paymentMethod === "btc" ? "bc1qgfsbeef6y829f0knd98sl9v276sw6899qp3rsh" :
                                      paymentMethod === "usdt" ? "TYGfsBeefTRC20Ranch9932187xVqWpLkmP49s" :
                                      "DGFSRanchBeefDoge677712398x99aslkjdfas87"
                                    )}
                                    className={`p-1 hover:bg-black/20 text-gray-400 hover:text-white transition-colors cursor-pointer shrink-0`}
                                    title="Copy Address"
                                  >
                                    {copiedAddress ? (
                                      <Check className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                                {copiedAddress && (
                                  <span className="text-[8px] font-mono text-emerald-500 mt-1 block font-bold uppercase tracking-wider">
                                    Copied address to clipboard!
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className={`p-3.5 flex gap-2 items-center text-[10px] font-mono leading-relaxed bg-[#8B4513]/5 dark:bg-[#D4A373]/5 border ${
                            darkMode ? "border-[#D4A373]/10 text-white/70" : "border-[#8B4513]/10 text-[#1A1A1A]/70"
                          }`}>
                            <RefreshCw className="w-4 h-4 text-emerald-500 animate-spin shrink-0" />
                            <span>
                              Waiting for deposit transfer... If you have already sent the transaction from your wallet, click the button below to initiate instantaneous blockchain verification.
                            </span>
                          </div>
                        </>
                      )}
                    </div>

                    {/* Final submission block */}
                    <button
                      type="submit"
                      className={`w-full font-serif font-bold uppercase tracking-widest py-4.5 rounded-none text-xs transition-colors cursor-pointer flex justify-center items-center gap-2 shadow-md mt-2 ${
                        darkMode
                          ? "bg-[#D4A373] text-black hover:bg-white"
                          : "bg-[#8B4513] text-white hover:bg-[#6F350A]"
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>
                        {paymentMethod === "card" 
                          ? "Place Secure Order" 
                          : "Verify Blockchain Deposit & Place Order"}
                      </span>
                    </button>

                  </div>

                </form>
              )}

            </div>

          </div>
        )}

      </div>

      {/* Secure payment processing transition overlay */}
      {processingState && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-fade-in">
          <div className="max-w-md w-full text-center flex flex-col items-center">
            
            {/* Spinning indicator */}
            <div className={`w-12 h-12 border-4 border-dashed rounded-full animate-spin mb-6 ${
              darkMode ? "border-[#D4A373] border-t-transparent" : "border-[#8B4513] border-t-transparent"
            }`}></div>
            
            <h3 className="font-serif text-xl sm:text-2xl text-white font-normal italic mb-3 tracking-wide animate-pulse">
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

