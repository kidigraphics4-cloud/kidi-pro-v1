import React, { useState } from "react";
import { MapPin, Phone, Mail, Clock, ShieldCheck, Heart, Info } from "lucide-react";
import { RANCH_INFO } from "../data";
import CellarVisualizer from "./CellarVisualizer";

interface HeritageProps {
  darkMode?: boolean;
  onNavigate?: (screenId: string) => void;
}

export default function Heritage({ darkMode = false, onNavigate }: HeritageProps) {
  const [activeSubTab, setActiveSubTab] = useState<"story" | "anatomy">("story");
  return (
    <section id="company" className={`py-20 border-b transition-colors ${
      darkMode 
        ? "bg-[#0A0A0A] text-white border-white/10" 
        : "bg-[#F8F7F4] text-[#1A1A1A] border-[#1A1A1A]/10"
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Sub-Screen Tabs inside Ranch Heritage */}
        <div className="flex border-b mb-12 border-gray-500/10 justify-center">
          <button
            onClick={() => setActiveSubTab("story")}
            className={`px-6 py-3 font-serif text-base sm:text-lg tracking-wide border-b-2 transition-all duration-300 cursor-pointer ${
              activeSubTab === "story"
                ? darkMode
                  ? "text-[#D4A373] border-[#D4A373] font-semibold"
                  : "text-[#8B4513] border-[#8B4513] font-bold"
                : darkMode
                  ? "text-white/40 border-transparent hover:text-white/70"
                  : "text-[#1A1A1A]/40 border-transparent hover:text-[#1A1A1A]/70"
            }`}
          >
            Our Story & Heritage
          </button>
          <button
            onClick={() => setActiveSubTab("anatomy")}
            className={`px-6 py-3 font-serif text-base sm:text-lg tracking-wide border-b-2 transition-all duration-300 cursor-pointer ${
              activeSubTab === "anatomy"
                ? darkMode
                  ? "text-[#D4A373] border-[#D4A373] font-semibold"
                  : "text-[#8B4513] border-[#8B4513] font-bold"
                : darkMode
                  ? "text-white/40 border-transparent hover:text-white/70"
                  : "text-[#1A1A1A]/40 border-transparent hover:text-[#1A1A1A]/70"
            }`}
          >
            Interactive Anatomy Guide
          </button>
        </div>

        {activeSubTab === "anatomy" ? (
          <div className="animate-fade-in">
            <CellarVisualizer 
              onShopRedirect={() => onNavigate?.("items")}
              darkMode={darkMode}
            />
          </div>
        ) : (
          <div className="animate-fade-in">
            {/* Story Block Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-24">
          
          {/* Left Block: Narrative text (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-6 text-left">
            <span className={`font-mono text-[10px] uppercase tracking-[0.2em] font-bold transition-colors ${
              darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
            }`}>
              OUR COMPANY SECTION — A PLACE YOU CAN CALL HOME
            </span>
            <h2 className={`font-serif text-4xl sm:text-5xl font-normal italic tracking-tight transition-colors ${
              darkMode ? "text-white" : "text-[#1A1A1A]"
            }`}>
              Passion for Agriculture & Quality Meat
            </h2>
            <div className={`h-[1px] w-20 transition-colors ${darkMode ? "bg-white/20" : "bg-[#1A1A1A]/20"} mb-2`}></div>
            
            <p className={`font-sans text-xs sm:text-sm font-light leading-relaxed transition-colors ${
              darkMode ? "text-white/80" : "text-[#1A1A1A]/80"
            }`}>
              Established in 2021, <span className={`font-serif italic font-semibold ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>Grassfedbeefsupply</span> is proud to be a 5th generation ranch. We are committed to producing premium corn and grass-finished livestock, providing your family with some of the highest nutritional meat available today.
            </p>
            
            <p className={`font-sans text-xs sm:text-sm font-light leading-relaxed transition-colors ${
              darkMode ? "text-white/70" : "text-[#1A1A1A]/70"
            }`}>
              Our mission is rooted in sustainability, community, and the highest quality standards. We cherish our strong connections with local farmers and are passionate about maintaining these relationships. From start to finish, our livestock is raised with the utmost care and attention to detail to ensure the best quality meats for our customers.
            </p>

            <p className={`font-sans text-xs sm:text-sm font-light leading-relaxed italic font-medium transition-colors ${
              darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
            }`}>
              We stand firm against the growing threat of corporate farms and are committed to supporting independent farming operations nationwide. Our cattle are pasture-raised, hormone-free, resulting in meat that is not only flavorful but also packed with nutrients.
            </p>

            <p className={`font-sans text-xs sm:text-sm font-light leading-relaxed transition-colors ${
              darkMode ? "text-white/70" : "text-[#1A1A1A]/70"
            }`}>
              We are also proud partners of <a href="https://FromTheFarm.org" target="_blank" rel="noopener noreferrer" className={`underline font-semibold transition-colors ${darkMode ? "text-[#D4A373] hover:text-white" : "text-[#8B4513] hover:text-[#6F350A]"}`}>FromTheFarm.org</a>, a website dedicated to helping consumers connect with local farmers and ranchers across the United States.
            </p>

            {/* Micro Pillars */}
            <div className={`grid grid-cols-1 sm:grid-cols-3 gap-6 border-t pt-8 mt-4 font-sans text-xs sm:text-sm font-light leading-relaxed transition-colors ${
              darkMode ? "border-white/10" : "border-[#1A1A1A]/10"
            }`}>
              <div className="flex flex-col gap-1.5">
                <ShieldCheck className={`w-5 h-5 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
                <span className={`font-serif text-sm font-semibold ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>Ethical Standards</span>
                <span className={`text-xs font-light ${darkMode ? "text-white/50" : "text-[#1A1A1A]/50"}`}>Grass-fed and hormone-free pasture raised.</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <Clock className={`w-5 h-5 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
                <span className={`font-serif text-sm font-semibold ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>Slow Dry-Aged</span>
                <span className={`text-xs font-light ${darkMode ? "text-white/50" : "text-[#1A1A1A]/50"}`}>Aged for up to 21 days for premium texture.</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <Heart className={`w-5 h-5 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
                <span className={`font-serif text-sm font-semibold ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>Family Pride</span>
                <span className={`text-xs font-light ${darkMode ? "text-white/50" : "text-[#1A1A1A]/50"}`}>Supporting local agricultural communities.</span>
              </div>
            </div>
          </div>

          {/* Right Block: Showcase Image of Ranch / Cattle (5 cols) */}
          <div className={`lg:col-span-5 relative group overflow-hidden border rounded-none aspect-[4/3] lg:aspect-[4/5] shadow-xs transition-colors ${
            darkMode ? "border-white/10 bg-[#141414]" : "border-[#1A1A1A]/10 bg-white"
          }`}>
            <img 
              src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80" 
              alt="Grassfedbeefsupply Ranch House" 
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 opacity-90"
              referrerPolicy="no-referrer"
            />
            <div className={`absolute inset-0 bg-gradient-to-t via-transparent to-transparent ${
              darkMode ? "from-black/40" : "from-[#F8F7F4]/40"
            }`}></div>
            
            {/* Visual floating badge */}
            <div className={`absolute bottom-6 left-6 right-6 border p-5 rounded-none backdrop-blur-xs transition-colors ${
              darkMode ? "bg-black/95 border-white/10" : "bg-[#1A1A1A]/95 border-[#8B4513]/20"
            }`}>
              <span className={`font-serif text-lg font-normal block mb-1 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`}>Hendrick & Family</span>
              <span className="font-mono text-[9px] text-white/50 uppercase tracking-widest block font-bold">5th Generation Ranchers</span>
            </div>
          </div>

        </div>

        {/* Contact and Operational Hours Panel */}
        <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 border-t pt-16 transition-colors ${
          darkMode ? "border-white/10" : "border-[#1A1A1A]/10"
        }`}>
          
          {/* Column 1: Contact Details */}
          <div className="flex flex-col gap-6 text-left">
            <h3 className={`font-serif text-lg font-bold italic ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>Ranch Coordinates</h3>
            <div className={`flex flex-col gap-4 font-sans text-xs font-light ${darkMode ? "text-white/70" : "text-[#1A1A1A]/70"}`}>
              <div className="flex gap-3.5 items-start">
                <MapPin className={`w-5 h-5 shrink-0 mt-0.5 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
                <div>
                  <span className={`font-semibold block ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>Location Address:</span>
                  <span>{RANCH_INFO.address}</span>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <Phone className={`w-5 h-5 shrink-0 mt-0.5 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
                <div>
                  <span className={`font-semibold block ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>Direct Ranch Phone:</span>
                  <span>{RANCH_INFO.phone}</span>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <Mail className={`w-5 h-5 shrink-0 mt-0.5 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
                <div>
                  <span className={`font-semibold block ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>Official Support Email:</span>
                  <a 
                    href={`mailto:${RANCH_INFO.email}`} 
                    className={`underline break-all ${darkMode ? "text-[#D4A373] hover:text-white" : "text-[#8B4513] hover:text-[#6F350A]"}`}
                  >
                    {RANCH_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <Info className={`w-5 h-5 shrink-0 mt-0.5 ${darkMode ? "text-[#D4D373]" : "text-[#8B4513]"}`} />
                <div>
                  <span className={`font-semibold block ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>Facebook</span>
                  <a 
                    href={RANCH_INFO.facebook} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className={`underline block mt-1 text-xs ${darkMode ? "text-[#D4A373] hover:text-white" : "text-[#8B4513] hover:text-[#6F350A]"}`}
                  >
                    Visit our official Facebook page
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Column 2: Business & Settlement Information */}
          <div className="flex flex-col gap-6 text-left">
            <h3 className={`font-serif text-lg font-bold italic ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>Business Hours & Settlement</h3>
            <div className={`grid grid-cols-1 gap-4 font-mono text-xs border p-6 rounded-none font-light shadow-xs transition-colors ${
              darkMode 
                ? "bg-[#141414] border-white/10 text-white/70" 
                : "bg-white border-[#1A1A1A]/10 text-[#1A1A1A]/70"
            }`}>
              <div>
                <span className={`block font-sans font-semibold text-sm ${darkMode ? "text-white" : "text-[#1A1A1A]"}`}>Operating Business Hours:</span>
                <p className="mt-1 text-xs">
                  <span className={`font-bold ${darkMode ? "text-white/90" : "text-[#1A1A1A]"}`}>Mon-Fri:</span> <span className={`font-bold ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`}>{RANCH_INFO.businessHours.weekdays}</span>
                </p>
                <p className="mt-0.5 text-xs">
                  <span className={`font-bold ${darkMode ? "text-white/90" : "text-[#1A1A1A]"}`}>Saturday:</span> <span className={`font-bold ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`}>{RANCH_INFO.businessHours.saturday}</span>
                </p>
                <p className="mt-0.5 text-xs">
                  <span className={`font-bold ${darkMode ? "text-white/90" : "text-[#1A1A1A]"}`}>Sunday:</span> <span className="text-red-500 font-bold">{RANCH_INFO.businessHours.sunday}</span>
                </p>
              </div>
            </div>
          </div>

        </div>
          </div>
        )}

        {/* Global Footer */}
        <div className={`border-t mt-20 pt-8 text-center flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] font-mono uppercase tracking-widest transition-colors ${
          darkMode ? "border-white/10 text-white/40" : "border-[#1A1A1A]/10 text-[#1A1A1A]/40"
        }`}>
          <span>
            © 2026 GRASSFEDBEEFSUPPLY RANCH. ALL RIGHTS RESERVED.
          </span>
          <div className="flex gap-6">
            <button 
              onClick={() => onNavigate?.("items")} 
              className={`transition-colors cursor-pointer text-[10px] font-mono uppercase tracking-widest ${darkMode ? "hover:text-[#D4A373]" : "hover:text-[#8B4513]"}`}
            >
              BEEF PACKAGES
            </button>
            <button 
              onClick={() => onNavigate?.("calculator")} 
              className={`transition-colors cursor-pointer text-[10px] font-mono uppercase tracking-widest ${darkMode ? "hover:text-[#D4A373]" : "hover:text-[#8B4513]"}`}
            >
              SPACE PLANNER
            </button>
            <button 
              onClick={() => {
                setActiveSubTab("anatomy");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }} 
              className={`transition-colors cursor-pointer text-[10px] font-mono uppercase tracking-widest ${darkMode ? "hover:text-[#D4A373]" : "hover:text-[#8B4513]"}`}
            >
              ANATOMY GUIDE
            </button>
            <button 
              onClick={() => onNavigate?.("education")} 
              className={`transition-colors cursor-pointer text-[10px] font-mono uppercase tracking-widest ${darkMode ? "hover:text-[#D4A373]" : "hover:text-[#8B4513]"}`}
            >
              RANCH HOTLINE
            </button>
          </div>
        </div>

      </div>
    </section>
  );
}
