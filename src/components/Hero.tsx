import React from "react";
import { Star, ShieldAlert, Award, Compass, Sparkles } from "lucide-react";

interface HeroProps {
  onShopNow: () => void;
  onFreezerCalc: () => void;
  darkMode?: boolean;
}

export default function Hero({ onShopNow, onFreezerCalc, darkMode = false }: HeroProps) {
  return (
    <section 
      id="hero" 
      className={`relative min-h-[85vh] flex items-center justify-center overflow-hidden py-16 sm:py-24 border-b transition-colors duration-300 ${
        darkMode 
          ? "bg-[#0A0A0A] text-[#F5F5F0] border-white/10" 
          : "bg-[#F8F7F4] text-[#1A1A1A] border-[#1A1A1A]/10"
      }`}
    >
      {/* Absolute Background Image with Premium Warm/Light/Dark Gradient Overlay */}
      <div className={`absolute inset-0 z-0 transition-opacity duration-300 ${darkMode ? "opacity-10" : "opacity-15"}`}>
        <img 
          src="/src/assets/images/grassfed_pasture_1783822102077.jpg" 
          alt="Grassfed Cattle Pasture"
          className={`w-full h-full object-cover object-center filter ${darkMode ? "brightness-50 grayscale" : "sepia-[0.3]"}`}
          referrerPolicy="no-referrer"
        />
        <div className={`absolute inset-0 bg-gradient-to-t ${
          darkMode ? "from-[#0A0A0A] via-[#0A0A0A]/80" : "from-[#F8F7F4] via-[#F8F7F4]/80"
        } to-transparent`}></div>
        <div className={`absolute inset-0 bg-gradient-to-r ${
          darkMode ? "from-[#0A0A0A] via-transparent to-[#0A0A0A]" : "from-[#F8F7F4] via-transparent to-[#F8F7F4]"
        }`}></div>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        
        {/* Top Badge */}
        <div className={`inline-flex items-center gap-2 px-4 py-2 border mb-8 rounded-none transition-colors ${
          darkMode 
            ? "bg-white/5 border-white/10" 
            : "bg-[#1A1A1A]/5 border-[#1A1A1A]/10"
        }`}>
          <Sparkles className={`w-3.5 h-3.5 animate-pulse ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
          <span className={`font-mono text-[10px] uppercase tracking-[0.2em] font-bold ${
            darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
          }`}>
            100% Traceable Pasture to Plate
          </span>
        </div>

        {/* Breathtaking Heading */}
        <h1 className="font-serif text-5xl sm:text-7xl lg:text-8xl font-normal leading-[0.95] tracking-tighter mb-6 select-none">
          Sustainably Raised <br />
          <span className={`italic font-normal transition-colors ${
            darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
          }`}>
            Premium Grass-Fed Beef
          </span>
        </h1>

        {/* Elegant Rustic Paragraph */}
        <p className={`max-w-3xl text-xs sm:text-sm md:text-base font-light tracking-wide leading-relaxed mb-12 transition-colors ${
          darkMode ? "text-[#F5F5F0]/70" : "text-[#1A1A1A]/70"
        }`}>
          Welcome to <span className="font-serif italic">Grassfedbeef supply</span>. 
          Our cattle are pastured on lush, green fields in Sulphur Rock, Arkansas, ensuring they are grass-fed and hormone-free. We produce premium bulk beef shares—1/8, 1/4, 1/2, or Whole cow options—delivered fresh, providing your family with the highest nutritional beef available today.
        </p>

        {/* Call to Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16 w-full max-w-md">
          <button
            onClick={onShopNow}
            className={`w-full sm:w-auto font-serif font-bold uppercase tracking-widest px-8 py-4 rounded-none text-xs transition-all duration-300 shadow-sm cursor-pointer ${
              darkMode
                ? "bg-[#D4A373] text-black hover:bg-white"
                : "bg-[#1A1A1A] text-white hover:bg-[#8B4513]"
            }`}
          >
            Browse Bulk Shares
          </button>
          <button
            onClick={onFreezerCalc}
            className={`w-full sm:w-auto bg-transparent border font-serif font-bold uppercase tracking-widest px-8 py-4 rounded-none text-xs transition-all duration-300 cursor-pointer ${
              darkMode
                ? "text-[#D4A373] border-[#D4A373]/30 hover:border-[#D4A373] hover:bg-white/5"
                : "text-[#8B4513] border-[#8B4513]/30 hover:border-[#8B4513] hover:bg-[#1A1A1A]/5"
            }`}
          >
            Freezer Space Calculator
          </button>
        </div>

        {/* Three Columns Key Features */}
        <div className={`grid grid-cols-1 sm:grid-cols-3 gap-8 w-full max-w-4xl border-t pt-12 text-left transition-colors ${
          darkMode ? "border-white/10" : "border-[#1A1A1A]/10"
        }`}>
          <div className="flex gap-4 items-start">
            <div className={`p-3 border shrink-0 transition-colors ${
              darkMode ? "bg-white/5 border-white/10 text-[#D4A373]" : "bg-[#1A1A1A]/5 border-[#1A1A1A]/10 text-[#8B4513]"
            }`}>
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-sm font-bold mb-1">5th Gen Heritage</h3>
              <p className={`text-xs leading-relaxed font-light ${darkMode ? "text-white/60" : "text-[#1A1A1A]/60"}`}>
                Established family ranch committed to sustainable, hormone-free livestock.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className={`p-3 border shrink-0 transition-colors ${
              darkMode ? "bg-white/5 border-white/10 text-[#D4A373]" : "bg-[#1A1A1A]/5 border-[#1A1A1A]/10 text-[#8B4513]"
            }`}>
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-sm font-bold mb-1">Hormone-Free & Grass Fed</h3>
              <p className={`text-xs leading-relaxed font-light ${darkMode ? "text-white/60" : "text-[#1A1A1A]/60"}`}>
                Cattle raised on rich local pastures, providing flavorful, nutrient-dense beef.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className={`p-3 border shrink-0 transition-colors ${
              darkMode ? "bg-white/5 border-white/10 text-[#D4A373]" : "bg-[#1A1A1A]/5 border-[#1A1A1A]/10 text-[#8B4513]"
            }`}>
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif text-sm font-bold mb-1">Supporting Independence</h3>
              <p className={`text-xs leading-relaxed font-light ${darkMode ? "text-white/60" : "text-[#1A1A1A]/60"}`}>
                We stand firm against industrial corporate farms, protecting local agriculture.
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
