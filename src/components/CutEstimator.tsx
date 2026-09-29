import React, { useState, useEffect } from "react";
import { BEEF_PACKAGES } from "../data";
import { Scale, ShieldAlert, Coins, HelpCircle, Flame, Plus, Minus, Check } from "lucide-react";

interface FreezerCalculatorProps {
  onAddToCart: (packageId: string) => void;
  cartItems: { packageId: string; quantity: number }[];
  darkMode?: boolean;
}

export default function CutEstimator({ onAddToCart, cartItems, darkMode = false }: FreezerCalculatorProps) {
  const [selectedPkgId, setSelectedPkgId] = useState<string>("quarter-beef");
  const [familySize, setFamilySize] = useState<number>(3);
  const [mealsPerWeek, setMealsPerWeek] = useState<number>(3);

  const didYouKnowQuotes = [
    "A typical Rule of Thumb is 1 cubic foot of freezer space for every 35-40 lbs of cut and packaged beef. Purchasing in bulk cuts out middlemen, saving up to 60% vs. retail.",
    "Vacuum-sealed beef stored at 0°F or lower remains perfectly fresh, retaining all flavor, moisture, and high-quality nutrients for up to 12 to 24 months.",
    "A chest freezer holds temperature better than an upright model because cold air doesn't escape when the top-opening door is opened.",
    "Buying a whole beef share saves you over 30 trips to the supermarket, saving time, gas, and avoiding impulse grocery buying.",
    "The average American eats about 55 lbs of beef per year. A Quarter Beef share easily keeps a family of two stocked for nearly a whole year.",
    "Supermarket beef is often aged for just days, but our grass-fed, grain-finished beef is custom dry-aged for 14-21 days for maximum tenderness.",
    "When packing your freezer, place new, unfrozen packages directly against the freezer walls first. This helps freeze them much faster to lock in freshness.",
    "Each cut of beef in our custom shares is individually vacuum-sealed in heavy-duty, BPA-free double barrier film to completely eliminate freezer burn.",
    "Chest freezers are incredibly energy-efficient. Running a small 5 cubic foot chest freezer typically costs less than $30 a year in electricity.",
    "A full freezer operates much more efficiently than an empty one! The frozen mass of meat retains cold, requiring less compressor cycles."
  ];

  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % didYouKnowQuotes.length);
    }, 10000); // 10 seconds wait time
    return () => clearInterval(interval);
  }, [didYouKnowQuotes.length]);

  const activePkg = BEEF_PACKAGES.find((p) => p.id === selectedPkgId) || BEEF_PACKAGES[0];

  // Calculations for bulk packaging space & nutrition
  const getFreezerStats = (id: string, weight: number) => {
    switch (id) {
      case "eighth-beef":
        return {
          cubicFeet: 2.2,
          percentOfStandardUpright: 15,
          shelfCount: 1,
          freezerType: "Standard Refrigerator Freezer Compartment",
          retailValue: 690,
          difficulty: "Easy"
        };
      case "quarter-beef":
        return {
          cubicFeet: 4.5,
          percentOfStandardUpright: 30,
          shelfCount: 2,
          freezerType: "Small Chest Freezer (5-7 cu ft)",
          retailValue: 1420,
          difficulty: "Fits in 5 cu ft chest"
        };
      case "half-beef":
        return {
          cubicFeet: 9.0,
          percentOfStandardUpright: 60,
          shelfCount: 4,
          freezerType: "Medium Chest/Upright Freezer (10-14 cu ft)",
          retailValue: 3150,
          difficulty: "Requires dedicated chest freezer"
        };
      case "whole-beef":
        default:
        return {
          cubicFeet: 18.0,
          percentOfStandardUpright: 100,
          shelfCount: 8,
          freezerType: "Large Commercial Chest/Upright Freezer (20+ cu ft)",
          retailValue: 6500,
          difficulty: "Requires large dedicated storage"
        };
    }
  };

  const stats = getFreezerStats(activePkg.id, activePkg.weightLbs);

  // Total servings: 1 lb = approx 2.5 average human servings of beef
  const totalServings = Math.round(activePkg.weightLbs * 2.2);
  const totalFamilyServingsPerWeek = familySize * mealsPerWeek;
  const estimatedWeeksSupply = Math.max(1, Math.round(totalServings / totalFamilyServingsPerWeek));
  const estimatedMonthsSupply = (estimatedWeeksSupply / 4.3).toFixed(1);

  const totalSavings = stats.retailValue - activePkg.salePrice;

  const isAlreadyInCart = cartItems.some((item) => item.packageId === activePkg.id);

  return (
    <section 
      id="freezer" 
      className={`py-20 border-b transition-colors duration-300 ${
        darkMode 
          ? "bg-[#0A0A0A] text-[#F5F5F0] border-white/10" 
          : "bg-[#F8F7F4] text-[#1A1A1A] border-[#1A1A1A]/10"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className={`font-mono text-xs sm:text-sm uppercase tracking-[0.2em] mb-3 block font-bold transition-colors ${
            darkMode ? "text-[#FF6347]" : "text-[#800020]"
          }`}>
            INTERACTIVE CALCULATOR & CONFIGURATOR
          </span>
          <h2 className="font-sans text-4xl sm:text-5xl font-normal italic tracking-tight mb-4">
            Freezer Space & Savings Planner
          </h2>
          <div className={`h-[1px] w-24 mx-auto mb-6 transition-colors ${
            darkMode ? "bg-white/20" : "bg-[#1A1A1A]/20"
          }`}></div>
          <p className={`font-sans leading-relaxed text-sm sm:text-base font-normal transition-colors ${
            darkMode ? "text-[#F5F5F0]/80" : "text-[#1A1A1A]/80"
          }`}>
            Planning to stock up on bulk beef? Use our interactive planner to find the perfect package size based on your family size, calculate estimated freezer space, and see how much you save over supermarket retail pricing.
          </p>
        </div>

        {/* Calculator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Panel: Inputs & Adjusters */}
          <div className={`lg:col-span-7 border p-6 sm:p-8 rounded-none flex flex-col gap-8 shadow-xs transition-colors text-left ${
            darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/10"
          }`}>
            
            {/* Step 1: Select Package */}
            <div>
              <span className={`font-mono text-xs uppercase tracking-widest mb-4 block font-bold ${
                darkMode ? "text-[#F5F5F0]/60" : "text-[#1A1A1A]/60"
              }`}>
                1. Select Share Size
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {BEEF_PACKAGES.map((pkg) => {
                  const isSelected = selectedPkgId === pkg.id;
                  return (
                    <button
                      key={pkg.id}
                      onClick={() => setSelectedPkgId(pkg.id)}
                      className={`p-3.5 border font-sans text-sm text-center transition-all duration-300 cursor-pointer ${
                        isSelected
                          ? darkMode
                            ? "bg-[#FF6347]/10 border-[#FF6347] text-[#FF6347] font-bold"
                            : "bg-[#800020]/5 border-[#800020] text-[#800020] font-bold"
                          : darkMode
                            ? "bg-[#0A0A0A] border-white/5 text-white/50 hover:border-white/15"
                            : "bg-[#F8F7F4] border-[#1A1A1A]/10 text-[#1A1A1A]/50 hover:border-[#1A1A1A]/20"
                      }`}
                    >
                      <span className={`block text-xs uppercase font-mono tracking-wider mb-1 ${
                        darkMode ? "text-[#F5F5F0]/50" : "text-[#1A1A1A]/50"
                      }`}>
                        {pkg.id.replace("-beef", "")}
                      </span>
                      <span className={`block font-sans text-sm font-semibold truncate ${
                        isSelected 
                          ? darkMode ? "text-[#FF6347]" : "text-[#800020]" 
                          : darkMode ? "text-white/80" : "text-[#1A1A1A]"
                      }`}>
                        {pkg.weightLbs} lbs
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Family Size Adjuster */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className={`border p-4 flex flex-col justify-between transition-colors ${
                darkMode ? "bg-[#0A0A0A] border-white/10" : "bg-[#F8F7F4] border-[#1A1A1A]/10"
              }`}>
                <div>
                  <label className={`font-mono text-xs uppercase tracking-widest font-bold block mb-1.5 ${
                    darkMode ? "text-white/50" : "text-[#1A1A1A]/50"
                  }`}>
                    Family Size
                  </label>
                  <span className={`text-xs sm:text-sm font-medium leading-tight block mb-4 ${
                    darkMode ? "text-white/70" : "text-[#1A1A1A]/70"
                  }`}>
                    Number of people eating in your household
                  </span>
                </div>
                <div className={`flex items-center justify-between border p-2 transition-colors ${
                  darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/15"
                }`}>
                  <button
                    onClick={() => setFamilySize(Math.max(1, familySize - 1))}
                    className={`p-2.5 transition-colors cursor-pointer ${
                      darkMode ? "hover:text-[#FF6347]" : "hover:text-[#800020]"
                    }`}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-base font-bold">
                    {familySize} {familySize === 1 ? "Person" : "People"}
                  </span>
                  <button
                    onClick={() => setFamilySize(Math.min(10, familySize + 1))}
                    className={`p-2.5 transition-colors cursor-pointer ${
                      darkMode ? "hover:text-[#FF6347]" : "hover:text-[#800020]"
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className={`border p-4 flex flex-col justify-between transition-colors ${
                darkMode ? "bg-[#0A0A0A] border-white/10" : "bg-[#F8F7F4] border-[#1A1A1A]/10"
              }`}>
                <div>
                  <label className={`font-mono text-xs uppercase tracking-widest font-bold block mb-1.5 ${
                    darkMode ? "text-white/50" : "text-[#1A1A1A]/50"
                  }`}>
                    Beef Meals Per Week
                  </label>
                  <span className={`text-xs sm:text-sm font-medium leading-tight block mb-4 ${
                    darkMode ? "text-white/70" : "text-[#1A1A1A]/70"
                  }`}>
                    Estimated beef dishes cooked weekly
                  </span>
                </div>
                <div className={`flex items-center justify-between border p-2 transition-colors ${
                  darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/15"
                }`}>
                  <button
                    onClick={() => setMealsPerWeek(Math.max(1, mealsPerWeek - 1))}
                    className={`p-2.5 transition-colors cursor-pointer ${
                      darkMode ? "hover:text-[#FF6347]" : "hover:text-[#800020]"
                    }`}
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-base font-bold">
                    {mealsPerWeek} {mealsPerWeek === 1 ? "Meal" : "Meals"}
                  </span>
                  <button
                    onClick={() => setMealsPerWeek(Math.min(7, mealsPerWeek + 1))}
                    className={`p-2.5 transition-colors cursor-pointer ${
                      darkMode ? "hover:text-[#FF6347]" : "hover:text-[#800020]"
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>

            {/* Calculations Explanation Card */}
            <div className={`border p-4 flex gap-4 items-start transition-colors min-h-[120px] ${
              darkMode 
                ? "bg-[#FF6347]/5 border-[#FF6347]/20" 
                : "bg-[#800020]/5 border-[#800020]/20"
            }`}>
              <Scale className={`w-5.5 h-5.5 shrink-0 mt-0.5 ${darkMode ? "text-[#FF6347]" : "text-[#800020]"}`} />
              <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="font-sans text-base font-bold">
                    Did you know?
                  </h4>
                  <span className={`font-mono text-xs font-bold ${darkMode ? "text-white/40" : "text-black/40"}`}>
                    {(quoteIndex + 1).toString().padStart(2, "0")} / 10
                  </span>
                </div>
                <p 
                  key={quoteIndex}
                  className={`text-sm leading-relaxed font-normal transition-all duration-500 animate-fade-in ${
                    darkMode ? "text-[#F5F5F0]/90" : "text-[#1A1A1A]/90"
                  }`}
                >
                  {didYouKnowQuotes[quoteIndex]}
                </p>
              </div>
            </div>

          </div>

          {/* Right Panel: Planners Ticket & Space Visualizer */}
          <div className={`lg:col-span-5 p-6 sm:p-8 rounded-none border shadow-md relative flex flex-col justify-between min-h-[560px] transition-colors text-left ${
            darkMode 
              ? "bg-[#141414] border-white/10" 
              : "bg-[#F5F4F0] border-[#1A1A1A]/15"
          }`}>
            
            <div>
              {/* Receipt Header */}
              <div className={`text-center border-b-2 border-dashed pb-4 mb-6 transition-colors ${
                darkMode ? "border-white/10" : "border-[#1A1A1A]/20"
              }`}>
                <span className={`font-mono text-xs tracking-widest block font-bold uppercase transition-colors ${
                  darkMode ? "text-[#FF6347]" : "text-[#800020]"
                }`}>
                  PLANNER OUTPUT
                </span>
                <h3 className="font-sans text-2xl font-bold tracking-tight mt-1.5">
                  {activePkg.name.split(" (")[0]}
                </h3>
              </div>

              {/* Freezer Fill Visualization */}
              <div className="mb-6">
                <div className={`flex justify-between items-center mb-2 font-mono text-xs font-bold transition-colors ${
                  darkMode ? "text-[#FF6347]" : "text-[#800020]"
                }`}>
                  <span>FREEZER UTILIZATION ESTIMATE</span>
                  <span>{stats.cubicFeet} CU. FT. / {stats.percentOfStandardUpright}%</span>
                </div>
                
                {/* 2D Styled Fridge block */}
                <div className={`border p-3.5 flex flex-col gap-1 relative transition-colors ${
                  darkMode ? "bg-[#0A0A0A] border-white/10" : "bg-white border-[#1A1A1A]/15"
                }`}>
                  <span className={`font-mono text-[10px] uppercase font-bold absolute top-1.5 right-2 ${darkMode ? "text-white/50" : "text-[#1A1A1A]/60"}`}>
                    {stats.freezerType}
                  </span>
                  
                  {/* Grid layout represent shelves */}
                  <div className={`h-28 w-full border border-dashed relative flex flex-col justify-end overflow-hidden transition-colors ${
                    darkMode ? "border-white/5" : "border-[#1A1A1A]/10"
                  }`}>
                    {/* Color-filled layer representing beef portion */}
                    {/* Only ONE text colour may be applied: a base `text-white` here
                        fought the conditional `text-black`, and which won depended on
                        stylesheet order rather than the theme. */}
                    <div 
                      className={`w-full transition-all duration-500 flex items-center justify-center font-mono text-xs font-bold opacity-95 ${
                        darkMode ? "bg-[#FF6347] text-black" : "bg-[#800020] text-white"
                      }`}
                      style={{ height: `${stats.percentOfStandardUpright}%` }}
                    >
                      {stats.percentOfStandardUpright}% FULL (BEEF STOCK)
                    </div>
                  </div>
                  <div className={`text-center font-sans text-xs mt-2 font-normal ${
                    darkMode ? "text-[#F5F5F0]/65" : "text-[#1A1A1A]/75"
                  }`}>
                    Shelf occupancy: roughly {stats.shelfCount} {stats.shelfCount === 1 ? "shelf" : "shelves"} filled with labeled, vacuum-sealed blocks.
                  </div>
                </div>
              </div>

              {/* Stats Block */}
              <div className={`grid grid-cols-2 gap-4 border-b pb-6 mb-6 transition-colors ${
                darkMode ? "border-white/10" : "border-[#1A1A1A]/10"
              }`}>
                <div className={`border p-3 transition-colors ${
                  darkMode ? "bg-[#0A0A0A] border-white/5" : "bg-white border-[#1A1A1A]/10"
                }`}>
                  <span className={`font-mono text-[11px] uppercase block font-bold ${
                    darkMode ? "text-[#FF6347]" : "text-[#800020]"
                  }`}>
                    Est. Nutrition Supply
                  </span>
                  <span className="font-sans text-xl sm:text-2xl font-bold block mt-1">
                    {estimatedMonthsSupply} <span className="text-sm font-sans text-gray-500 font-normal">Months</span>
                  </span>
                  <span className="font-mono text-[11px] text-gray-500 block leading-tight mt-1.5">
                    Provides {totalServings} portions ({estimatedWeeksSupply} weeks)
                  </span>
                </div>

                <div className={`border p-3 transition-colors ${
                  darkMode ? "bg-[#0A0A0A] border-white/5" : "bg-white border-[#1A1A1A]/10"
                }`}>
                  <span className="font-mono text-[11px] uppercase block font-bold text-emerald-600">
                    Your Savings
                  </span>
                  <span className="font-sans text-xl sm:text-2xl font-bold text-emerald-600 block mt-1">
                    ${totalSavings.toFixed(0)} <span className="text-sm font-sans text-gray-500 font-normal">USD</span>
                  </span>
                  <span className="font-mono text-[11px] text-emerald-500 block leading-tight mt-1.5">
                    Saves approx. {( (totalSavings / stats.retailValue) * 100 ).toFixed(0)}% vs retail cuts
                  </span>
                </div>
              </div>
            </div>

            {/* Price & Cart Add */}
            <div>
              <div className={`p-4 text-center mb-4 transition-colors ${
                darkMode ? "bg-[#0A0A0A] text-white" : "bg-[#1A1A1A] text-white"
              }`}>
                <div className="flex justify-between items-center text-left font-mono text-xs uppercase tracking-wider mb-1.5">
                  {/* This panel is dark in BOTH themes, so it always needs the bright
                      accent - the maroon used on light cards vanishes on it. */}
                  <span className="text-[#FF6347]">Package Price</span>
                  <span className="text-white/60">Free Insulated Shipping</span>
                </div>
                <div className="flex justify-between items-baseline">
                  <span className="font-sans text-xl font-bold text-white">
                    {activePkg.name.split(" (")[0]}
                  </span>
                  <span className="font-sans text-3xl font-black text-[#FF6347]">
                    ${activePkg.salePrice.toFixed(2)}
                  </span>
                </div>
              </div>

              {isAlreadyInCart ? (
                <div className="w-full bg-emerald-50 border border-emerald-200 text-emerald-800 py-3.5 text-center font-mono text-sm uppercase tracking-widest font-bold flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>Package Added to Cart</span>
                </div>
              ) : (
                <button
                  onClick={() => onAddToCart(activePkg.id)}
                  className={`w-full py-4 font-sans font-bold uppercase tracking-widest text-sm transition-all duration-300 shadow-md cursor-pointer text-center block ${
                    darkMode
                      ? "bg-[#FF6347] text-black hover:bg-white"
                      : "bg-[#800020] text-white hover:bg-[#6F350A]"
                  }`}
                >
                  Add This Package to Cart
                </button>
              )}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
