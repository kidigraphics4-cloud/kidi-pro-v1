import React, { useState, useEffect, useRef } from "react";
import {
  ArrowRight,
  Snowflake,
  ShieldCheck,
  Truck,
  ChevronUp,
  ChevronDown,
  Layers,
} from "lucide-react";
import { BEEF_PACKAGES } from "../data";

interface HeroProps {
  onShopNow: () => void;
  onFreezerCalc: () => void;
  darkMode?: boolean;
}

interface ShareHeroMeta {
  packageId: string;
  indexLabel: string;
  shortTitleTop: string;
  shortTitleAccent: string;
  selectorLabel: string;
  cutsSummary: string;
  /** Which of the 5 visual cow slices [q1Top(1/8), q1Bottom, q2, q3, q4] are illuminated */
  activeSlices: boolean[];
  /** Horizontal parallax offset (px) for each of the 5 slices when in split mode */
  offsetsX: number[];
  /** Vertical parallax offset (px) for each of the 5 slices when in split mode */
  offsetsY: number[];
  /** Primary vertical cut-line position (%) highlighted along the cow */
  primaryCutPercent: number | null;
}

/**
 * Maps each purchasable Grassfedbeefsupply share to its visual portion on the
 * divided Black Angus steer (Q1 top = 1/8, Q1 full = 1/4, Q1+Q2 = 1/2, Q1-Q3 = 3/4, All = Whole).
 */
const SHARE_HERO_STATES: ShareHeroMeta[] = [
  {
    packageId: "eighth-beef",
    indexLabel: "01.",
    shortTitleTop: "1/8 BEEF",
    shortTitleAccent: "Starter Share",
    selectorLabel: "1/8 SHARE",
    cutsSummary: "Ribeyes, NY Strips, Filet Mignon, Chuck Roast & 30 lbs Ground",
    activeSlices: [true, false, false, false, false],
    offsetsX: [-16, -6, 4, 12, 20],
    offsetsY: [-10, 4, 0, 0, 0],
    primaryCutPercent: 26,
  },
  {
    packageId: "quarter-beef",
    indexLabel: "02.",
    shortTitleTop: "1/4 BEEF",
    shortTitleAccent: "Quarter Share",
    selectorLabel: "1/4 SHARE",
    cutsSummary: "105 lbs dry-aged steaks, brisket, chuck & rump roasts + 41 lbs Ground",
    activeSlices: [true, true, false, false, false],
    offsetsX: [-18, -18, 6, 12, 18],
    offsetsY: [-4, -4, 0, 0, 0],
    primaryCutPercent: 26,
  },
  {
    packageId: "half-beef",
    indexLabel: "03.",
    shortTitleTop: "1/2 BEEF",
    shortTitleAccent: "Family Favorite",
    selectorLabel: "1/2 SHARE",
    cutsSummary: "250 lbs Side of Beef — prime steaks, holiday roasts, brisket & 106 lbs Ground",
    activeSlices: [true, true, true, false, false],
    offsetsX: [-16, -16, -10, 14, 20],
    offsetsY: [-3, -3, -3, 2, 2],
    primaryCutPercent: 50,
  },
  {
    packageId: "three-quarter-beef",
    indexLabel: "04.",
    shortTitleTop: "3/4 BEEF",
    shortTitleAccent: "Holiday Reserve",
    selectorLabel: "3/4 SHARE",
    cutsSummary: "375 lbs custom-cut reserve — grand holiday roasts, prime steaks & 159 lbs Ground",
    activeSlices: [true, true, true, true, false],
    offsetsX: [-18, -18, -10, -2, 20],
    offsetsY: [-2, -2, -2, -2, 3],
    primaryCutPercent: 74,
  },
  {
    packageId: "whole-beef",
    indexLabel: "05.",
    shortTitleTop: "WHOLE COW",
    shortTitleAccent: "Grand Harvest",
    selectorLabel: "WHOLE COW",
    cutsSummary: "Full 500 lbs heritage harvest — every steak, picanha, brisket, roast & 220 lbs Ground",
    activeSlices: [true, true, true, true, true],
    offsetsX: [-18, -18, -6, 6, 16],
    offsetsY: [0, 0, -4, 3, -2],
    primaryCutPercent: null,
  },
];

