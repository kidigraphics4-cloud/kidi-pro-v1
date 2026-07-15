import React from "react";
import BrandLogo from "./BrandLogo";
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from "lucide-react";

interface FooterProps {
  darkMode: boolean;
  onNavigate: (screen: string) => void;
}

export default function Footer({ darkMode, onNavigate }: FooterProps) {
  return (
    <footer className={`mt-20 py-12 px-6 md:px-12 border-t ${
      darkMode 
        ? "bg-[#0A0A0A] border-white/10 text-white/70" 
        : "bg-[#F8F7F4] border-[#1c1c1a]/10 text-[#1c1c1a]/70"
    }`}>
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
        
        {/* Brand & Mission */}
        <div className="col-span-1 md:col-span-1 space-y-4">
          <BrandLogo darkMode={darkMode} variant="header" className="w-40" />
          <p className="text-sm font-sans mt-4 leading-relaxed">
            Five generations of heritage ranching in Sulphur Rock, Arkansas. We believe in ethical practices, premium quality, and a direct connection from our pastures to your table.
          </p>
          <div className="flex items-center gap-4 pt-2">
            <button className={`p-2 rounded-full border transition-colors ${
              darkMode ? "border-white/20 hover:bg-white/10 text-white" : "border-black/20 hover:bg-black/5 text-black"
            }`}>
              <Instagram className="w-4 h-4" />
            </button>
            <button className={`p-2 rounded-full border transition-colors ${
              darkMode ? "border-white/20 hover:bg-white/10 text-white" : "border-black/20 hover:bg-black/5 text-black"
            }`}>
              <Facebook className="w-4 h-4" />
            </button>
            <button className={`p-2 rounded-full border transition-colors ${
              darkMode ? "border-white/20 hover:bg-white/10 text-white" : "border-black/20 hover:bg-black/5 text-black"
            }`}>
              <Twitter className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-4">
          <h4 className={`font-mono text-xs font-bold uppercase tracking-widest ${darkMode ? "text-white" : "text-black"}`}>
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
          <h4 className={`font-mono text-xs font-bold uppercase tracking-widest ${darkMode ? "text-white" : "text-black"}`}>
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
          <h4 className={`font-mono text-xs font-bold uppercase tracking-widest ${darkMode ? "text-white" : "text-black"}`}>
            Contact
          </h4>
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="w-4 h-4 shrink-0 mt-0.5 opacity-70" />
              <span>1888 Heritage Way<br/>Sulphur Rock, AR 72579</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="w-4 h-4 shrink-0 opacity-70" />
              <span>(555) 867-5309</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-4 h-4 shrink-0 opacity-70" />
              <span>hello@ranchheritage.com</span>
            </li>
          </ul>
        </div>

      </div>

      <div className={`max-w-6xl mx-auto mt-12 pt-6 border-t flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-mono uppercase tracking-widest opacity-60 ${
        darkMode ? "border-white/10" : "border-black/10"
      }`}>
        <p>&copy; {new Date().getFullYear()} Ranch Heritage. All rights reserved.</p>
        <p>Premium Quality, Ethically Raised</p>
      </div>
    </footer>
  );
}
