import React, { useState } from "react";
import { Star, ArrowRight, ShieldAlert, Sparkles, Scale, Info, Flame } from "lucide-react";

interface EducationalCut {
  id: string;
  name: string;
  section: "Chuck (Shoulder)" | "Rib" | "Loin (Back)" | "Brisket (Breast)" | "Flank & Plate (Belly)" | "Round (Hindquarter)";
  description: string;
  tenderness: number; // 1-5
  flavorIntensity: number; // 1-5
  bestCook: string;
  quarterBeefQty: string;
  halfBeefQty: string;
  wholeBeefQty: string;
  cookingTips: string;
}

const EDUCATIONAL_CUTS: EducationalCut[] = [
  {
    id: "ribeye",
    name: "Ribeye Steak",
    section: "Rib",
    description: "Harvested from the rib block, the Ribeye features beautiful, heavy marbling that melts during cooking. This rich intramuscular fat creates an incredibly juicy, tender, and intensely beefy flavor experience.",
    tenderness: 5,
    flavorIntensity: 5,
    bestCook: "Pan-Searing or Flame-Grilling",
    quarterBeefQty: "4 steaks (~4.5 lbs)",
    halfBeefQty: "8 steaks (~9 lbs)",
    wholeBeefQty: "8 packages (16 steaks)",
    cookingTips: "Sear in a screaming-hot cast-iron skillet with foaming butter, smashed garlic, and fresh rosemary. Baste continuously."
  },
  {
    id: "tenderloin",
    name: "Filet Mignon (Tenderloin)",
    section: "Loin (Back)",
    description: "The absolute most tender muscle on the steer. Filet mignon has very little fat and marbling, but is prized for its signature buttery texture that can literally be cut with a fork.",
    tenderness: 5,
    flavorIntensity: 3,
    bestCook: "Pan-Searing or Butter-Basting",
    quarterBeefQty: "2 steaks (~1.2 lbs)",
    halfBeefQty: "4 steaks (~2.5 lbs)",
    wholeBeefQty: "4 packages (8 steaks)",
    cookingTips: "Avoid overcooking. Aim for a perfect medium-rare (130°F) and finish with a rich compound red wine butter."
  },
  {
    id: "flatiron",
    name: "Flat Iron Steak",
    section: "Chuck (Shoulder)",
    description: "Cut from the chuck primal, the Flat Iron is the second most tender steak on the animal. It features deep marbling and an outstanding deep beefy flavor that rivals prime loin cuts.",
    tenderness: 4,
    flavorIntensity: 5,
    bestCook: "Hot Skillet or Flat Top Griddle",
    quarterBeefQty: "2 steaks (~1.5 lbs)",
    halfBeefQty: "4 steaks (~3 lbs)",
    wholeBeefQty: "4 packages (8 steaks)",
    cookingTips: "Marinate lightly with olive oil, garlic, and sea salt, then sear quickly over high heat. Slice thin against the natural grain."
  },
  {
    id: "brisket",
    name: "Beef Brisket",
    section: "Brisket (Breast)",
    description: "An iconic barbecue cut. Taken from the breast area, brisket is loaded with rich connective tissue. When cooked slowly over low heat, the collagen melts down into an incredibly tender, juicy masterpiece.",
    tenderness: 3,
    flavorIntensity: 5,
    bestCook: "Low-and-Slow Smoking or Braising",
    quarterBeefQty: "1 half brisket (~4 lbs)",
    halfBeefQty: "1 whole brisket (~8 lbs)",
    wholeBeefQty: "2 whole briskets (~16 lbs)",
    cookingTips: "Season heavily with coarse black pepper and kosher salt. Smoke at 225°F over hickory or oak until internal temp hits 203°F."
  },
  {
    id: "ground",
    name: "Premium Ground Beef",
    section: "Flank & Plate (Belly)",
    description: "Our premium 80/20 or 85/15 signature blend. Crafted entirely from whole muscle dry-aged trimmings. No filler, no water weight. Incredibly clean, juicy, and versatile.",
    tenderness: 4,
    flavorIntensity: 4,
    bestCook: "Sizzling Skillet or Outdoor Flat Top",
    quarterBeefQty: "30 lbs (1 lb bricks)",
    halfBeefQty: "60 lbs (1 lb bricks)",
    wholeBeefQty: "120 lbs (1 lb bricks)",
    cookingTips: "Fabulous for juicy smash burgers. Maintain high heat to get that gorgeous, crispy caramelized edge texture."
  },
  {
    id: "shortrib",
    name: "Short Ribs",
    section: "Rib",
    description: "Deeply marbled bone-in chuck and plate ribs. The marbling and bone marrow release sensational flavor during cooking, melting into any braising sauce or stew broth.",
    tenderness: 3,
    flavorIntensity: 5,
    bestCook: "Red Wine Braising or Slow Cooker",
    quarterBeefQty: "2.5 lbs",
    halfBeefQty: "5 lbs",
    wholeBeefQty: "4 packages",
    cookingTips: "Braise slowly in rich dry red wine, beef stock, garlic, and thyme until the meat literally falls away from the bone."
  }
];

