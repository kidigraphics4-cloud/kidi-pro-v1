import React from "react";
import { ShieldCheck, Heart, Sparkles, Award, Star, Compass, Flame, Phone } from "lucide-react";
import { RANCH_INFO } from "../data";

interface HumaneStewardshipProps {
  darkMode?: boolean;
}

export default function ButcherHotline({ darkMode = false }: HumaneStewardshipProps) {
  const pillars = [
    {
      title: "100% Free-Range Pasture Life",
      desc: "Our cattle are never confined in feedlots or crowded pens. They spend their entire lives roaming wide open grazing acres in Sulphur Rock, Arkansas, soaking in the sun and living as nature intended.",
      icon: Compass
    },
    {
      title: "Stress-Free & Humane Handling",
      desc: "We practice quiet, low-stress handling methods based on natural animal behavior. By eliminating shouting, prods, and fear, our cattle grow in peaceful comfort, protecting their well-being and natural biology.",
      icon: Heart
    },
    {
      title: "Stewardship & Absolute Respect",
      desc: "We operate on a philosophy of deep gratitude. Every animal is treated with dignity, gentle stewardship, and utmost respect from birth to harvest, ensuring an ethical pasture-to-plate lifecycle you can feel good about supporting.",
      icon: ShieldCheck
    },
    {
      title: "Hormone-Free & 100% Natural",
      desc: "We stand firmly against corporate chemical additives. Our cattle receive absolutely zero artificial growth hormones, routine steroids, or antibiotics, growing naturally on nutrient-rich prairie grasses.",
      icon: Award
    }
  ];

  return (
    <section 
      id="representative" 
      className={`py-20 border-b transition-colors duration-300 ${
        darkMode 
          ? "bg-[#0A0A0A] text-[#F5F5F0] border-white/10" 
          : "bg-[#F8F7F4] text-[#1A1A1A] border-[#1A1A1A]/10"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className={`font-mono text-[10px] uppercase tracking-[0.2em] mb-3 block font-bold transition-colors ${
            darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
          }`}>
            HUMANE LIVESTOCK STEWARDSHIP & TRUST
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-normal italic tracking-tight mb-4">
            How We Raise Our Cattle
          </h2>
          <div className={`h-[1px] w-24 mx-auto mb-6 transition-colors ${
            darkMode ? "bg-white/20" : "bg-[#1A1A1A]/20"
          }`}></div>
          <p className={`font-sans text-xs sm:text-sm font-light leading-relaxed transition-colors ${
            darkMode ? "text-[#F5F5F0]/70" : "text-[#1A1A1A]/70"
          }`}>
            We believe that producing exceptional beef starts with a deep commitment to animal welfare. Our independent ranch stands firm on rigorous ethical treatment standards—ensuring our herd lives a peaceful, healthy, and stress-free life.
          </p>
        </div>

        {/* Grand Visual Reassurance Block */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          
          {/* Left: Reassurance Text & Pillars (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 self-start bg-[#1A1A1A]/5 border border-[#1A1A1A]/10 font-mono text-[9px] uppercase tracking-widest font-bold text-[#8B4513] dark:text-[#D4A373] dark:bg-white/5 dark:border-white/10">
              <Sparkles className="w-3.5 h-3.5" />
              <span>THE HUMANE RANCHER'S GUARANTEE</span>
            </div>

            <h3 className="font-serif text-3xl font-normal italic tracking-tight">
              Ethical Farming Means Better Lives and Better Beef
            </h3>

            <p className={`font-sans text-xs sm:text-sm font-light leading-relaxed ${
              darkMode ? "text-[#F5F5F0]/80" : "text-[#1A1A1A]/80"
            }`}>
              Many industrial operations prioritize corporate volume at the cost of the animal's quality of life. At <span className="font-serif italic font-semibold">Grassfedbeefsupply</span>, we do the exact opposite. We raise cattle in harmony with the local Arkansas ecology, allowing them to graze naturally as a herd over expansive pasturelands.
            </p>

            <p className={`font-sans text-xs sm:text-sm font-light leading-relaxed ${
              darkMode ? "text-[#F5F5F0]/70" : "text-[#1A1A1A]/70"
            }`}>
              By ensuring a quiet, clean, and affectionate environment, we completely eliminate the stress hormones that corporate feedlot cattle endure. Not only is this the moral and correct way to raise livestock, but it also directly results in tender, beautifully textured beef with optimal healthy fat ratios and superior vitamin profile.
            </p>

            {/* Grid of 4 Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-4">
              {pillars.map((pillar, idx) => {
                const IconComp = pillar.icon;
                return (
                  <div 
                    key={idx} 
                    className={`border p-5 rounded-none transition-all duration-300 ${
                      darkMode 
                        ? "bg-[#141414] border-white/5 hover:border-[#D4A373]/30" 
                        : "bg-white border-[#1A1A1A]/5 hover:border-[#8B4513]/30"
                    }`}
                  >
                    <div className={`p-2.5 rounded-none self-start inline-block mb-3 ${
                      darkMode ? "bg-white/5 text-[#D4A373]" : "bg-[#1A1A1A]/5 text-[#8B4513]"
                    }`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <h4 className="font-serif text-sm font-bold mb-1.5">{pillar.title}</h4>
                    <p className={`text-xs font-light leading-relaxed ${
                      darkMode ? "text-[#F5F5F0]/60" : "text-[#1A1A1A]/60"
                    }`}>
                      {pillar.desc}
                    </p>
                  </div>
                );
              })}
            </div>

          </div>

          {/* Right: Immersive Image and Quote (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className={`border p-1 rounded-none shadow-md overflow-hidden relative group aspect-[4/5] ${
              darkMode ? "border-white/10 bg-[#141414]" : "border-[#1A1A1A]/10 bg-white"
            }`}>
              <img 
                src="/src/assets/images/angus_cattle_1783822126097.jpg" 
                alt="Pasture Raised Cattle Sulphur Rock"
                className="w-full h-full object-cover filter brightness-95 group-hover:scale-102 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
              
              <div className="absolute bottom-6 left-6 right-6 text-left">
                <span className="font-mono text-[8px] uppercase tracking-widest text-emerald-400 font-bold block mb-1">
                  ✓ VERIFIED PASTURE-RAISED COWS
                </span>
                <span className="font-serif text-lg text-white font-normal block leading-tight">
                  Healthy Herds Raised in Natural Balance
                </span>
              </div>
            </div>

            {/* Master Butcher's Quote Box */}
            <div className={`border p-6 rounded-none text-left relative overflow-hidden ${
              darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/10"
            }`}>
              <div className="absolute top-4 right-4 text-7xl font-serif text-gray-500/10 pointer-events-none">“</div>
              <p className={`text-xs font-serif italic leading-relaxed mb-4 ${
                darkMode ? "text-[#F5F5F0]/80" : "text-[#1A1A1A]/80"
              }`}>
                "Our family has been on this soil for five generations. We do not look at cattle as commercial units—we look at them as a gift under our stewardship. If you treat them wrongly, you lose your connection to the land. Raising them properly with love is our promise to you and the animal."
              </p>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-none flex items-center justify-center font-serif text-xs font-bold ${
                  darkMode ? "bg-[#D4A373] text-black" : "bg-[#8B4513] text-white"
                }`}>
                  H
                </div>
                <div>
                  <span className="font-serif text-xs font-bold block">Hendrick</span>
                  <span className="font-mono text-[8px] text-gray-500 block uppercase tracking-wider">5th Generation Master Rancher</span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Butcher Direct Hotline Card */}
        <div className={`mt-16 border p-8 rounded-none flex flex-col md:flex-row justify-between items-center gap-6 text-left relative overflow-hidden ${
          darkMode 
            ? "bg-[#141414] border-[#D4A373]/30 text-white" 
            : "bg-white border-[#8B4513]/30 text-[#1A1A1A]"
        }`}>
          {/* Subtle background glow */}
          <div className={`absolute top-0 right-0 w-32 h-32 rounded-full filter blur-3xl opacity-10 pointer-events-none ${
            darkMode ? "bg-[#D4A373]" : "bg-[#8B4513]"
          }`}></div>
          
          <div className="space-y-2 flex-1 max-w-xl">
            <span className={`font-mono text-[9px] uppercase tracking-[0.2em] font-bold block ${
              darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
            }`}>
              ☎ DIRECT RANCH HOTLINE
            </span>
            <h3 className="font-serif text-2xl font-normal italic tracking-tight">
              Have Questions? Call Hendrick & the Butchering Team
            </h3>
            <p className={`text-xs font-light leading-relaxed ${
              darkMode ? "text-white/70" : "text-[#1A1A1A]/70"
            }`}>
              Need help customizing your Whole Beef share cuts sheet? Unsure about freezer capacity? Our head rancher and butcher, Hendrick, is happy to walk you through our pasture processes. Call us directly to talk shop or finalize bulk orders.
            </p>
          </div>

          <div className="flex flex-col items-center sm:items-start md:items-end shrink-0 gap-2">
            <span className="font-mono text-[8px] uppercase tracking-widest text-gray-500 font-bold block">
              OFFICIAL DIRECT LINE:
            </span>
            <a 
              href={`tel:${RANCH_INFO.phone}`}
              className={`font-mono text-lg sm:text-xl font-bold tracking-tight px-5 py-2.5 border transition-all duration-300 flex items-center gap-2 ${
                darkMode
                  ? "bg-[#D4A373]/10 border-[#D4A373] text-[#D4A373] hover:bg-[#D4A373]/20"
                  : "bg-[#8B4513]/10 border-[#8B4513] text-[#8B4513] hover:bg-[#8B4513]/20"
              }`}
            >
              <Phone className="w-4 h-4" />
              <span>{RANCH_INFO.phone}</span>
            </a>
            <span className="font-mono text-[8px] text-gray-400">
              Mon-Sat: 9:00 AM - 5:00 PM CST
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}