// Precision CSS clip-path masks dividing the transparent steer PNG cleanly into 1/8, 1/4, 1/2, 3/4, and Whole sections
const COW_SLICE_CLIPS = [
  // Slice 0: Upper Quarter 1 (exact 1/8 visual portion — upper loin/rump)
  "inset(0% 74% 52% 0%)",
  // Slice 1: Lower Quarter 1 (completes 1/4 quarter with Slice 0)
  "inset(48% 74% 0% 0%)",
  // Slice 2: Quarter 2 — Sirloin, Short Loin & Flank (completes 1/2 Side of Beef)
  "inset(0% 50% 0% 26%)",
  // Slice 3: Quarter 3 — Prime Rib, Plate & Brisket (completes 3/4 Reserve)
  "inset(0% 26% 0% 50%)",
  // Slice 4: Quarter 4 — Forequarter Chuck & Head (completes 500 lb Whole Cow)
  "inset(0% 0% 0% 74%)",
];

// Staggered organic GPU wave/breathing motion config for each of the 5 cow slices
const COW_SLICE_WAVES = [
  // Slice 0 (Upper Q1 / 1/8): distinct gentle upward lift when 1/8 is active; synced with Slice 1 otherwise
  { wx: "-4px", wy: "-7px", duration: "4.8s", delay: "0s" },
  // Slice 1 (Lower Q1 / completes 1/4)
  { wx: "-4px", wy: "-7px", duration: "4.8s", delay: "0s" },
  // Slice 2 (Q2 / 1/2 Side)
  { wx: "-1.5px", wy: "6.5px", duration: "5.3s", delay: "-1.2s" },
  // Slice 3 (Q3 / 3/4 Reserve)
  { wx: "2.5px", wy: "-6.5px", duration: "5.7s", delay: "-2.3s" },
  // Slice 4 (Q4 / Whole Cow Forequarter)
  { wx: "4.5px", wy: "5.5px", duration: "5.1s", delay: "-3.4s" },
];

