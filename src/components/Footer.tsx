import React from "react";
import BrandLogo from "./BrandLogo";
import { Facebook, Mail, Phone, MapPin } from "lucide-react";

interface FooterProps {
  darkMode: boolean;
  onNavigate: (screen: string) => void;
}

export default function Footer({ darkMode, onNavigate }: FooterProps) {
  return (
    <footer className={`mt-20 py-12 px-6 md:px-12 border-t ${
      darkMode 
        ? "bg-[#141512] border-white/10 text-white/70" 
        : "bg-[#e2e4dd] border-[#6b705c]/20 text-[#2d3029]/80"
    }`}>
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        
        {/* Brand & Mission */}
        <div className="col-span-1 md:col-span-1 space-y-4">
          <BrandLogo darkMode={darkMode} variant="header" className="w-40" />
          <p className="text-sm font-sans mt-4 leading-relaxed">
            Five generations of heritage ranching in Sulphur Rock, Arkansas. We believe in ethical practices, premium quality, and a direct connection from our pastures to your table.
          </p>
          <div className="flex items-center gap-4 pt-2">
            <a href="#" className={`p-2 rounded-full border transition-colors flex items-center justify-center ${
              darkMode ? "border-white/20 hover:bg-white/10 text-white" : "border-[#6b705c]/20 hover:bg-[#6b705c]/10 text-[#2d3029]"
            }`}>
              <Facebook className="w-4 h-4" />
            </a>
            <a href="https://vt.tiktok.com/ZSXByfB6C/" target="_blank" rel="noopener noreferrer" className={`p-2 rounded-full border transition-colors flex items-center justify-center ${
              darkMode ? "border-white/20 hover:bg-white/10 text-white" : "border-[#6b705c]/20 hover:bg-[#6b705c]/10 text-[#2d3029]"
            }`}>
              <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" className="w-4 h-4">
                <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-5.201 1.743l-.002-.001.002.001a2.895 2.895 0 0 1 3.183-4.51v-3.5a6.329 6.329 0 0 0-5.394 10.692 6.33 6.33 0 0 0 10.857-4.424V8.687a8.182 8.182 0 0 0 4.773 1.526V6.79a4.831 4.831 0 0 1-1.003-.104z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-4">
          <h4 className={`font-mono text-xs font-bold uppercase tracking-widest ${darkMode ? "text-white" : "text-[#2d3029]"}`}>
            Explore
          </h4>
          <ul className="space-y-2 text-sm">
            <li><button onClick={() => onNavigate('items')} className="hover:underline transition-all">Premium Shares</button></li>
            <li><button onClick={() => onNavigate('calculator')} className="hover:underline transition-all">Freezer Space</button></li>
            <li><button onClick={() => onNavigate('education')} className="hover:underline transition-all">Butcher Advice</button></li>
            <li><button onClick={() => onNavigate('tracking')} className="hover:underline transition-all">Order Tracking</button></li>
            <li><button onClick={() => onNavigate('history')} className="hover:underline transition-all">Our Heritage</button></li>
          </ul>
        </div>

        {/* Support */}
        <div className="space-y-4">
          <h4 className={`font-mono text-xs font-bold uppercase tracking-widest ${darkMode ? "text-white" : "text-[#2d3029]"}`}>
            Support
          </h4>
          <ul className="space-y-2 text-sm">
            <li><button onClick={() => onNavigate('faq')} className="hover:underline transition-all">FAQ</button></li>
            <li><button onClick={() => onNavigate('shipping')} className="hover:underline transition-all">Shipping Policy</button></li>
            <li><button onClick={() => onNavigate('returns')} className="hover:underline transition-all">Returns & Refunds</button></li>
            <li><button onClick={() => onNavigate('privacy')} className="hover:underline transition-all">Privacy Policy</button></li>
            <li><button onClick={() => onNavigate('terms')} className="hover:underline transition-all">Terms of Service</button></li>
          </ul>
        </div>

        {/* Contact */}
        <div className="space-y-4">
          <h4 className={`font-mono text-xs font-bold uppercase tracking-widest ${darkMode ? "text-white" : "text-[#2d3029]"}`}>
            Contact
          </h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5 opacity-70" />
              <span>N Main St<br/>Sulphur Rock, AR 72579</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-4 h-4 shrink-0 opacity-70" />
              <span>+16178585413</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-4 h-4 shrink-0 opacity-70" />
              <span>grassfedbeefsupply@gmail.com</span>
            </li>
          </ul>
        </div>

      </div>

      <div className={`max-w-6xl mx-auto mt-12 pt-6 border-t flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono uppercase tracking-widest opacity-60 ${
        darkMode ? "border-white/10" : "border-[#6b705c]/20"
      }`}>
        <p>&copy; {new Date().getFullYear()} Ranch Heritage. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <p>Premium Quality, Ethically Raised</p>
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="hover:underline transition-all"
          >
            Staff Portal
          </button>
        </div>
      </div>
    </footer>
  );
}
