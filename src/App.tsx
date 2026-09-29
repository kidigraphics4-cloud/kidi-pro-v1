import React, { useState, useEffect } from "react";
import Hero from "./components/Hero";
import { BEEF_PACKAGES } from "./data";
import CellarVisualizer from "./components/CellarVisualizer";
import CutEstimator from "./components/CutEstimator";
import RestaurantMenu from "./components/RestaurantMenu";
import ButcherHotline from "./components/ButcherHotline";
import ReservationSystem from "./components/ReservationSystem";
import Heritage from "./components/Heritage";
import ShippingTracker from "./components/ShippingTracker";
import AdminOrders from "./components/AdminOrders";
import { CartItem, User } from "./types";
import BrandLogo from "./components/BrandLogo";
import Footer from "./components/Footer";
import { FAQ, ShippingPolicy, ReturnsRefunds, PrivacyPolicy, TermsOfService } from "./components/LegalPages";
import { 
  ShoppingCart, Menu, X, Landmark, Compass, Calculator, 
  Sparkles, ShieldCheck, Sun, Moon, LogOut, User as UserIcon,
  Clock, MapPin, ChevronRight, Beef, ArrowLeft
} from "lucide-react";

export default function App() {
  const [activeScreen, setActiveScreen] = useState<string>("items");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);

  // State for Dark/Light theme mode toggle
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("ranch_dark_mode");
    return saved ? JSON.parse(saved) : false;
  });
  
  // State for E-commerce Cart
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("ranch_cart");
    return saved ? JSON.parse(saved) : [];
  });

  // State for User Authentication (Stored on device)
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("ranch_logged_user");
    return saved ? JSON.parse(saved) : null;
  });

  // State for Toast Notifications
  const [toast, setToast] = useState<{ message: string; show: boolean } | null>(null);

  const showToast = (message: string) => {
    setToast({ message, show: true });
    // Auto-hide toast
    setTimeout(() => {
      setToast((prev) => prev ? { ...prev, show: false } : null);
    }, 3000);
  };

  // Persist Theme Preference
  useEffect(() => {
    localStorage.setItem("ranch_dark_mode", JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Persist Cart
  useEffect(() => {
    localStorage.setItem("ranch_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // History Popstate
  useEffect(() => {
    // When the app mounts, setup the exit_confirm trap
    if (!window.history.state || !window.history.state.screenId) {
      window.history.replaceState({ screenId: 'exit_confirm' }, "", "");
      window.history.pushState({ screenId: 'items' }, "", "#items");
    }

    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.screenId) {
        if (event.state.screenId === 'exit_confirm') {
          // They pressed back from 'items'. Trap it and show popup.
          setShowExitConfirm(true);
          window.history.pushState({ screenId: 'items' }, "", "#items");
        } else {
          setActiveScreen(event.state.screenId);
        }
      } else {
        setActiveScreen("items");
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Screen navigation helper
  const handleNavigate = (screenId: string) => {
    setActiveScreen(screenId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (window.history.state?.screenId !== screenId) {
      window.history.pushState({ screenId }, "", `#${screenId}`);
    }
  };
  
  // Render back button helper
  const renderBackButton = () => {
    if (activeScreen === "items") return null;
    return (
      <button 
        onClick={() => {
          if (window.history.state) {
            window.history.back();
          } else {
            handleNavigate("items");
          }
        }}
        className={`flex items-center gap-2 px-4 py-2 mb-6 font-sans text-xs font-bold uppercase tracking-widest border transition-all duration-300 ${
          darkMode 
            ? "border-white/20 text-white hover:bg-white/10" 
            : "border-[#800020]/20 text-[#800020] hover:bg-[#800020]/10"
        }`}
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>
    );
  };

  // Cart quantity handlers
  const handleAddToCart = (packageId: string) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.packageId === packageId);
      if (existing) {
        return prev.map((item) =>
          item.packageId === packageId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { packageId, quantity: 1 }];
    });
    
    // Smoothly toast confirmation, and do NOT navigate out of screen!
    const pkg = BEEF_PACKAGES.find(p => p.id === packageId);
    if (pkg) {
      showToast(`Added ${pkg.name.split(" (")[0]} to your cart!`);
    }
  };

  const handleUpdateCartQty = (packageId: string, quantity: number) => {
    setCartItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.packageId !== packageId);
      }
      return prev.map((item) =>
        item.packageId === packageId ? { ...item, quantity } : item
      );
    });
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  // Auth handlers
  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem("ranch_logged_user", JSON.stringify(userData));
    // Remember which server-side session this device opened so logging out can
    // close it (staff can then tell an ended session from an unclosed one).
    if (userData.sessionId) {
      localStorage.setItem("ranch_session_id", userData.sessionId);
    }
    // Direct checkout or profile dashboard
    handleNavigate("checkout");
  };

  const handleLogout = () => {
    const sessionId = localStorage.getItem("ranch_session_id");
    if (sessionId) {
      fetch("/api/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId })
      }).catch((err) => console.error("Could not close the login session:", err));
      localStorage.removeItem("ranch_session_id");
    }
    setUser(null);
    localStorage.removeItem("ranch_logged_user");
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Nav configuration
  const navItems = [
    { id: "items", label: "Premium Shares", icon: Compass, subLabel: "Steaks, Roasts & Cuts" },
    { id: "calculator", label: "Space Calculator", icon: Calculator, subLabel: "Freezer Space Planner" },
    { id: "checkout", label: "Grassfield Order Portal", icon: ShoppingCart, subLabel: "Review & Checkout" },
    { id: "education", label: "Butcher Advice", icon: Sparkles, subLabel: "Anatomy & AI Consult" },
    { id: "tracking", label: "Order Tracking", icon: ShieldCheck, subLabel: "Refrigerated Transit" },
    { id: "history", label: "Ranch Heritage", icon: Landmark, subLabel: "5th Generation Story" }
  ];

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans antialiased flex flex-col md:flex-row ${
      darkMode 
        ? "bg-[#0A0A0A] text-white selection:bg-[#FF6347] selection:text-black" 
        : "bg-[#F8F7F4] text-[#1A1A1A] selection:bg-[#800020] selection:text-white"
    }`}>
      
      {/* --- RESPONSIVE MOBILE TOP BAR --- */}
      <div className={`md:hidden sticky top-0 z-40 px-5 py-4 border-b flex items-center justify-between backdrop-blur-md transition-colors ${
        darkMode ? "bg-[#0A0A0A]/95 border-white/10" : "bg-[#F8F7F4]/95 border-[#1A1A1A]/10"
      }`}>
        <BrandLogo darkMode={darkMode} variant="header" className="w-48 max-w-[190px]" />
        <div className="flex items-center gap-3">
          {/* Cart Trigger button */}
          <button
            onClick={() => handleNavigate("checkout")}
            className={`relative p-2 border ${
              darkMode ? "border-white/10 text-white" : "border-black/10 text-[#1A1A1A]"
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            {totalCartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#6b705c] text-white text-[10px] font-mono font-bold flex items-center justify-center">
                {totalCartCount}
              </span>
            )}
          </button>
          {/* Drawer trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 border ${
              darkMode ? "border-white/10 text-white" : "border-black/10 text-[#1A1A1A]"
            }`}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* --- SIDEBAR CONTAINER (DESKTOP PERSISTENT & MOBILE DRAWER) --- */}
      <aside className={`fixed md:sticky top-0 left-0 h-screen w-72 shrink-0 z-50 flex flex-col justify-between border-r p-6 overflow-y-auto transition-all duration-300 transform md:transform-none ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      } ${
        darkMode 
          ? "bg-[#0E0E0E] border-white/10 text-[#F5F5F0]" 
          : "bg-[#f2efeb] border-[#1c1c1a]/10 text-[#1c1c1a]"
      }`}>
        
        <div className="space-y-8 text-left">
          {/* Header Branding */}
          <div className="flex justify-between items-start">
            <div className="w-full flex justify-center">
              <BrandLogo darkMode={darkMode} variant="sidebar" className="w-full max-w-[210px]" />
            </div>
            {/* Mobile close button inside drawer */}
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden p-1 opacity-60 hover:opacity-100 shrink-0 ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User auth mini card */}
          <div className={`p-3.5 border flex items-center justify-between ${
            darkMode ? "bg-white/5 border-white/10" : "bg-black/5 border-[#1c1c1a]/10"
          }`}>
            {user ? (
              <div className="flex items-center gap-3 w-full justify-between">
                <div className="flex items-center gap-2">
                  <UserIcon className="w-4 h-4 opacity-60" />
                  <div className="flex flex-col">
                    <span className="text-sm font-sans font-bold leading-none">{user.name}</span>
                    <span className="text-[9px] font-mono tracking-wider opacity-60 uppercase mt-1">Member Account</span>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-1 opacity-50 hover:opacity-100 hover:text-red-500 transition-colors"
                  title="Log Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNavigate("checkout")}
                className="flex items-center justify-between w-full text-left"
              >
                <div className="flex items-center gap-2">
                  <UserIcon className="w-4 h-4 opacity-60" />
                  <div className="flex flex-col">
                    <span className="text-sm font-sans font-bold leading-none">Guest User</span>
                    <span className="text-[9px] font-mono tracking-wider opacity-60 uppercase mt-1">Sign in to save progress</span>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              </button>
            )}
          </div>

          {/* Dynamic Screen Toggles */}
          <nav className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive = activeScreen === item.id;
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`px-3 py-3 font-sans flex items-center gap-3.5 border transition-all duration-300 text-left cursor-pointer group relative ${
                    isActive
                      ? darkMode
                        ? "bg-[#FF6347]/10 border-[#FF6347] text-[#FF6347]"
                        : "bg-[#6b705c]/10 border-[#6b705c] text-[#6b705c] font-bold"
                      : darkMode
                        ? "border-transparent text-white/75 hover:bg-white/5 hover:text-white"
                        : "border-transparent text-[#1c1c1a]/75 hover:bg-black/5 hover:text-[#1c1c1a]"
                  }`}
                >
                  <IconComp className="w-4.5 h-4.5 shrink-0 opacity-85" />
                  <div className="flex flex-col">
                    <span className="text-sm font-sans font-bold leading-none">{item.label}</span>
                    <span className="text-[10px] font-mono uppercase tracking-wider opacity-60 mt-1">{item.subLabel}</span>
                  </div>
                  
                  {/* Subtle selection line */}
                  {isActive && (
                    <div className={`absolute top-0 bottom-0 left-0 w-0.5 ${
                      darkMode ? "bg-[#FF6347]" : "bg-[#6b705c]"
                    }`}></div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer Details & Cart Status Button */}
        <div className="space-y-4 pt-6 border-t border-gray-500/10 text-left">
          
          {/* Address details */}
          <div className="space-y-1.5 font-mono text-[10px] uppercase tracking-wider opacity-60">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3 h-3 shrink-0" />
              <span>Sulphur Rock, Arkansas</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 shrink-0" />
              <span>Mon - Sat: 9 AM - 5 PM</span>
            </div>
          </div>

          {/* Theme Mode & Cart Row */}
          <div className="flex gap-2">
            
            {/* Elegant Sun / Moon black toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2.5 border flex items-center justify-center transition-all cursor-pointer flex-1 ${
                darkMode 
                  ? "bg-white/5 border-white/10 hover:bg-white/10 text-[#FF6347]" 
                  : "bg-black/5 border-black/10 hover:bg-black/10 text-[#6b705c]"
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => handleNavigate("checkout")}
              className={`px-4 py-2.5 border font-mono text-[11px] uppercase tracking-wider font-bold flex items-center justify-between gap-3 cursor-pointer flex-4 ${
                activeScreen === "checkout"
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500"
                  : darkMode 
                    ? "bg-white/5 border-white/10 hover:bg-white/10 text-white" 
                    : "bg-black/5 border-black/10 hover:bg-black/10 text-black"
              }`}
            >
              <span className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                <span>Cart</span>
              </span>
              <span className={`font-mono text-[10px] px-1.5 py-0.5 ${
                totalCartCount > 0 ? "bg-[#6b705c] text-white" : "bg-gray-500/10 opacity-40"
              }`}>
                {totalCartCount}
              </span>
            </button>

          </div>

          {/* Disclaimer details */}
          <div className="font-mono text-[10px] uppercase tracking-widest text-center opacity-40">
            5th Gen Family Led
          </div>

        </div>

      </aside>

      {/* --- MAIN PANEL SCROLLABLE CONTENT VIEW --- */}
      <main className={`flex-1 min-h-screen overflow-y-auto ${
        darkMode ? "bg-[#0A0A0A]" : "bg-[#F8F7F4]"
      }`}>
        
        {/* Dynamic content rendering based on active tab screen */}
        <div className="w-full animate-fade-in">
          
          {/* Premium Share Catalog */}
          {activeScreen === "items" && (
            <div className="w-full text-left">
              <Hero 
                onShopNow={() => {
                  const el = document.getElementById("shop");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                onFreezerCalc={() => handleNavigate("calculator")}
                darkMode={darkMode}
              />
              <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 space-y-12">
                <RestaurantMenu 
                  onAddToCart={handleAddToCart}
                  onUpdateCartQty={handleUpdateCartQty}
                  cartItems={cartItems}
                  darkMode={darkMode}
                />
              </div>
            </div>
          )}

          {/* Freezer Calculator */}
          {activeScreen === "calculator" && (
            <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 space-y-6 text-left">
              {renderBackButton()}
              <CutEstimator 
                onAddToCart={handleAddToCart}
                cartItems={cartItems}
                darkMode={darkMode}
              />
            </div>
          )}

          {/* Anatomy Education & Butcher AI Consultation Hotline */}
          {activeScreen === "education" && (
            <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 space-y-12 text-left">
              {renderBackButton()}
              <CellarVisualizer 
                onShopRedirect={() => handleNavigate("items")}
                darkMode={darkMode}
              />
              <ButcherHotline darkMode={darkMode} />
            </div>
          )}

          {/* Checkout, Cart Review, and Secure Direct Payment Screen */}
          {activeScreen === "checkout" && (
            <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 space-y-6 text-left">
              {renderBackButton()}
              <ReservationSystem 
                cartItems={cartItems}
                onUpdateCartQty={handleUpdateCartQty}
                onClearCart={handleClearCart}
                user={user}
                onLogin={handleLogin}
                darkMode={darkMode}
                onShopRedirect={() => handleNavigate("items")}
                onNavigate={handleNavigate}
                onCheckoutComplete={() => {
                  // Checkout is complete, clear the cart to finalize but let the user view their receipt
                  handleClearCart();
                }}
              />
            </div>
          )}

          {/* Shipping Tracker Screen */}
          {activeScreen === "tracking" && (
            <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 space-y-6 text-left">
              {renderBackButton()}
              <ShippingTracker darkMode={darkMode} />
            </div>
          )}

          {/* Ranch staff portal - manual payment verification & manual logistics */}
          {activeScreen === "admin" && (
            <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 space-y-6 text-left">
              {renderBackButton()}
              <AdminOrders darkMode={darkMode} />
            </div>
          )}

          {/* Historic Heritage legacy story */}
          {activeScreen === "history" && (
            <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 space-y-6 text-left">
              {renderBackButton()}
              <Heritage darkMode={darkMode} onNavigate={handleNavigate} />
            </div>
          )}

          {/* Support / Legal Pages */}
          {activeScreen === "faq" && (
            <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 space-y-6 text-left">
              {renderBackButton()}
              <FAQ darkMode={darkMode} />
            </div>
          )}
          {activeScreen === "shipping" && (
            <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 space-y-6 text-left">
              {renderBackButton()}
              <ShippingPolicy darkMode={darkMode} />
            </div>
          )}
          {activeScreen === "returns" && (
            <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 space-y-6 text-left">
              {renderBackButton()}
              <ReturnsRefunds darkMode={darkMode} />
            </div>
          )}
          {activeScreen === "privacy" && (
            <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 space-y-6 text-left">
              {renderBackButton()}
              <PrivacyPolicy darkMode={darkMode} />
            </div>
          )}
          {activeScreen === "terms" && (
            <div className="max-w-6xl mx-auto p-6 md:p-10 lg:p-12 space-y-6 text-left">
              {renderBackButton()}
              <TermsOfService darkMode={darkMode} />
            </div>
          )}

        </div>

        <Footer darkMode={darkMode} onNavigate={handleNavigate} />

      </main>

      {/* Mobile background drawer backdrop */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-45 bg-black/50 backdrop-blur-xs md:hidden"
        ></div>
      )}

      {/* Exit Confirmation Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className={`w-full max-w-sm rounded-xl border p-6 text-center shadow-2xl ${
            darkMode ? "bg-[#141414] border-white/10 text-white" : "bg-white border-[#800020]/20 text-[#1A1A1A]"
          }`}>
            <h3 className="text-xl font-bold mb-3 font-serif">Leave the Ranch?</h3>
            <p className={`mb-6 text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
              Are you sure you want to exit the application?
            </p>
            <div className="flex gap-4 justify-center">
              <button 
                onClick={() => setShowExitConfirm(false)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-bold tracking-wider transition-all duration-300 ${
                  darkMode ? "bg-white/10 hover:bg-white/20 text-white" : "bg-[#800020]/10 hover:bg-[#800020]/20 text-[#800020]"
                }`}
              >
                CANCEL
              </button>
              <button 
                onClick={() => {
                  setShowExitConfirm(false);
                  window.history.go(-2);
                }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-bold tracking-wider text-white transition-all duration-300 ${
                  darkMode ? "bg-[#FF6347] hover:bg-[#FF6347]/80" : "bg-[#800020] hover:bg-[#800020]/80"
                }`}
              >
                EXIT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Elegant Toast Feedback */}
      {toast && toast.show && (
        <div className={`fixed bottom-6 right-6 z-[100] px-5 py-3.5 border shadow-xl flex items-center gap-3 animate-fade-in transition-all duration-300 ${
          darkMode 
            ? "bg-[#141414] border-[#FF6347]/30 text-[#FF6347]" 
            : "bg-white border-[#800020]/30 text-[#800020]"
        }`}>
          <div className={`w-2 h-2 rounded-full animate-ping ${darkMode ? "bg-[#FF6347]" : "bg-[#800020]"}`} />
          <span className="font-mono text-xs uppercase tracking-wider font-bold">
            {toast.message}
          </span>
        </div>
      )}

    </div>
  );
}
