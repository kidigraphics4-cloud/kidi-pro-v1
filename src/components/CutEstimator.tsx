import React, { useState, useEffect } from "react";
import { BEEF_PACKAGES } from "../data";
import { Scale, Plus, Minus, Check, Snowflake } from "lucide-react";

interface FreezerCalculatorProps {
  onAddToCart: (packageId: string) => void;
  cartItems: { packageId: string; quantity: number }[];
  darkMode?: boolean;
}

export default function CutEstimator({
  onAddToCart,
  cartItems,
  darkMode = false,
}: FreezerCalculatorProps) {
  const [selectedPkgId, setSelectedPkgId] = useState<string>("half-beef");
  const [familySize, setFamilySize] = useState<number>(4);
  const [mealsPerWeek, setMealsPerWeek] = useState<number>(3);

  const didYouKnowQuotes = [
    "Rule of thumb: allow about 1 cubic foot of freezer space for every 35–40 lbs of cut and vacuum-sealed beef.",
    "Vacuum-sealed grass-fed beef stored at 0°F stays fresh and flavorful for 12 to 24 months without freezer burn.",
    "A chest freezer retains cold air more efficiently than an upright model because chilled air stays inside when opened.",
    "Buying a bulk share eliminates dozens of grocery trips while locking in holiday per-pound savings across steaks and roasts.",
    "Our 3/4 Beef Package (375 lbs) is a favorite for large families or two households splitting one winter harvest.",
    "Dry-aging for 14–21 days concentrates rich pasture flavor and tenderizes holiday ribeyes and Christmas roasts.",
    "A well-stocked freezer uses less electricity than a nearly empty one because frozen beef holds steady thermal mass.",
  ];

  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % didYouKnowQuotes.length);
    }, 10000);
    return () => clearInterval(interval);
  }, [didYouKnowQuotes.length]);

  const activePkg = BEEF_PACKAGES.find((p) => p.id === selectedPkgId) || BEEF_PACKAGES[0];

  const getFreezerStats = (id: string) => {
    switch (id) {
      case "eighth-beef":
        return {
          cubicFeet: 2.2,
          percentOfStandardUpright: 18,
          shelfCount: 1,
          freezerType: "Standard Kitchen Refrigerator Freezer",
          retailValue: 690,
        };
      case "quarter-beef":
        return {
          cubicFeet: 4.5,
          percentOfStandardUpright: 32,
          shelfCount: 2,
          freezerType: "Compact Chest Freezer (5–7 cu ft)",
          retailValue: 1320,
        };
      case "half-beef":
        return {
          cubicFeet: 9.0,
          percentOfStandardUpright: 56,
          shelfCount: 4,
          freezerType: "Medium Chest / Upright Freezer (10–14 cu ft)",
          retailValue: 3150,
        };
      case "three-quarter-beef":
        return {
          cubicFeet: 13.5,
          percentOfStandardUpright: 78,
          shelfCount: 6,
          freezerType: "Large Chest / Upright Freezer (15–18 cu ft)",
          retailValue: 4650,
        };
      case "whole-beef":
      default:
        return {
          cubicFeet: 18.0,
          percentOfStandardUpright: 100,
          shelfCount: 8,
          freezerType: "Full-Size Chest / Upright Freezer (20+ cu ft)",
          retailValue: 6200,
        };
    }
  };

  const stats = getFreezerStats(activePkg.id);
  const totalServings = Math.round(activePkg.weightLbs * 2.2);
  const totalFamilyServingsPerWeek = familySize * mealsPerWeek;
  const estimatedWeeksSupply = Math.max(1, Math.round(totalServings / totalFamilyServingsPerWeek));
  const estimatedMonthsSupply = (estimatedWeeksSupply / 4.3).toFixed(1);
  const totalSavings = Math.max(0, stats.retailValue - activePkg.salePrice);
  const isAlreadyInCart = cartItems.some((item) => item.packageId === activePkg.id);

  return (
    <section
      id="freezer"
      className={`py-6 sm:py-10 transition-colors duration-300 ${
        darkMode ? "text-[#EDEBDD]" : "text-[#1B1717]"
      }`}
    >
      {/* Header */}
      <div className="max-w-2xl mb-10 sm:mb-12">
        <div
          className={`flex items-center gap-2 text-xs font-semibold tracking-wide mb-2.5 ${
            darkMode ? "text-[#EDEBDD]/85" : "text-[#810100]"
          }`}
        >
          <Snowflake className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Interactive Freezer & Holiday Savings Planner</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-tight">
          Freezer Space Calculator
        </h1>
        <p
          className={`text-sm sm:text-base mt-3 leading-relaxed ${
            darkMode ? "text-[#EDEBDD]/70" : "text-[#1B1717]/70"
          }`}
        >
          Compare our 1/8, 1/4, 1/2, new 3/4, and Whole beef packages to see how much freezer space you need and how long a single harvest feeds your household.
        </p>
      </div>

      {/* Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Controls */}
        <div
          className={`lg:col-span-7 rounded-[28px] border p-5 sm:p-8 flex flex-col gap-7 ${
            darkMode ? "bg-[#241F1F] border-[#EDEBDD]/10" : "bg-[#F7F5EC] border-[#1B1717]/10"
          }`}
        >
          {/* Step 1: Select Share */}
          <div>
            <span className="text-xs font-semibold opacity-65 block mb-3">
              1. Choose Your Beef Share
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {BEEF_PACKAGES.map((pkg) => {
                const isSelected = selectedPkgId === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setSelectedPkgId(pkg.id)}
                    className={`p-3 min-h-[68px] rounded-2xl border text-center transition-all cursor-pointer ${
                      isSelected
                        ? darkMode
                          ? "bg-[#810100] border-[#810100] text-[#EDEBDD]"
                          : "bg-[#1B1717] border-[#1B1717] text-[#EDEBDD]"
                        : darkMode
                          ? "bg-[#1B1717] border-[#EDEBDD]/10 text-[#EDEBDD]/75 hover:border-[#EDEBDD]/30"
                          : "bg-white border-[#1B1717]/10 text-[#1B1717] hover:border-[#810100]/40"
                    }`}
                  >
                    <span className="block text-xs font-semibold whitespace-nowrap">
                      {pkg.shareLabel || pkg.name.split(" ")[0]}
                    </span>
                    <span
                      className={`block font-mono tabular-nums text-xs mt-1 ${
                        isSelected ? "text-[#EDEBDD]/85" : "opacity-65"
                      }`}
                    >
                      {pkg.weightLbs} lbs
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Household Adjusters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 ${
                darkMode ? "bg-[#1B1717] border-[#EDEBDD]/10" : "bg-white border-[#1B1717]/10"
              }`}
            >
              <div>
                <label className="text-xs font-semibold block">Household Size</label>
                <span className="text-xs opacity-65 block mt-0.5">
                  People sharing meals at home
                </span>
              </div>
              <div
                className={`flex items-center justify-between rounded-xl border p-1 ${
                  darkMode ? "bg-[#241F1F] border-[#EDEBDD]/10" : "bg-[#EDEBDD]/55 border-[#1B1717]/10"
                }`}
              >
                <button
                  type="button"
                  aria-label="Decrease household size"
                  onClick={() => setFamilySize(Math.max(1, familySize - 1))}
                  className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-current/10 cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="font-mono tabular-nums text-sm font-bold">
                  {familySize} {familySize === 1 ? "Person" : "People"}
                </span>
                <button
                  type="button"
                  aria-label="Increase household size"
                  onClick={() => setFamilySize(Math.min(12, familySize + 1))}
                  className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-current/10 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 ${
                darkMode ? "bg-[#1B1717] border-[#EDEBDD]/10" : "bg-white border-[#1B1717]/10"
              }`}
            >
              <div>
                <label className="text-xs font-semibold block">Beef Meals Per Week</label>
                <span className="text-xs opacity-65 block mt-0.5">
                  Weekly steaks, roasts, or ground dishes
                </span>
              </div>
              <div
                className={`flex items-center justify-between rounded-xl border p-1 ${
                  darkMode ? "bg-[#241F1F] border-[#EDEBDD]/10" : "bg-[#EDEBDD]/55 border-[#1B1717]/10"
                }`}
              >
                <button
                  type="button"
                  aria-label="Decrease meals per week"
                  onClick={() => setMealsPerWeek(Math.max(1, mealsPerWeek - 1))}
                  className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-current/10 cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="font-mono tabular-nums text-sm font-bold">
                  {mealsPerWeek} {mealsPerWeek === 1 ? "Meal" : "Meals"}
                </span>
                <button
                  type="button"
                  aria-label="Increase meals per week"
                  onClick={() => setMealsPerWeek(Math.min(7, mealsPerWeek + 1))}
                  className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-current/10 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Butcher Tip Box */}
          <div
            className={`rounded-2xl border p-4 flex gap-3.5 items-start ${
              darkMode
                ? "bg-[#630000]/25 border-[#810100]/35"
                : "bg-[#EDEBDD] border-[#1B1717]/10"
            }`}
          >
            <Scale
              className={`w-5 h-5 shrink-0 mt-0.5 ${
                darkMode ? "text-[#EDEBDD]" : "text-[#810100]"
              }`}
              aria-hidden="true"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2 mb-1">
                <h2 className="text-xs font-semibold">Ranch Freezer Tip</h2>
                <span className="font-mono tabular-nums text-[11px] opacity-55">
                  {(quoteIndex + 1).toString().padStart(2, "0")} /{" "}
                  {didYouKnowQuotes.length.toString().padStart(2, "0")}
                </span>
              </div>
              <p key={quoteIndex} className="text-xs sm:text-sm leading-relaxed opacity-85">
                {didYouKnowQuotes[quoteIndex]}
              </p>
            </div>
          </div>
        </div>

        {/* Right Output Panel */}
        <div
          className={`lg:col-span-5 rounded-[28px] border p-5 sm:p-7 flex flex-col justify-between gap-6 ${
            darkMode ? "bg-[#241F1F] border-[#EDEBDD]/10" : "bg-white border-[#1B1717]/10 shadow-xs"
          }`}
        >
          <div className="space-y-6">
            <div className="border-b border-current/10 pb-4">
              <span
                className={`text-xs font-semibold block ${
                  darkMode ? "text-[#EDEBDD]/80" : "text-[#810100]"
                }`}
              >
                Recommended Capacity
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-1">
                {activePkg.name}
              </h2>
              <p className="text-xs opacity-65 mt-1">{stats.freezerType}</p>
            </div>

            {/* Freezer Fill Meter */}
            <div>
              <div className="flex justify-between items-center text-xs font-mono tabular-nums font-semibold mb-2">
                <span>Estimated Space</span>
                <span className={darkMode ? "text-[#EDEBDD]" : "text-[#810100]"}>
                  {stats.cubicFeet} cu ft · ~{stats.shelfCount}{" "}
                  {stats.shelfCount === 1 ? "shelf" : "shelves"}
                </span>
              </div>

              <div
                className={`h-24 rounded-2xl border overflow-hidden flex flex-col justify-end ${
                  darkMode ? "bg-[#1B1717] border-[#EDEBDD]/10" : "bg-[#EDEBDD]/70 border-[#1B1717]/10"
                }`}
              >
                <div
                  className="w-full bg-[#810100] text-[#EDEBDD] transition-all duration-500 flex items-center justify-center font-mono tabular-nums text-xs font-semibold"
                  style={{ height: `${stats.percentOfStandardUpright}%` }}
                >
                  {stats.percentOfStandardUpright}% Fill
                </div>
              </div>
            </div>

            {/* Supply & Savings Cards */}
            <div className="grid grid-cols-2 gap-3.5">
              <div
                className={`rounded-2xl border p-3.5 ${
                  darkMode ? "bg-[#1B1717] border-[#EDEBDD]/10" : "bg-[#F7F5EC] border-[#1B1717]/10"
                }`}
              >
                <span className="text-xs opacity-65 block">Estimated Supply</span>
                <span className="font-mono tabular-nums text-xl font-bold block mt-1">
                  {estimatedMonthsSupply} mos
                </span>
                <span className="text-[11px] opacity-60 block mt-0.5">
                  ~{totalServings} servings ({estimatedWeeksSupply} wks)
                </span>
              </div>

              <div
                className={`rounded-2xl border p-3.5 ${
                  darkMode ? "bg-[#1B1717] border-[#EDEBDD]/10" : "bg-[#F7F5EC] border-[#1B1717]/10"
                }`}
              >
                <span className="text-xs opacity-65 block">Est. Retail Savings</span>
                <span
                  className={`font-mono tabular-nums text-xl font-bold block mt-1 ${
                    darkMode ? "text-[#EDEBDD]" : "text-[#810100]"
                  }`}
                >
                  ${totalSavings.toLocaleString()}
                </span>
                <span className="text-[11px] opacity-60 block mt-0.5">
                  {activePkg.pricePerLbLabel || "Bulk holiday rate"}
                </span>
              </div>
            </div>
          </div>

          {/* Summary Bar & CTA */}
          <div className="space-y-3">
            <div className="rounded-2xl bg-[#630000] text-[#EDEBDD] p-4 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs text-[#EDEBDD]/90 block font-medium">
                  Christmas Special Price
                </span>
                <span className="text-xs text-[#EDEBDD]/75 block mt-0.5">
                  Free insulated winter shipping
                </span>
              </div>
              <div className="text-right">
                <span className="font-mono tabular-nums text-2xl font-bold text-[#EDEBDD] block">
                  ${activePkg.salePrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[11px] text-[#EDEBDD]/80 block">
                  {activePkg.taxNote || "+ Tax"}
                </span>
              </div>
            </div>

            {isAlreadyInCart ? (
              <div className="w-full min-h-[46px] rounded-full bg-[#1B1717] text-[#EDEBDD] border border-[#EDEBDD]/15 flex items-center justify-center gap-2 text-xs font-semibold">
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Added to Your Order Cart</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onAddToCart(activePkg.id)}
                className="w-full min-h-[48px] rounded-full bg-[#1B1717] hover:bg-[#810100] dark:bg-[#810100] dark:hover:bg-[#630000] text-[#EDEBDD] text-sm font-semibold transition-colors cursor-pointer"
              >
                Add {activePkg.shareLabel || "Share"} to Cart
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