interface CutsEducationProps {
  onShopRedirect: () => void;
  darkMode?: boolean;
}

export default function CellarVisualizer({ onShopRedirect, darkMode = false }: CutsEducationProps) {
  const [selectedCut, setSelectedCut] = useState<EducationalCut>(EDUCATIONAL_CUTS[0]);

  return (
    <section 
      id="cuts-map" 
      className={`py-20 border-b transition-colors duration-300 ${
        darkMode 
          ? "bg-[#0A0A0A] text-[#F5F5F0] border-white/10" 
          : "bg-[#F8F7F4] text-[#1A1A1A] border-[#1A1A1A]/10"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className={`font-mono text-[10px] uppercase tracking-[0.2em] mb-3 block font-bold transition-colors ${
            darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
          }`}>
            PASTURE-TO-PLATE EDUCATION
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-normal italic tracking-tight mb-4">
            Interactive Cuts & Anatomy Guide
          </h2>
          <div className={`h-[1px] w-24 mx-auto mb-6 transition-colors ${
            darkMode ? "bg-white/20" : "bg-[#1A1A1A]/20"
          }`}></div>
          <p className={`font-sans leading-relaxed text-xs sm:text-sm font-light transition-colors ${
            darkMode ? "text-[#F5F5F0]/70" : "text-[#1A1A1A]/70"
          }`}>
            We believe in total transparency. Our grass-fed beef is butchered with precision and respect for the animal. Select a primal cut below to understand where it is harvested, how it behaves, and its distribution in our bulk packages.
          </p>
        </div>

        {/* Master Showcase Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          
          {/* Left Column: Cuts List (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-3 text-left">
            <span className={`font-mono text-[9px] uppercase tracking-[0.2em] mb-2 font-bold block ${
              darkMode ? "text-[#F5F5F0]/40" : "text-[#1A1A1A]/40"
            }`}>
              SELECT A CUT FOR SPECIFICATIONS:
            </span>
            {EDUCATIONAL_CUTS.map((cut) => {
              const isSelected = selectedCut.id === cut.id;
              return (
                <button
                   key={cut.id}
                   onClick={() => setSelectedCut(cut)}
                   className={`w-full text-left p-4 rounded-none border transition-all duration-300 relative overflow-hidden group cursor-pointer ${
                     isSelected
                       ? darkMode
                         ? "bg-[#141414] border-[#D4A373] shadow-xs"
                         : "bg-[#F5F4F0] border-[#8B4513] shadow-xs"
                       : darkMode
                         ? "bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10"
                         : "bg-white border-[#1A1A1A]/10 hover:border-[#1A1A1A]/30 hover:bg-[#F5F4F0]"
                   }`}
                >
                  {/* Selected Indicator Bar */}
                  {isSelected && (
                    <div className={`absolute top-0 bottom-0 left-0 w-[3px] transition-colors ${
                      darkMode ? "bg-[#D4A373]" : "bg-[#8B4513]"
                    }`}></div>
                  )}

                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h3 className={`font-serif text-base transition-colors ${
                        isSelected 
                          ? darkMode ? "text-[#D4A373] font-bold" : "text-[#8B4513] font-bold"
                          : darkMode ? "text-[#F5F5F0] group-hover:text-[#D4A373]" : "text-[#1A1A1A] group-hover:text-[#8B4513]"
                      }`}>
                        {cut.name}
                      </h3>
                      <p className={`text-[9px] font-mono mt-1 uppercase tracking-wider ${
                        darkMode ? "text-white/40" : "text-[#1A1A1A]/40"
                      }`}>
                        Source Section: {cut.section}
                      </p>
                    </div>
                    
                    <span className={`font-mono text-[10px] transition-colors font-bold ${
                      isSelected
                        ? darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
                        : darkMode ? "text-white/30 group-hover:text-[#D4A373]" : "text-[#1A1A1A]/30 group-hover:text-[#8B4513]"
                    }`}>
                      {isSelected ? "[ Selected ]" : "[ View ]"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Active Cut Specification Panel (7 cols) */}
          <div className={`lg:col-span-7 border p-6 sm:p-8 rounded-none shadow-md flex flex-col justify-between relative overflow-hidden transition-colors text-left ${
            darkMode 
              ? "bg-[#141414] border-white/10" 
              : "bg-white border-[#1A1A1A]/10"
          }`}>
            {/* Ambient lighting effect */}
            <div className={`absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl pointer-events-none transition-colors ${
              darkMode ? "bg-[#D4A373]/5" : "bg-[#8B4513]/5"
            }`}></div>

            <div>
              <div className={`border-b pb-4 mb-6 transition-colors ${
                darkMode ? "border-white/5" : "border-[#1A1A1A]/10"
              }`}>
                <span className={`font-mono text-[10px] uppercase tracking-[0.2em] font-bold block mb-1 ${
                  darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
                }`}>
                  PRIMAL BLOCK: {selectedCut.section.toUpperCase()}
                </span>
                <h3 className="font-serif text-3xl font-normal italic">
                  {selectedCut.name}
                </h3>
              </div>

              {/* Description */}
              <p className={`text-xs leading-relaxed font-light mb-6 transition-colors ${
                darkMode ? "text-[#F5F5F0]/70" : "text-[#1A1A1A]/70"
              }`}>
                {selectedCut.description}
              </p>

              {/* Slider Specifications */}
              <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 border p-4 mb-6 transition-colors ${
                darkMode 
                  ? "bg-[#0A0A0A] border-white/5" 
                  : "bg-[#F8F7F4] border-[#1A1A1A]/5"
              }`}>
                
                {/* Tenderness Bar */}
                <div>
                  <span className={`font-mono text-[9px] uppercase tracking-wider block mb-1 ${
                    darkMode ? "text-[#F5F5F0]/40" : "text-[#1A1A1A]/40"
                  }`}>
                    Tenderness Index
                  </span>
                  <div className="flex items-center gap-1.5">
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < selectedCut.tenderness 
                              ? darkMode ? "fill-[#D4A373] text-[#D4A373]" : "fill-[#8B4513] text-[#8B4513]" 
                              : darkMode ? "text-white/20" : "text-[#D1CFC9]"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-xs font-bold">({selectedCut.tenderness}/5)</span>
                  </div>
                </div>

                {/* Flavor Intensity Bar */}
                <div>
                  <span className={`font-mono text-[9px] uppercase tracking-wider block mb-1 ${
                    darkMode ? "text-[#F5F5F0]/40" : "text-[#1A1A1A]/40"
                  }`}>
                    Flavor Intensity
                  </span>
                  <div className="flex items-center gap-1.5">
                    <div className="flex">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < selectedCut.flavorIntensity 
                              ? darkMode ? "fill-[#D4A373] text-[#D4A373]" : "fill-[#8B4513] text-[#8B4513]" 
                              : darkMode ? "text-white/20" : "text-[#D1CFC9]"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-xs font-bold">({selectedCut.flavorIntensity}/5)</span>
                  </div>
                </div>

                {/* Best cooking method */}
                <div className={`col-span-1 sm:col-span-2 pt-2 border-t flex flex-col sm:flex-row justify-between items-start sm:items-center transition-colors ${
                  darkMode ? "border-white/5" : "border-[#1A1A1A]/5"
                }`}>
                  <span className={`font-mono text-[9px] uppercase tracking-wider ${
                    darkMode ? "text-white/40" : "text-[#1A1A1A]/40"
                  }`}>
                    Recommended Culinary Technique:
                  </span>
                  <span className={`font-serif text-xs font-bold mt-1 sm:mt-0 ${
                    darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
                  }`}>
                    {selectedCut.bestCook}
                  </span>
                </div>
              </div>

              {/* Quantities in packages display */}
              <div className={`border-t pt-4 mb-6 transition-colors ${
                darkMode ? "border-white/5" : "border-[#1A1A1A]/10"
              }`}>
                <span className={`font-mono text-[9px] uppercase tracking-widest block mb-3 font-bold ${
                  darkMode ? "text-[#F5F5F0]/40" : "text-[#1A1A1A]/40"
                }`}>
                  ESTIMATED ALLOCATION IN RANCH PACKAGES:
                </span>
                <div className="grid grid-cols-3 gap-3 font-mono text-xs">
                  <div className={`border p-2 text-center transition-colors ${
                    darkMode ? "bg-[#0A0A0A] border-white/5" : "bg-[#F8F7F4] border-[#1A1A1A]/5"
                  }`}>
                    <span className="text-[10px] text-gray-500 block">1/4 Quarter Beef</span>
                    <span className={`font-bold block mt-1 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`}>{selectedCut.quarterBeefQty}</span>
                  </div>
                  <div className={`border p-2 text-center transition-colors ${
                    darkMode ? "bg-[#0A0A0A] border-white/5" : "bg-[#F8F7F4] border-[#1A1A1A]/5"
                  }`}>
                    <span className="text-[10px] text-gray-500 block">1/2 Beef Share</span>
                    <span className={`font-bold block mt-1 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`}>{selectedCut.halfBeefQty}</span>
                  </div>
                  <div className={`border p-2 text-center transition-colors ${
                    darkMode ? "bg-[#0A0A0A] border-white/5" : "bg-[#F8F7F4] border-[#1A1A1A]/5"
                  }`}>
                    <span className="text-[10px] text-gray-500 block">Custom Whole Cow</span>
                    <span className={`font-bold block mt-1 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`}>{selectedCut.wholeBeefQty}</span>
                  </div>
                </div>
              </div>

              {/* Cooking tips callout */}
              <div className={`border-l-2 p-4 flex gap-3.5 items-start transition-colors ${
                darkMode 
                  ? "bg-[#D4A373]/5 border-[#D4A373]" 
                  : "bg-[#8B4513]/5 border-[#8B4513]"
              }`}>
                <Flame className={`w-5 h-5 shrink-0 mt-0.5 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
                <div>
                  <span className={`font-mono text-[9px] uppercase tracking-[0.2em] block mb-1 font-bold ${
                    darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
                  }`}>
                    RANCHER'S COOKING ADVICE
                  </span>
                  <p className={`text-xs leading-relaxed font-light transition-colors ${
                    darkMode ? "text-[#F5F5F0]/70" : "text-[#1A1A1A]/70"
                  }`}>
                    {selectedCut.cookingTips}
                  </p>
                </div>
              </div>
            </div>

            {/* CTA action trigger */}
            <button
              onClick={onShopRedirect}
              className={`w-full flex items-center justify-center gap-2 border py-4.5 rounded-none font-serif font-bold uppercase tracking-widest text-xs transition-all duration-300 cursor-pointer shadow-sm group mt-8 ${
                darkMode
                  ? "bg-[#D4A373] text-black border-transparent hover:bg-white"
                  : "bg-[#1A1A1A] text-white border-[#1A1A1A]/10 hover:bg-[#8B4513] hover:border-transparent"
              }`}
            >
              <span>Order Package with This Cut</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
            </button>

          </div>

        </div>

      </div>
    </section>
  );
}
