import React from "react";
import { ChefHat, ShoppingCart, LogIn, LogOut, User as UserIcon, Sun, Moon } from "lucide-react";
import { User } from "../types";

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
  onOpenCart: () => void;
  cartCount: number;
  user: User | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  activeSection: string;
  darkMode?: boolean;
  onToggleDarkMode?: () => void;
}

export default function Header({
  onNavigate,
  onOpenCart,
  cartCount,
  user,
  onLogout,
  onOpenAuth,
  activeSection,
  darkMode = false,
  onToggleDarkMode
}: HeaderProps) {
  const navItems = [
    { id: "shop", label: "Beef Packages" },
    { id: "freezer", label: "Freezer Calculator" },
    { id: "cuts-map", label: "Cuts Education" },
    { id: "representative", label: "Humane Treatment" },
    { id: "company", label: "Our Company" }
  ];

  return (
    <header className={`sticky top-0 z-50 backdrop-blur-md border-b transition-colors duration-300 shadow-sm ${
      darkMode 
        ? "bg-[#0A0A0A]/95 border-white/10 text-[#F5F5F0]" 
        : "bg-[#F8F7F4]/95 border-[#1A1A1A]/10 text-[#1A1A1A]"
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo Brand */}
          <div 
            onClick={() => onNavigate("hero")} 
            className="flex flex-col cursor-pointer group text-left"
          >
            <span className={`font-serif text-2xl sm:text-3xl italic tracking-tight font-semibold transition-colors duration-300 ${
              darkMode ? "text-white group-hover:text-[#D4A373]" : "text-[#1A1A1A] group-hover:text-[#8B4513]"
            }`}>
              Grassfedbeefsupply
            </span>
            <span className={`font-mono text-[9px] uppercase tracking-[0.2em] mt-0.5 font-bold transition-colors ${
              darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
            }`}>
              5TH GENERATION RANCH · EST. 2020
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex space-x-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`px-4 py-2 font-sans text-[10px] uppercase tracking-[0.2em] font-semibold transition-all duration-300 cursor-pointer border-b-2 ${
                    isActive
                      ? darkMode
                        ? "text-[#D4A373] bg-white/5 border-[#D4A373]"
                        : "text-[#8B4513] bg-[#1A1A1A]/5 border-[#8B4513]"
                      : darkMode
                        ? "text-[#F5F5F0]/70 border-transparent hover:text-[#D4A373]"
                        : "text-[#1A1A1A]/70 border-transparent hover:text-[#8B4513]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Cart, Theme & Profile Controls */}
          <div className="flex items-center gap-3">
            
            {/* Black & White Light/Dark Mode Toggle */}
            {onToggleDarkMode && (
              <button
                onClick={onToggleDarkMode}
                className={`p-2.5 border transition-all duration-300 flex items-center justify-center cursor-pointer ${
                  darkMode
                    ? "bg-white/5 border-white/10 text-[#D4A373] hover:bg-white/10"
                    : "bg-[#1A1A1A]/5 border-[#1A1A1A]/10 text-[#8B4513] hover:bg-[#1A1A1A]/10"
                }`}
                title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {darkMode ? <Sun className="w-4 h-4 text-[#D4A373]" /> : <Moon className="w-4 h-4 text-[#8B4513]" />}
              </button>
            )}

            {/* Cart Icon Button */}
            <button
              onClick={onOpenCart}
              className={`relative p-2.5 border transition-all duration-300 flex items-center justify-center cursor-pointer ${
                darkMode
                  ? "bg-white/5 border-white/10 text-[#F5F5F0] hover:text-[#D4A373]"
                  : "bg-[#1A1A1A]/5 border-[#1A1A1A]/10 text-[#1A1A1A] hover:text-[#8B4513]"
              }`}
              title="View Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className={`absolute -top-1.5 -right-1.5 text-white text-[9px] font-mono font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-md animate-pulse ${
                  darkMode ? "bg-[#D4A373] text-black" : "bg-[#8B4513]"
                }`}>
                  {cartCount}
                </span>
              )}
            </button>

            {/* Profile Status */}
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden md:flex flex-col text-right">
                  <span className={`font-sans text-xs font-semibold ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>
                    {user.name}
                  </span>
                  <span className={`font-mono text-[8px] uppercase tracking-widest ${darkMode ? "text-white/40" : "text-[#1A1A1A]/40"}`}>
                    RANCH MEMBER
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  className={`p-2.5 border transition-all duration-300 cursor-pointer ${
                    darkMode
                      ? "bg-white/5 hover:bg-red-950/20 hover:border-red-500/30 border-white/10 text-white/60 hover:text-red-400"
                      : "bg-[#1A1A1A]/5 hover:bg-red-50 hover:border-red-200 border-[#1A1A1A]/10 text-[#1A1A1A]/60 hover:text-red-600"
                  }`}
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className={`flex items-center gap-2 bg-transparent border px-4 py-2 text-[10px] font-mono uppercase tracking-widest transition-all duration-300 cursor-pointer ${
                  darkMode
                    ? "hover:bg-white/5 border-white/20 text-[#F5F5F0]/80 hover:text-[#D4A373]"
                    : "hover:bg-[#1A1A1A]/5 border-[#1A1A1A]/20 text-[#1A1A1A]/80 hover:text-[#8B4513]"
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign In</span>
              </button>
            )}

          </div>
        </div>
      </div>
    </header>
  );
}
