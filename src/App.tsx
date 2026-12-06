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
  ShoppingCart,
  X,
  Sun,
  Moon,
  ArrowLeft,
  Snowflake,
  Calculator,
  MessageSquare,
  Check,
} from "lucide-react";

export default function App() {
  const [activeScreen, setActiveScreen] = useState<string>("items");
  const [activeNavKey, setActiveNavKey] = useState<string>("home");
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);
  const [showSeasonalBanner, setShowSeasonalBanner] = useState<boolean>(true);

  // Dark / Light theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("ranch_dark_mode");
    return saved ? JSON.parse(saved) : false;
  });

  // E-commerce Cart
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("ranch_cart");
    return saved ? JSON.parse(saved) : [];
  });

  // User Authentication
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("ranch_logged_user");
    return saved ? JSON.parse(saved) : null;
  });

  // Toast Feedback
  const [toast, setToast] = useState<{ message: string; show: boolean } | null>(null);

  const showToast = (message: string) => {
    setToast({ message, show: true });
    setTimeout(() => {
      setToast((prev) => (prev ? { ...prev, show: false } : null));
    }, 3000);
  };

  useEffect(() => {
    localStorage.setItem("ranch_dark_mode", JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("ranch_cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // History navigation handling
  useEffect(() => {
    if (!window.history.state || !window.history.state.screenId) {
      window.history.replaceState({ screenId: "exit_confirm" }, "", "");
      window.history.pushState({ screenId: "items" }, "", "#items");
    }

    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.screenId) {
        if (event.state.screenId === "exit_confirm") {
          setShowExitConfirm(true);
          window.history.pushState({ screenId: "items" }, "", "#items");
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

  const handleNavigate = (screenId: string, navOverride?: string) => {
    setActiveScreen(screenId);
    if (navOverride) {
      setActiveNavKey(navOverride);
    } else if (screenId === "items") {
      setActiveNavKey("home");
    } else {
      setActiveNavKey(screenId);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (window.history.state?.screenId !== screenId) {
      window.history.pushState({ screenId }, "", `#${screenId}`);
    }
  };

  const handleGoToShares = () => {
    setActiveNavKey("shares");
    if (activeScreen !== "items") {
      setActiveScreen("items");
      if (window.history.state?.screenId !== "items") {
        window.history.pushState({ screenId: "items" }, "", "#items");
      }
      setTimeout(() => {
        const el = document.getElementById("shop");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      const el = document.getElementById("shop");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const renderBackButton = () => {
    if (activeScreen === "items") return null;
    return (
      <button
        type="button"
        onClick={() => {
          if (window.history.state) {
            window.history.back();
          } else {
            handleNavigate("items");
          }
        }}
        className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] mb-6 text-xs font-semibold rounded-full border transition-colors cursor-pointer ${
          darkMode
            ? "border-[#EDEBDD]/15 text-[#EDEBDD] hover:bg-[#EDEBDD]/10"
            : "border-[#1B1717]/15 bg-[#FAF9F2] text-[#1B1717] hover:bg-white"
        }`}
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Store</span>
      </button>
    );
  };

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

    const pkg = BEEF_PACKAGES.find((p) => p.id === packageId);
    if (pkg) {
      showToast(`Added ${pkg.name.split(" (")[0]} to your cart`);
    } else {
      showToast("Added cut to your cart");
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

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem("ranch_logged_user", JSON.stringify(userData));
    if (userData.sessionId) {
      localStorage.setItem("ranch_session_id", userData.sessionId);
    }
    handleNavigate("checkout");
  };

  const handleLogout = () => {
    const sessionId = localStorage.getItem("ranch_session_id");
    if (sessionId) {
      fetch("/api/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      }).catch((err) => console.error("Could not close the login session:", err));
      localStorage.removeItem("ranch_session_id");
    }
    setUser(null);
    localStorage.removeItem("ranch_logged_user");
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Unified 5-link top navigation across Desktop, Tablet, and Mobile
  const navLinks: {
    key: string;
    label: string;
    compactLabel: string;
    onClick: () => void;
  }[] = [
    {
      key: "home",
      label: "Home",
      compactLabel: "Home",
      onClick: () => handleNavigate("items", "home"),
    },
    {
      key: "shares",
      label: "Beef Shares",
      compactLabel: "Beef Shares",
      onClick: handleGoToShares,
    },
    {
      key: "calculator",
      label: "Freezer Space Planner",
      compactLabel: "Freezer Planner",
      onClick: () => handleNavigate("calculator", "calculator"),
    },
    {
      key: "education",
      label: "Butcher Advice",
      compactLabel: "Butcher Advice",
      onClick: () => handleNavigate("education", "education"),
    },
    {
      key: "tracking",
      label: "Order Tracking",
      compactLabel: "Order Tracking",
      onClick: () => handleNavigate("tracking", "tracking"),
    },
  ];

  return (
    <div
      className={`min-h-screen transition-colors duration-300 font-sans antialiased flex flex-col ${
        darkMode
          ? "bg-[#1B1717] text-[#EDEBDD] selection:bg-[#810100] selection:text-[#EDEBDD]"
          : "bg-[#EDEBDD] text-[#1B1717] selection:bg-[#810100] selection:text-[#EDEBDD]"
      }`}
    >
      {/* Slim Dismissible Maroon Christmas Announcement Bar (scrolls naturally, <= 36px) */}
      {showSeasonalBanner && (
        <div className="bg-[#630000] text-[#EDEBDD] border-b border-[#EDEBDD]/15">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0 truncate">
              <Snowflake className="w-3.5 h-3.5 text-[#EDEBDD] shrink-0" aria-hidden="true" />
              <p className="truncate font-medium">
                <span className="hidden sm:inline">
                  Merry Christmas · The Grassfedbeef Holiday Specials are live — save up to $680 plus free winter insulated shipping
                </span>
                <span className="sm:hidden">
                  Christmas Specials · Save up to $680
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSeasonalBanner(false)}
              aria-label="Dismiss holiday banner"
              className="p-1.5 -mr-1.5 text-[#EDEBDD]/75 hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Unified Sticky Top Navigation Bar (Desktop, Tablet & Compact Mobile Strip — Zero Bottom Dock) */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
          darkMode
            ? "bg-[#1B1717]/95 border-[#EDEBDD]/10"
            : "bg-[#EDEBDD]/96 border-[#1B1717]/10"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-[68px] lg:h-[72px] flex items-center justify-between gap-3 md:gap-4 lg:gap-8">
          {/* Zone 1: Untouched Original Brand Logo */}
          <button
            type="button"
            onClick={() => handleNavigate("items", "home")}
            aria-label="Grassfed Beef Supplies Home"
            className="shrink-0 flex items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#810100] rounded-md"
          >
            <BrandLogo darkMode={darkMode} variant="header" />
          </button>

          {/* Zone 2: Inline Navigation Links for Desktop & Tablet (No Hamburger Icon!) */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-3.5 lg:gap-6 xl:gap-7 min-w-0"
          >
            {navLinks.map((item) => {
              const isActive = activeNavKey === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative py-2 text-xs lg:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? darkMode
                        ? "text-[#EDEBDD] font-semibold"
                        : "text-[#810100] font-semibold"
                      : darkMode
                        ? "text-[#EDEBDD]/72 hover:text-[#EDEBDD]"
                        : "text-[#1B1717]/75 hover:text-[#1B1717]"
                  }`}
                >
                  <span className="lg:hidden">{item.compactLabel}</span>
                  <span className="hidden lg:inline">{item.label}</span>
                  {isActive && (
                    <span className="absolute left-0 right-0 -bottom-[1px] h-0.5 rounded-full bg-[#810100]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle & Order Cart Button */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl border flex items-center justify-center transition-colors cursor-pointer ${
                darkMode
                  ? "border-[#EDEBDD]/15 bg-[#241F1F] text-[#EDEBDD] hover:bg-[#EDEBDD]/10"
                  : "border-[#1B1717]/12 bg-[#FAF9F2] text-[#1B1717] hover:bg-white"
              }`}
            >
              {darkMode ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNavigate("checkout", "checkout")}
              aria-label={`Order portal cart with ${totalCartCount} items`}
              className={`inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 lg:px-5 h-9 sm:h-10 rounded-2xl text-xs lg:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeScreen === "checkout"
                  ? "bg-[#630000] text-[#EDEBDD]"
                  : darkMode
                    ? "bg-[#810100] hover:bg-[#630000] text-[#EDEBDD]"
                    : "bg-[#1B1717] hover:bg-[#810100] text-[#EDEBDD]"
              }`}
            >
              <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Order Cart</span>
              <span className="font-mono tabular-nums text-xs px-1.5 py-0.5 rounded-full bg-[#EDEBDD]/18 text-[#EDEBDD]">
                {totalCartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Top Navigation Strip (< 768px — Immediately visible, zero bottom obstruction) */}
        <nav
          aria-label="Mobile navigation"
          className={`md:hidden border-t overflow-x-auto no-scrollbar ${
            darkMode ? "border-[#EDEBDD]/10 bg-[#1B1717]/95" : "border-[#1B1717]/8 bg-[#E8E5D5]/95"
          }`}
        >
          <div className="flex items-center gap-1.5 px-3 h-10 w-max min-w-full">
            {navLinks.map((item) => {
              const isActive = activeNavKey === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.onClick}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#810100] text-[#EDEBDD] shadow-xs"
                      : darkMode
                        ? "text-[#EDEBDD]/78 hover:text-[#EDEBDD] hover:bg-[#241F1F]"
                        : "text-[#1B1717]/80 hover:text-[#810100] hover:bg-[#FAF9F2]"
                  }`}
                >
                  {item.compactLabel}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">
        <div className="w-full animate-fade-in">
          {/* Storefront Home */}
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

              <RestaurantMenu
                onAddToCart={handleAddToCart}
                onUpdateCartQty={handleUpdateCartQty}
                cartItems={cartItems}
                darkMode={darkMode}
                onOpenPlanner={() => handleNavigate("calculator")}
              />

              {/* Seasonal Ranch Note & Planning Strip (Section 3 of 3 above Footer) */}
              <section
                className={`py-16 sm:py-20 border-t transition-colors ${
                  darkMode
                    ? "bg-[#221D1D] border-[#EDEBDD]/10"
                    : "bg-[#E4E1D1] border-[#1B1717]/10"
                }`}
              >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                    <div className="lg:col-span-7 space-y-4">
                      <div
                        className={`flex items-center gap-2 text-xs font-semibold tracking-wide ${
                          darkMode ? "text-[#EDEBDD]/85" : "text-[#810100]"
                        }`}
                      >
                        <Snowflake className="w-4 h-4" aria-hidden="true" />
                        <span>A Christmas Note from Our Family Ranch</span>
                      </div>
                      <h2
                        className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight"
                        style={{ textWrap: "balance" }}
                      >
                        Holiday Tables Deserve Honest, Pasture-Raised Beef
                      </h2>
                      <p
                        className={`text-sm sm:text-base leading-relaxed max-w-2xl ${
                          darkMode ? "text-[#EDEBDD]/75" : "text-[#1B1717]/75"
                        }`}
                      >
                        From Christmas prime ribeye roasts to cozy winter pot roasts and family briskets, every share is raised right here in Sulphur Rock, Arkansas and dry-aged by our master butchers. Not sure whether a 1/4, 1/2, or our new 3/4 Beef Package fits your freezer? Plan your storage or ask Hendrick before you order.
                      </p>
                    </div>

                    <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3.5">
                      <button
                        type="button"
                        onClick={() => handleNavigate("calculator")}
                        className={`flex items-center justify-between gap-4 p-5 rounded-3xl border text-left transition-all cursor-pointer ${
                          darkMode
                            ? "bg-[#1B1717] border-[#EDEBDD]/12 hover:border-[#810100]"
                            : "bg-[#FAF9F2] border-[#1B1717]/10 hover:border-[#810100]/45"
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          <Calculator
                            className={`w-5 h-5 shrink-0 mt-0.5 ${
                              darkMode ? "text-[#EDEBDD]" : "text-[#810100]"
                            }`}
                            aria-hidden="true"
                          />
                          <div>
                            <div className="text-sm font-semibold">Freezer Space Planner</div>
                            <div
                              className={`text-xs mt-0.5 ${
                                darkMode ? "text-[#EDEBDD]/65" : "text-[#1B1717]/65"
                              }`}
                            >
                              Check cubic feet for 1/8, 1/4, 1/2, 3/4, or Whole shares
                            </div>
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleNavigate("education")}
                        className={`flex items-center justify-between gap-4 p-5 rounded-3xl border text-left transition-all cursor-pointer ${
                          darkMode
                            ? "bg-[#1B1717] border-[#EDEBDD]/12 hover:border-[#810100]"
                            : "bg-[#FAF9F2] border-[#1B1717]/10 hover:border-[#810100]/45"
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          <MessageSquare
                            className={`w-5 h-5 shrink-0 mt-0.5 ${
                              darkMode ? "text-[#EDEBDD]" : "text-[#630000]"
                            }`}
                            aria-hidden="true"
                          />
                          <div>
                            <div className="text-sm font-semibold">Ask Hendrick the Butcher</div>
                            <div
                              className={`text-xs mt-0.5 ${
                                darkMode ? "text-[#EDEBDD]/65" : "text-[#1B1717]/65"
                              }`}
                            >
                              Holiday roast cooking tips, custom cuts &amp; harvest advice
                            </div>
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* Freezer Space Calculator */}
          {activeScreen === "calculator" && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-left">
              {renderBackButton()}
              <CutEstimator
                onAddToCart={handleAddToCart}
                cartItems={cartItems}
                darkMode={darkMode}
              />
            </div>
          )}

          {/* Butcher Advice & Anatomy */}
          {activeScreen === "education" && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 text-left">
              {renderBackButton()}
              <CellarVisualizer
                onShopRedirect={() => handleNavigate("items")}
                darkMode={darkMode}
              />
              <ButcherHotline darkMode={darkMode} />
            </div>
          )}

          {/* Checkout / Order Portal */}
          {activeScreen === "checkout" && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-left">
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
                  handleClearCart();
                }}
              />
            </div>
          )}

          {/* Order Tracking */}
          {activeScreen === "tracking" && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-left">
              {renderBackButton()}
              <ShippingTracker darkMode={darkMode} />
            </div>
          )}

          {/* Staff Order Portal */}
          {activeScreen === "admin" && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-left">
              {renderBackButton()}
              <AdminOrders darkMode={darkMode} />
            </div>
          )}

          {/* Ranch Heritage */}
          {activeScreen === "history" && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-left">
              {renderBackButton()}
              <Heritage darkMode={darkMode} onNavigate={handleNavigate} />
            </div>
          )}

          {/* Support / Legal Pages */}
          {activeScreen === "faq" && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-left">
              {renderBackButton()}
              <FAQ darkMode={darkMode} />
            </div>
          )}
          {activeScreen === "shipping" && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-left">
              {renderBackButton()}
              <ShippingPolicy darkMode={darkMode} />
            </div>
          )}
          {activeScreen === "returns" && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-left">
              {renderBackButton()}
              <ReturnsRefunds darkMode={darkMode} />
            </div>
          )}
          {activeScreen === "privacy" && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-left">
              {renderBackButton()}
              <PrivacyPolicy darkMode={darkMode} />
            </div>
          )}
          {activeScreen === "terms" && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-left">
              {renderBackButton()}
              <TermsOfService darkMode={darkMode} />
            </div>
          )}
        </div>
      </main>

      <Footer darkMode={darkMode} onNavigate={handleNavigate} />

      {/* Exit Confirmation Modal */}
      {showExitConfirm && (
        <div
          className="fixed inset-0 z-[200] bg-[#1B1717]/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div
            className={`w-full max-w-sm rounded-[28px] border p-6 text-center shadow-2xl ${
              darkMode
                ? "bg-[#241F1F] border-[#EDEBDD]/15 text-[#EDEBDD]"
                : "bg-[#FAF9F2] border-[#1B1717]/12 text-[#1B1717]"
            }`}
          >
            <h3 className="text-2xl font-bold mb-2 font-display">Leave the Ranch?</h3>
            <p className={`mb-6 text-sm ${darkMode ? "text-[#EDEBDD]/70" : "text-[#1B1717]/70"}`}>
              Are you sure you want to leave Grassfedbeefsupply?
            </p>
            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className={`flex-1 py-2.5 min-h-[44px] rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                  darkMode
                    ? "bg-[#EDEBDD]/10 hover:bg-[#EDEBDD]/20 text-[#EDEBDD]"
                    : "bg-[#EDEBDD] hover:bg-[#E2DEC9] text-[#1B1717]"
                }`}
              >
                Stay
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowExitConfirm(false);
                  window.history.go(-2);
                }}
                className="flex-1 py-2.5 min-h-[44px] rounded-full text-sm font-semibold text-[#EDEBDD] bg-[#810100] hover:bg-[#630000] transition-colors cursor-pointer"
              >
                Exit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clean Cart Confirmation Toast */}
      {toast && toast.show && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-4 left-4 sm:left-auto z-[100] px-4 py-3 rounded-2xl border shadow-xl flex items-center justify-between sm:justify-start gap-3 animate-fade-in ${
            darkMode
              ? "bg-[#630000] border-[#EDEBDD]/20 text-[#EDEBDD]"
              : "bg-[#1B1717] border-[#1B1717] text-[#EDEBDD]"
          }`}
        >
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <Check className="w-4 h-4 text-[#EDEBDD] shrink-0" aria-hidden="true" />
            <span>{toast.message}</span>
          </div>
          <button
            type="button"
            onClick={() => handleNavigate("checkout")}
            className="text-xs font-semibold underline underline-offset-2 text-[#EDEBDD] hover:text-white cursor-pointer whitespace-nowrap ml-2"
          >
            View Cart
          </button>
        </div>
      )}
    </div>
  );
}
