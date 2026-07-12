import React, { useState, useEffect } from "react";
import Hero from "./components/Hero";
import CellarVisualizer from "./components/CellarVisualizer";
import CutEstimator from "./components/CutEstimator";
import RestaurantMenu from "./components/RestaurantMenu";
import ButcherHotline from "./components/ButcherHotline";
import ReservationSystem from "./components/ReservationSystem";
import Heritage from "./components/Heritage";
import ShippingTracker from "./components/ShippingTracker";
import { CartItem, User } from "./types";
import { 
  ShoppingCart, Menu, X, Landmark, Compass, Calculator, 
  Sparkles, ShieldCheck, Sun, Moon, LogOut, User as UserIcon,
  Clock, MapPin, ChevronRight
} from "lucide-react";

export default function App() {
  const [activeScreen, setActiveScreen] = useState<string>("items");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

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

  // Screen navigation helper
  const handleNavigate = (screenId: string) => {
    setActiveScreen(screenId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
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
    
    // Automatically navigate to checkout so user can review/pay
    handleNavigate("checkout");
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
    // Direct checkout or profile dashboard
    handleNavigate("checkout");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("ranch_logged_user");
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Nav configuration
  const navItems = [
    { id: "items", label: "Premium Shares", icon: Compass, subLabel: "Steaks, Roasts & Cuts" },
    { id: "calculator", label: "Space Calculator", icon: Calculator, subLabel: "Freezer Space Planner" },
    { id: "education", label: "Butcher Advice", icon: Sparkles, subLabel: "Anatomy & AI Consult" },
    { id: "tracking", label: "Order Tracking", icon: ShieldCheck, subLabel: "Refrigerated Transit" },
    { id: "history", label: "Ranch Heritage", icon: Landmark, subLabel: "5th Generation Story" }
  ];

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans antialiased flex flex-col md:flex-row ${
      darkMode 
        ? "bg-[#0A0A0A] text-white selection:bg-[#D4A373] selection:text-black" 
        : "bg-[#F8F7F4] text-[#1A1A1A] selection:bg-[#8B4513] selection:text-white"
    }`}>
      
      {/* --- RESPONSIVE MOBILE TOP BAR --- */}
      <div className={`md:hidden sticky top-0 z-40 px-5 py-4 border-b flex items-center justify-between backdrop-blur-md transition-colors ${
        darkMode ? "bg-[#0A0A0A]/95 border-white/10" : "bg-[#F8F7F4]/95 border-[#1A1A1A]/10"
      }`}>
        <div className="flex flex-col text-left">
          <span className="font-serif text-lg italic font-semibold leading-none">Grassfedbeefsupply</span>
          <span className="font-mono text-[7px] uppercase tracking-wider text-gray-500 mt-1">5th Gen legacy · Sulphur Rock, AR</span>
        </div>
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
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#6b705c] text-white text-[8px] font-mono font-bold flex items-center justify-center">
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
      <aside className={`fixed md:sticky top-0 left-0 h-screen w-72 shrink-0 z-50 flex flex-col justify-between border-r p-6 transition-all duration-300 transform md:transform-none ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      } ${
        darkMode 
          ? "bg-[#0E0E0E] border-white/10 text-[#F5F5F0]" 
          : "bg-[#f2efeb] border-[#1c1c1a]/10 text-[#1c1c1a]"
      }`}>
        
        <div className="space-y-8 text-left">
          {/* Header Branding */}
          <div className="flex justify-between items-center">
            <div className="flex flex-col">
              <span className="font-serif text-2xl italic font-bold tracking-tight">Grassfedbeefsupply</span>
              <span className={`font-mono text-[8px] uppercase tracking-[0.2em] mt-1 font-bold ${
                darkMode ? "text-[#D4A373]" : "text-[#6b705c]"
              }`}>
                5TH GENERATION LEGACY
              </span>
            </div>
            {/* Mobile close button inside drawer */}
            <button 
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden p-1 opacity-60 hover:opacity-100"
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
                  <UserIcon className="w-3.5 h-3.5 opacity-60" />
                  <div className="flex flex-col">
                    <span className="text-xs font-serif font-bold leading-none">{user.name}</span>
                    <span className="text-[7px] font-mono tracking-wider opacity-50 uppercase mt-0.5">Member Account</span>
                  </div>
                </div>
                <button 
                  onClick={handleLogout}
                  className="p-1 opacity-50 hover:opacity-100 hover:text-red-500 transition-colors"
                  title="Log Out"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNavigate("checkout")}
                className="flex items-center justify-between w-full text-left"
              >
                <div className="flex items-center gap-2">
                  <UserIcon className="w-3.5 h-3.5 opacity-60" />
                  <div className="flex flex-col">
                    <span className="text-xs font-serif font-bold leading-none">Guest User</span>
                    <span className="text-[7px] font-mono tracking-wider opacity-50 uppercase mt-0.5">Sign in to save progress</span>
                  </div>
                </div>
                <ChevronRight className="w-3 h-3 opacity-60" />
              </button>
            )}
          </div>

          {/* Dynamic Screen Toggles */}
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeScreen === item.id;
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`px-3 py-2.5 font-sans flex items-center gap-3 border transition-all duration-300 text-left cursor-pointer group relative ${
                    isActive
                      ? darkMode
                        ? "bg-[#D4A373]/10 border-[#D4A373] text-[#D4A373]"
                        : "bg-[#6b705c]/10 border-[#6b705c] text-[#6b705c] font-bold"
                      : darkMode
                        ? "border-transparent text-white/75 hover:bg-white/5 hover:text-white"
                        : "border-transparent text-[#1c1c1a]/75 hover:bg-black/5 hover:text-[#1c1c1a]"
                  }`}
                >
                  <IconComp className="w-4 h-4 shrink-0 opacity-80" />
                  <div className="flex flex-col">
                    <span className="text-xs font-serif font-semibold leading-none">{item.label}</span>
                    <span className="text-[8px] font-mono uppercase tracking-wider opacity-45 mt-0.5">{item.subLabel}</span>
                  </div>
                  
                  {/* Subtle selection line */}
                  {isActive && (
                    <div className={`absolute top-0 bottom-0 left-0 w-0.5 ${
                      darkMode ? "bg-[#D4A373]" : "bg-[#6b705c]"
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
          <div className="space-y-1 font-mono text-[8px] uppercase tracking-wider opacity-50">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-2.5 h-2.5 shrink-0" />
              <span>Sulphur Rock, Arkansas</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-2.5 h-2.5 shrink-0" />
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
                  ? "bg-white/5 border-white/10 hover:bg-white/10 text-[#D4A373]" 
                  : "bg-black/5 border-black/10 hover:bg-black/10 text-[#6b705c]"
              }`}
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => handleNavigate("checkout")}
              className={`px-4 py-2.5 border font-mono text-[9px] uppercase tracking-wider font-bold flex items-center justify-between gap-3 cursor-pointer flex-4 ${
                activeScreen === "checkout"
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500"
                  : darkMode 
                    ? "bg-white/5 border-white/10 hover:bg-white/10 text-white" 
                    : "bg-black/5 border-black/10 hover:bg-black/10 text-black"
              }`}
            >
              <span className="flex items-center gap-2">
                <ShoppingCart className="w-3.5 h-3.5" />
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
          <div className="font-mono text-[8px] uppercase tracking-widest text-center opacity-30">
            5th Gen Family Led
          </div>

        </div>

      </aside>

      {/* --- MAIN PANEL SCROLLABLE CONTENT VIEW --- */}
      <main className={`flex-1 min-h-screen p-6 md:p-10 lg:p-12 overflow-y-auto ${
        darkMode ? "bg-[#0A0A0A]" : "bg-[#F8F7F4]"
      }`}>
        
        {/* Dynamic content rendering based on active tab screen */}
        <div className="max-w-6xl mx-auto space-y-12 animate-fade-in">
          
          {/* Premium Share Catalog */}
          {activeScreen === "items" && (
            <div className="space-y-12 text-left">
              <Hero 
                onShopNow={() => {
                  const el = document.getElementById("shop");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                onFreezerCalc={() => handleNavigate("calculator")}
                darkMode={darkMode}
              />
              <RestaurantMenu 
                onAddToCart={handleAddToCart}
                onUpdateCartQty={handleUpdateCartQty}
                cartItems={cartItems}
                darkMode={darkMode}
              />
            </div>
          )}

          {/* Freezer Calculator */}
          {activeScreen === "calculator" && (
            <div className="space-y-6 text-left">
              <CutEstimator 
                onAddToCart={handleAddToCart}
                cartItems={cartItems}
                darkMode={darkMode}
              />
            </div>
          )}

          {/* Anatomy Education & Butcher AI Consultation Hotline */}
          {activeScreen === "education" && (
            <div className="space-y-12 text-left">
              <CellarVisualizer 
                onShopRedirect={() => handleNavigate("items")}
                darkMode={darkMode}
              />
              <ButcherHotline darkMode={darkMode} />
            </div>
          )}

          {/* Checkout, Cart Review, and Secure Direct Payment Screen */}
          {activeScreen === "checkout" && (
            <div className="space-y-6 text-left">
              <ReservationSystem 
                cartItems={cartItems}
                onUpdateCartQty={handleUpdateCartQty}
                onClearCart={handleClearCart}
                user={user}
                onLogin={handleLogin}
                darkMode={darkMode}
                onShopRedirect={() => handleNavigate("items")}
                onCheckoutComplete={() => {
                  // Checkout is complete, clear the cart and navigate to tracking
                  handleClearCart();
                  handleNavigate("tracking");
                }}
              />
            </div>
          )}

          {/* Shipping Tracker Screen */}
          {activeScreen === "tracking" && (
            <div className="space-y-6 text-left">
              <ShippingTracker darkMode={darkMode} />
            </div>
          )}

          {/* Historic Heritage legacy story */}
          {activeScreen === "history" && (
            <div className="space-y-6 text-left">
              <Heritage darkMode={darkMode} onNavigate={handleNavigate} />
            </div>
          )}

        </div>

      </main>

      {/* Mobile background drawer backdrop */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-45 bg-black/50 backdrop-blur-xs md:hidden"
        ></div>
      )}

    </div>
  );
}