export default function Hero({ onShopNow, onFreezerCalc, darkMode = false }: HeroProps) {
  // Start on 03. 1/2 Beef Share (Best Seller) with sections visibly divided and breathing
  const [activeIndex, setActiveIndex] = useState<number>(2);
  const [isExploded, setIsExploded] = useState<boolean>(true);
  const [hoveredSlice, setHoveredSlice] = useState<number | null>(null);
  const [isSettling, setIsSettling] = useState<boolean>(false);
  const settleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, []);

  const triggerSettle = () => {
    setIsSettling(true);
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
    }
    settleTimerRef.current = window.setTimeout(() => {
      setIsSettling(false);
    }, 950);
  };

  const selectShare = (idx: number) => {
    setActiveIndex(idx);
    triggerSettle();
  };

  const activeMeta = SHARE_HERO_STATES[activeIndex];
  const activePkg =
    BEEF_PACKAGES.find((p) => p.id === activeMeta.packageId) || BEEF_PACKAGES[2];
  const savings = activePkg.regularPrice - activePkg.salePrice;

  const handlePrev = () => {
    selectShare((activeIndex - 1 + SHARE_HERO_STATES.length) % SHARE_HERO_STATES.length);
  };

  const handleNext = () => {
    selectShare((activeIndex + 1) % SHARE_HERO_STATES.length);
  };

  return (
    <section id="hero" className="relative overflow-hidden">
      {/* =====================================================================
          MOBILE HERO (< 768px): PRESERVED GRAZING CATTLE WINTER PASTURE SCENE
          ===================================================================== */}
      <div className="md:hidden relative overflow-hidden bg-[#1B1717] text-[#EDEBDD] border-b border-[#EDEBDD]/10">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/christmas_ranch_hero.jpg"
            alt="Frost-kissed Sulphur Rock Arkansas pastures with grass-fed Black Angus cattle at golden winter dusk"
            className="w-full h-full object-cover object-center"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1B1717]/94 via-[#1B1717]/78 to-[#630000]/38" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1717]/92 via-transparent to-[#1B1717]/40" />
        </div>

        <div className="relative z-10 px-4 pt-12 pb-12">
          <div className="text-left">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#EDEBDD] mb-4 tracking-wide">
              <Snowflake className="w-4 h-4 shrink-0 text-[#EDEBDD]" aria-hidden="true" />
              <span>Merry Christmas from Sulphur Rock, Arkansas</span>
              <span className="text-[#EDEBDD]/75">· 5th Generation Ranch</span>
            </div>

            <h1
              className="font-display text-4xl font-semibold leading-[1.04] tracking-tight text-[#EDEBDD] mb-5"
              style={{ textWrap: "balance" }}
            >
              The Grassfedbeef{" "}
              <span className="italic font-normal text-[#F7F5EA] underline decoration-[#810100] decoration-2 underline-offset-8 block">
                Christmas Specials
              </span>
            </h1>

            <p className="text-sm text-[#EDEBDD]/85 leading-relaxed mb-7">
              Wishing your family a warm, abundant holiday season from our winter pastures to your Christmas table. Stock your freezer with seasonal savings across our 1/8, 1/4, 1/2, new 3/4, and Whole grass-fed beef shares.
            </p>

            <div className="flex flex-col items-stretch gap-3 mb-10">
              <button
                type="button"
                onClick={onShopNow}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 min-h-[48px] bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] text-sm font-semibold rounded-full transition-colors cursor-pointer shadow-lg shadow-[#1B1717]/40"
              >
                <span>Shop Christmas Specials</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onFreezerCalc}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] bg-[#EDEBDD]/10 hover:bg-[#EDEBDD]/18 backdrop-blur-xs border border-[#EDEBDD]/30 text-[#EDEBDD] text-sm font-medium rounded-full transition-colors cursor-pointer"
              >
                <span>Freezer Space Planner</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 pt-7 border-t border-[#EDEBDD]/15">
            <div className="flex items-start gap-3">
              <Snowflake className="w-5 h-5 text-[#EDEBDD] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-[#EDEBDD]">Holiday Share Savings</h2>
                <p className="text-xs text-[#EDEBDD]/75 mt-0.5 leading-relaxed">
                  Seasonal discounts from $380 (1/8 share) up to $2,940 for a 500 lb Whole Beef.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#EDEBDD] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-[#EDEBDD]">100% Grass-Fed &amp; Dry-Aged</h2>
                <p className="text-xs text-[#EDEBDD]/75 mt-0.5 leading-relaxed">
                  Hormone-free cattle raised on Arkansas pastures and dry-aged 14–21 days.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#EDEBDD] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-[#EDEBDD]">Free Insulated Winter Delivery</h2>
                <p className="text-xs text-[#EDEBDD]/75 mt-0.5 leading-relaxed">
                  Vacuum-sealed, labeled, and shipped frozen in dry-ice insulated containers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          TABLET & DESKTOP HERO (>= 768px): SPLIT-TONE DIVIDED COW PARALLAX STAGE
          ===================================================================== */}
      <div
        className={`hidden md:block relative overflow-hidden border-b transition-colors duration-300 ${
          darkMode
            ? "bg-[#1B1717] text-[#EDEBDD] border-[#EDEBDD]/10"
            : "bg-[#EDEBDD] text-[#1B1717] border-[#1B1717]/10"
        }`}
      >
        {/* Two-Tone Vertical Split Canvas (Left Cotton/Noir ~58% | Right Cherry/Maroon ~42%) */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-[44%] lg:w-[42%] bg-gradient-to-b from-[#810100] via-[#750100] to-[#630000] z-0"
        />

        {/* Subtle Studio Rim Glow Behind the Divided Cow on the Split Axis */}
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-[63%] -translate-x-1/2 -translate-y-1/2 w-[520px] h-[360px] rounded-full blur-3xl pointer-events-none z-0 opacity-35"
          style={{
            background: darkMode
              ? "radial-gradient(circle, rgba(237,235,221,0.38) 0%, rgba(129,1,0,0.08) 70%)"
              : "radial-gradient(circle, rgba(255,248,236,0.45) 0%, rgba(99,0,0,0) 70%)",
          }}
        />

        {/* Floating Parallax Rosemary & Winter Berry Accents (Positioned clear of labels & copy) */}
        <img
          src="/images/hero_rosemary_cutout.png"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="animate-float-herb-a pointer-events-none select-none absolute top-4 right-[4%] lg:right-[6%] w-20 lg:w-24 z-20 drop-shadow-lg opacity-95"
        />
        <img
          src="/images/hero_rosemary_cutout.png"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="animate-float-herb-b pointer-events-none select-none absolute bottom-22 right-[9%] w-18 lg:w-22 z-20 drop-shadow-xl opacity-90"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-10 pt-10 lg:pt-14 pb-10 lg:pb-12">
          <div className="grid grid-cols-12 items-center gap-4 lg:gap-6 min-h-[450px] lg:min-h-[510px]">
            {/* LEFT EDITORIAL COLUMN (Strictly bounded on Cotton / Noir canvas) */}
            <div className="col-span-5 pr-2 lg:pr-6">
              <div
                className={`flex items-center gap-2 text-xs font-semibold tracking-wide mb-4 ${
                  darkMode ? "text-[#EDEBDD]/85" : "text-[#810100]"
                }`}
              >
                <Snowflake className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Merry Christmas · The Grassfedbeef Specials</span>
              </div>

              <div key={activePkg.id} className="animate-fade-in">
                <h1 className="font-display text-4xl md:text-5xl lg:text-[62px] font-bold leading-[0.98] tracking-tight mb-3">
                  <span className="block">{activeMeta.shortTitleTop}</span>
                  <span
                    className={`block italic font-normal text-3xl md:text-4xl lg:text-5xl mt-1 ${
                      darkMode ? "text-[#EDEBDD]/90" : "text-[#810100]"
                    }`}
                  >
                    {activeMeta.shortTitleAccent}
                  </span>
                </h1>

                {/* Live Active Share Pricing Metric Row */}
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 mb-4">
                  <span className="font-mono tabular-nums text-2xl lg:text-3xl font-bold">
                    ${activePkg.salePrice.toLocaleString("en-US")}
                  </span>
                  <span className="text-xs font-semibold opacity-65">
                    {activePkg.taxNote || "+ Tax"}
                  </span>
                  <span aria-hidden="true" className="opacity-35">·</span>
                  <span className="font-mono tabular-nums text-xs lg:text-sm font-semibold opacity-80">
                    {activePkg.weightLbs} lbs ({activePkg.pricePerLbLabel})
                  </span>
                  {savings > 0 && (
                    <span
                      className={`font-mono tabular-nums text-xs font-bold ${
                        darkMode ? "text-[#EDEBDD]" : "text-[#810100]"
                      }`}
                    >
                      · Save ${savings.toLocaleString()}
                    </span>
                  )}
                </div>

                <p
                  className={`text-xs lg:text-sm leading-relaxed max-w-md mb-6 ${
                    darkMode ? "text-[#EDEBDD]/78" : "text-[#1B1717]/75"
                  }`}
                >
                  {activeMeta.cutsSummary}. 100% grass-fed &amp; finished on our Sulphur Rock, Arkansas ranch—dry-aged {activePkg.agingDays} days for your Christmas table.
                </p>
              </div>

              {/* Sharp Authoritative CTAs */}
              <div className="flex flex-wrap items-center gap-3 mb-7">
                <button
                  type="button"
                  onClick={onShopNow}
                  className="inline-flex items-center justify-center gap-2.5 px-6 lg:px-7 min-h-[48px] bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] text-xs lg:text-sm font-semibold rounded-full transition-colors cursor-pointer whitespace-nowrap shadow-lg shadow-[#1B1717]/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#810100]"
                >
                  <span>Shop Christmas Specials</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={onFreezerCalc}
                  className={`inline-flex items-center justify-center px-5 min-h-[48px] rounded-full text-xs lg:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    darkMode
                      ? "border-[#EDEBDD]/25 text-[#EDEBDD] hover:bg-[#EDEBDD]/10"
                      : "border-[#1B1717]/20 text-[#1B1717] hover:bg-[#1B1717]/6"
                  }`}
                >
                  Freezer Planner
                </button>
              </div>

              {/* Direct Interactive Share Selector Strip */}
              <div>
                <span
                  className={`text-[11px] font-semibold block mb-2 ${
                    darkMode ? "text-[#EDEBDD]/55" : "text-[#1B1717]/55"
                  }`}
                >
                  Select a section of the cow to preview share:
                </span>
                <div
                  role="tablist"
                  aria-label="Select beef share section on cow"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {SHARE_HERO_STATES.map((state, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={state.packageId}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => selectShare(idx)}
                        className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold transition-all cursor-pointer ${
                          isSelected
                            ? darkMode
                              ? "bg-[#810100] text-[#EDEBDD] shadow-sm"
                              : "bg-[#1B1717] text-[#EDEBDD] shadow-sm"
                            : darkMode
                              ? "bg-[#241F1F] text-[#EDEBDD]/70 hover:text-[#EDEBDD] border border-[#EDEBDD]/12"
                              : "bg-[#FAF9F2] text-[#1B1717]/70 hover:text-[#810100] border border-[#1B1717]/10"
                        }`}
                      >
                        {state.selectorLabel.replace(" SHARE", "").replace(" COW", "")}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* CENTER-RIGHT: INTERACTIVE DIVIDED BLACK ANGUS STEER STRADDLING THE SPLIT LINE */}
            <div className="col-span-6 px-2 lg:px-5 relative flex flex-col items-center justify-center">
              {/* Top Section Guide Labels cleanly above the cow's back */}
              <div className="w-full max-w-[560px] grid grid-cols-4 gap-1.5 text-center mb-4 px-1 select-none">
                {[
                  { label: "1/8 · 1/4", targetIdx: activeIndex === 0 ? 1 : 0 },
                  { label: "1/2 SIDE", targetIdx: 2 },
                  { label: "3/4 SHARE", targetIdx: 3 },
                  { label: "WHOLE", targetIdx: 4 },
                ].map((col, colIdx) => {
                  const isLit =
                    (colIdx === 0 && (activeIndex === 0 || activeIndex === 1)) ||
                    (colIdx === 1 && activeIndex === 2) ||
                    (colIdx === 2 && activeIndex === 3) ||
                    (colIdx === 3 && activeIndex === 4);
                  const overRed = colIdx >= 2;
                  return (
                    <button
                      key={col.label}
                      type="button"
                      onClick={() => selectShare(col.targetIdx)}
                      className={`group flex flex-col items-center transition-opacity cursor-pointer ${
                        isLit ? "opacity-100" : "opacity-75 hover:opacity-100"
                      }`}
                    >
                      <span
                        className={`text-[10px] lg:text-[11px] font-mono font-bold tracking-wider uppercase px-2.5 py-1 rounded-full whitespace-nowrap transition-all shadow-xs ${
                          isLit
                            ? overRed
                              ? "bg-[#EDEBDD] text-[#630000] ring-2 ring-[#EDEBDD]/40"
                              : "bg-[#810100] text-[#EDEBDD] ring-2 ring-[#810100]/30"
                            : overRed
                              ? "bg-[#1B1717]/45 text-[#EDEBDD] border border-[#EDEBDD]/20"
                              : darkMode
                                ? "bg-[#241F1F]/90 text-[#EDEBDD] border border-[#EDEBDD]/15"
                                : "bg-[#FAF9F2]/95 text-[#1B1717] border border-[#1B1717]/12"
                        }`}
                      >
                        {col.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Divided Cow Stage (5 spring-animated precision slices of hero_angus_cutout.png) */}
              <div
                className="relative w-full max-w-[560px] aspect-[1003/690] select-none"
                aria-label={`Visual beef share diagram showing ${activePkg.name} highlighted on a Black Angus steer`}
              >
                {/* Soft Grounded Elliptical Hoof Shadow (Zero clipped rectangular box edges!) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2 left-[10%] right-[10%] h-6 rounded-full blur-xl opacity-35"
                  style={{ background: "radial-gradient(ellipse, #1B1717 0%, transparent 72%)" }}
                />
                {/* Crisp Butcher Cut Guide Lines Behind/Across the Divided Sections */}
                {isExploded && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-4 inset-x-0 z-10"
                  >
                    {[26, 50, 74].map((pct) => {
                      const isPrimary = activeMeta.primaryCutPercent === pct;
                      return (
                        <div
                          key={pct}
                          style={{ left: `${pct}%` }}
                          className={`absolute inset-y-0 border-l transition-all duration-300 ${
                            isPrimary
                              ? "border-dashed border-[#EDEBDD] opacity-90 shadow-[0_0_10px_rgba(237,235,221,0.5)]"
                              : "border-dashed border-[#EDEBDD]/30"
                          }`}
                        />
                      );
                    })}
                  </div>
                )}

                {/* 5 Layered Transparent Steer Slices with Organic GPU Wave/Breathing Motion */}
                {COW_SLICE_CLIPS.map((clipPath, sliceIdx) => {
                  const isActiveSlice = activeMeta.activeSlices[sliceIdx];
                  const isHovered = hoveredSlice === sliceIdx;
                  const tx = isExploded ? activeMeta.offsetsX[sliceIdx] : 0;
                  const ty = isExploded ? activeMeta.offsetsY[sliceIdx] + (isHovered ? -4 : 0) : 0;
                  const targetShareIndex =
                    sliceIdx === 0 ? 0 : sliceIdx === 1 ? 1 : sliceIdx === 2 ? 2 : sliceIdx === 3 ? 3 : 4;

                  // When 1/8 is selected, Slice 0 (top half of Q1) floats with its own distinct independent phase
                  const baseWave = COW_SLICE_WAVES[sliceIdx];
                  const waveCfg =
                    sliceIdx === 0 && activeIndex === 0
                      ? { wx: "-5px", wy: "-9px", duration: "4.4s", delay: "-0.5s" }
                      : baseWave;

                  const waveActive = isExploded && !isSettling;
                  const wavePaused = hoveredSlice !== null;

                  return (
                    <div
                      key={sliceIdx}
                      className={`absolute inset-0 pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                        waveActive ? "animate-cow-slice-float" : ""
                      }`}
                      style={
                        {
                          "--wx": waveCfg.wx,
                          "--wy": waveCfg.wy,
                          animationDuration: waveCfg.duration,
                          animationDelay: waveCfg.delay,
                          animationPlayState: wavePaused ? "paused" : "running",
                          transform: waveActive ? undefined : "translate3d(0px, 0px, 0)",
                        } as React.CSSProperties
                      }
                    >
                      <div
                        onClick={() => selectShare(targetShareIndex)}
                        onMouseEnter={() => setHoveredSlice(sliceIdx)}
                        onMouseLeave={() => setHoveredSlice((curr) => (curr === sliceIdx ? null : curr))}
                        style={{
                          clipPath,
                          transform: `translate3d(${tx}px, ${ty}px, 0) scale(${
                            isActiveSlice && isExploded ? 1.015 : 1
                          })`,
                          opacity: !isExploded || isActiveSlice || isHovered ? 1 : 0.36,
                        }}
                        className="absolute inset-0 pointer-events-auto cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                        title={`Click to preview ${SHARE_HERO_STATES[targetShareIndex].selectorLabel}`}
                      >
                        <img
                          src="/images/hero_angus_cutout.png"
                          alt={
                            sliceIdx === 0
                              ? "Grass-fed Black Angus steer divided into purchasable beef share sections"
                              : ""
                          }
                          aria-hidden={sliceIdx !== 0}
                          referrerPolicy="no-referrer"
                          className={`w-full h-full object-contain transition-all duration-300 ${
                            !isExploded || isActiveSlice || isHovered
                              ? "brightness-110 contrast-105"
                              : "grayscale-[25%] brightness-90"
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Controls Under Cow: Explode/Join Toggle */}
              <div className="mt-4 flex items-center justify-center gap-3 z-20">
                <button
                  type="button"
                  onClick={() => {
                    setHoveredSlice(null);
                    setIsExploded((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#1B1717] hover:bg-[#2E2727] text-[#EDEBDD] shadow-md transition-colors cursor-pointer whitespace-nowrap border border-[#EDEBDD]/15"
                >
                  <Layers className="w-3.5 h-3.5 text-[#EDEBDD]" aria-hidden="true" />
                  <span>{isExploded ? "Join Cow Silhouette" : "Divide Beef Sections"}</span>
                </button>
              </div>
            </div>

            {/* FAR-RIGHT EDGE: NUMBERED VERTICAL CAROUSEL SELECTOR (Exact Brother's Pub Motif) */}
            <div className="col-span-1 flex flex-col items-center justify-center text-[#EDEBDD] select-none">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous beef share"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#EDEBDD]/15 transition-colors cursor-pointer mb-2"
              >
                <ChevronUp className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="text-center my-1">
                <span className="font-mono tabular-nums text-xl lg:text-2xl font-bold block leading-none">
                  {activeMeta.indexLabel}
                </span>
                <span className="text-[10px] font-bold tracking-[0.16em] uppercase text-[#EDEBDD]/85 block mt-1.5 whitespace-nowrap">
                  {activeMeta.selectorLabel}
                </span>
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next beef share"
                className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#EDEBDD]/15 transition-colors cursor-pointer mt-2"
              >
                <ChevronDown className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>

        </div>

        {/* Grounded 3-Column Ranch Promise Strip in Cohesive Noir Bar (100% Contrast Across Split) */}
        <div className="relative z-10 bg-[#1B1717] text-[#EDEBDD] border-t border-[#EDEBDD]/12">
          <div className="max-w-7xl mx-auto px-6 lg:px-10 py-5 grid grid-cols-3 gap-6">
            <div className="flex items-start gap-3">
              <Snowflake className="w-4 h-4 shrink-0 mt-0.5 text-[#EDEBDD]" aria-hidden="true" />
              <div>
                <h2 className="text-xs lg:text-sm font-semibold text-[#EDEBDD]">Holiday Share Savings</h2>
                <p className="text-[11px] lg:text-xs text-[#EDEBDD]/75 mt-0.5 leading-snug">
                  From $380 (1/8 share) up to $2,940 for a 500 lb Whole Beef.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#EDEBDD]" aria-hidden="true" />
              <div>
                <h2 className="text-xs lg:text-sm font-semibold text-[#EDEBDD]">100% Grass-Fed &amp; Dry-Aged</h2>
                <p className="text-[11px] lg:text-xs text-[#EDEBDD]/75 mt-0.5 leading-snug">
                  Arkansas pasture-raised Angus dry-aged 14–21 days.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Truck className="w-4 h-4 shrink-0 mt-0.5 text-[#EDEBDD]" aria-hidden="true" />
              <div>
                <h2 className="text-xs lg:text-sm font-semibold text-[#EDEBDD]">
                  Free Insulated Winter Delivery
                </h2>
                <p className="text-[11px] lg:text-xs text-[#EDEBDD]/75 mt-0.5 leading-snug">
                  Vacuum-sealed cuts shipped frozen in dry-ice coolers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
