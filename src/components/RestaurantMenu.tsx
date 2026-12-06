import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  ShoppingCart,
  Check,
  Plus,
  Minus,
  X,
  Search,
  Flame,
  Calculator,
  ArrowRight,
  ArrowLeft,
  Snowflake,
  Heart,
  LayoutGrid,
  Beef,
  Award,
  SlidersHorizontal,
} from "lucide-react";
import { BEEF_PACKAGES, CUT_VISUALS, DEFAULT_CUT_VISUAL, getCutId } from "../data";
import { BeefPackage } from "../types";

interface CutDetails {
  nutrients: string[];
  cookingTips: string[];
  bestMood: string;
  howToStore: string;
}

const getCutDetails = (cutName: string): CutDetails => {
  const lower = cutName.toLowerCase();

  let nutrients = ["26g Protein", "14g Fat", "220 kcal", "15% DV Iron", "30% DV Zinc", "35% DV B12"];
  let cookingTips = [
    "Pat dry with paper towels before seasoning to ensure a caramelized crust.",
    "Preheat your cast iron skillet or hot grill to high heat.",
    "Baste with butter, garlic cloves, and fresh rosemary or thyme in the final minutes.",
    "Rest for 8–10 minutes under loose foil before slicing to preserve rich pasture juices.",
  ];
  let bestMood =
    "A warm candlelit holiday dinner at home, celebrating with family and a robust red wine.";
  let howToStore =
    "Keep sealed in original thick vacuum film at 0°F or below for up to 12 months. Thaw slowly in the refrigerator for 24 hours.";

  if (lower.includes("ribeye")) {
    nutrients = ["24g Protein", "22g Fat", "291 kcal", "12% DV Iron", "25% DV Zinc", "35% DV B12"];
    cookingTips = [
      "Due to rich marbling, watch for grill flare-ups.",
      "Cast iron skillet searing builds a deep golden crust.",
      "Cook to Medium-Rare (130°F–135°F) so the savory ribeye marbling renders cleanly.",
      "Rest 10 minutes; slice against the grain for tenderness.",
    ];
    bestMood =
      "A celebratory Christmas Eve steak dinner or an indulgent holiday feast with loved ones.";
  } else if (lower.includes("filet") || lower.includes("tenderloin")) {
    nutrients = ["28g Protein", "8g Fat", "185 kcal", "18% DV Iron", "35% DV Zinc", "40% DV B12"];
    cookingTips = [
      "Filet mignon is naturally lean; avoid overcooking.",
      "Quick high-heat pan sear with generous garlic-herb butter basting.",
      "Cook to Rare or Medium-Rare (125°F–130°F).",
      "Serve with a red wine reduction or compound herb butter.",
    ];
    bestMood = "An intimate Christmas table centerpiece by the fireplace.";
  } else if (lower.includes("strip") || lower.includes("ny strip") || lower.includes("new york")) {
    nutrients = ["25g Protein", "14g Fat", "220 kcal", "15% DV Iron", "30% DV Zinc", "30% DV B12"];
    cookingTips = [
      "Sear the fat cap first to render natural beef flavor into the pan.",
      "Cook to Medium-Rare and rest 8 minutes.",
      "Season simply with coarse sea salt and freshly cracked black pepper.",
    ];
    bestMood = "Classic steakhouse evening with roasted root vegetables and winter greens.";
  } else if (lower.includes("sirloin")) {
    nutrients = ["26g Protein", "6g Fat", "180 kcal", "16% DV Iron", "35% DV Zinc", "25% DV B12"];
    cookingTips = [
      "Sirloin is lean and deeply beefy—keep to Medium-Rare.",
      "Ideal for quick high-heat searing, stir-frys, or holiday skewers.",
      "A brief citrus or herb marinade enhances tenderness.",
    ];
    bestMood = "A hearty weeknight family supper or clean high-protein meal.";
  } else if (lower.includes("brisket")) {
    nutrients = ["22g Protein", "24g Fat", "340 kcal", "14% DV Iron", "40% DV Zinc", "45% DV B12"];
    cookingTips = [
      "Never rush a brisket—low-and-slow heat transforms its rich collagen.",
      "Smoke over oak or hickory at 225°F for 10–14 hours to ~203°F internal.",
      "Wrap in butcher paper once bark sets (~165°F) to preserve moisture.",
      "Rest in an insulated cooler for at least 2 hours before slicing.",
    ];
    bestMood = "A full-house holiday gathering where everyone returns for seconds.";
  } else if (lower.includes("roast") || lower.includes("rump") || lower.includes("chuck")) {
    nutrients = ["26g Protein", "16g Fat", "280 kcal", "18% DV Iron", "45% DV Zinc", "50% DV B12"];
    cookingTips = [
      "Sear all sides in a heavy Dutch oven first for deep flavor.",
      "Braise in beef stock, red wine, herbs, and winter root vegetables at 300°F for 3–4 hours.",
      "Cook until the roast shreds effortlessly with a fork.",
    ];
    bestMood =
      "A cozy December Sunday while the house fills with the aroma of slow-braised winter pot roast.";
  } else if (lower.includes("ground") || lower.includes("burger")) {
    nutrients = ["21g Protein", "17g Fat", "287 kcal", "15% DV Iron", "32% DV Zinc", "30% DV B12"];
    cookingTips = [
      "Shape patties gently without overworking the beef.",
      "Sear in a hot cast-iron skillet for a crisp smash-burger crust.",
      "Season generously right before hitting the heat.",
    ];
    bestMood = "Effortless family dinners, hearty winter chili, or Friday night burgers.";
  } else if (lower.includes("ribs") || lower.includes("short rib")) {
    nutrients = ["20g Protein", "26g Fat", "350 kcal", "14% DV Iron", "35% DV Zinc", "40% DV B12"];
    cookingTips = [
      "Sear bone-in blocks in a Dutch oven, then slow-braise in red wine and aromatics for 3 hours.",
      "Glaze with reduced braising jus until the bone slips out cleanly.",
    ];
    bestMood = "An unforgettable winter dinner party centerpiece over creamy mashed potatoes.";
  } else if (
    lower.includes("fajita") ||
    lower.includes("stew") ||
    lower.includes("tips") ||
    lower.includes("skirt") ||
    lower.includes("flank")
  ) {
    nutrients = ["24g Protein", "10g Fat", "170 kcal", "14% DV Iron", "28% DV Zinc", "30% DV B12"];
    cookingTips = [
      "Slice thinly against the grain at a 45-degree angle.",
      "Sear on high heat for 2–3 minutes per side for tender strips, or simmer low for winter stews.",
    ];
    bestMood = "Quick sizzling weeknight skillets or rich winter beef stew.";
  }

  return { nutrients, cookingTips, bestMood, howToStore };
};

interface BulkBeefShopProps {
  onAddToCart: (packageId: string) => void;
  onUpdateCartQty: (packageId: string, qty: number) => void;
  cartItems: { packageId: string; quantity: number }[];
  darkMode?: boolean;
  onOpenPlanner?: () => void;
}

type TierFilter = "all" | "starter" | "family" | "reserve";

export default function RestaurantMenu({
  onAddToCart,
  onUpdateCartQty,
  cartItems,
  darkMode = false,
  onOpenPlanner,
}: BulkBeefShopProps) {
  const [selectedPkg, setSelectedPkg] = useState<BeefPackage | null>(null);
  const [selectedCut, setSelectedCut] = useState<{
    name: string;
    amount: string;
    category: string;
  } | null>(null);
  const [tierFilter, setTierFilter] = useState<TierFilter>("all");
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("ranch_favorite_shares");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Cut gallery filters inside package detail view
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "steak" | "roast" | "slow-cook" | "ground">(
    "all"
  );

  useEffect(() => {
    try {
      localStorage.setItem("ranch_favorite_shares", JSON.stringify(favorites));
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, [favorites]);

  const toggleFavorite = (packageId: string) => {
    setFavorites((prev) =>
      prev.includes(packageId) ? prev.filter((id) => id !== packageId) : [...prev, packageId]
    );
  };

  const getCartQty = (packageId: string) => {
    const item = cartItems.find((i) => i.packageId === packageId);
    return item ? item.quantity : 0;
  };

  const openPackageDetail = (pkg: BeefPackage) => {
    setSelectedPkg(pkg);
    setSearchQuery("");
    setActiveTab("all");
  };

  // In "All" mode, split cleanly: Top circular-plate cards (1/8, 1/4, 1/2) + Bottom underlined "Christmas Specials" horizontal cards (3/4 & Whole)
  // In filtered modes, show all matching packages in the primary circular-plate grid
  const primaryCards =
    tierFilter === "all"
      ? BEEF_PACKAGES.filter((p) => p.sizeTier === "starter" || p.sizeTier === "family")
      : BEEF_PACKAGES.filter((p) => p.sizeTier === tierFilter);

  const specialCards =
    tierFilter === "all" ? BEEF_PACKAGES.filter((p) => p.sizeTier === "reserve") : [];

  const categoryTiles: {
    id: TierFilter;
    label: string;
    shortLabel: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "all", label: "All Shares", shortLabel: "All", icon: LayoutGrid },
    { id: "starter", label: "1/8 & 1/4 Shares", shortLabel: "1/8–1/4", icon: Beef },
    { id: "family", label: "1/2 Family Share", shortLabel: "1/2 Share", icon: Flame },
    { id: "reserve", label: "3/4 & Whole Cow", shortLabel: "3/4–Whole", icon: Award },
  ];

  return (
    <section
      id="shop"
      className={`scroll-mt-28 md:scroll-mt-20 py-12 sm:py-18 transition-colors duration-300 ${
        darkMode ? "bg-[#1B1717] text-[#EDEBDD]" : "bg-[#EDEBDD] text-[#1B1717]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Menu Heading + Rounded-Square Category Icon Tiles (Reference Architecture) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 sm:mb-16">
          <div className="max-w-xl">
            <div
              className={`flex items-center gap-2 text-xs sm:text-sm font-semibold tracking-wide mb-2 ${
                darkMode ? "text-[#EDEBDD]/80" : "text-[#810100]"
              }`}
            >
              <Snowflake className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>The Grassfedbeef Specials · Christmas Season Menu</span>
            </div>
            <h2
              className="font-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.06]"
              style={{ textWrap: "balance" }}
            >
              Holiday Beef Shares
            </h2>
            <p
              className={`text-sm sm:text-base mt-2.5 leading-relaxed ${
                darkMode ? "text-[#EDEBDD]/70" : "text-[#1B1717]/70"
              }`}
            >
              Dry-aged 14–21 days on our Arkansas ranch. Tap any share to explore every cut inside or add directly to your holiday cart.
            </p>
          </div>

          {/* 4 Iconic Rounded-Square Category Filter Tiles */}
          <div
            role="group"
            aria-label="Filter beef shares by category"
            className="grid grid-cols-4 sm:flex items-center gap-3 sm:gap-4"
          >
            {categoryTiles.map((tile) => {
              const Icon = tile.icon;
              const active = tierFilter === tile.id;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => setTierFilter(tile.id)}
                  aria-pressed={active}
                  className="flex flex-col items-center gap-2 group cursor-pointer focus-visible:outline-none"
                >
                  <span
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                      active
                        ? darkMode
                          ? "bg-[#810100] text-[#EDEBDD] shadow-lg shadow-[#810100]/30 scale-[1.03]"
                          : "bg-[#1B1717] text-[#EDEBDD] shadow-lg shadow-[#1B1717]/20 scale-[1.03]"
                        : darkMode
                          ? "bg-[#241F1F] text-[#EDEBDD]/75 border border-[#EDEBDD]/10 group-hover:border-[#EDEBDD]/30 group-hover:text-[#EDEBDD]"
                          : "bg-[#FAF9F2] text-[#1B1717]/75 border border-[#1B1717]/8 shadow-xs group-hover:bg-white group-hover:text-[#810100]"
                    }`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <span
                    className={`text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? darkMode
                          ? "text-[#EDEBDD]"
                          : "text-[#810100]"
                        : darkMode
                          ? "text-[#EDEBDD]/60 group-hover:text-[#EDEBDD]"
                          : "text-[#1B1717]/65 group-hover:text-[#1B1717]"
                    }`}
                  >
                    {tile.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Primary Grid: Overhanging Circular Plate Cards (2-col on mobile, 3-col on desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-16 sm:gap-x-7 sm:gap-y-20 pt-10 sm:pt-14">
          {primaryCards.map((pkg, idx) => {
            const qty = getCartQty(pkg.id);
            const isFav = favorites.includes(pkg.id);
            const hasDiscount = pkg.regularPrice > pkg.salePrice;
            const savings = pkg.regularPrice - pkg.salePrice;
            const shortName = pkg.name.split(" (")[0];
            // On mobile 2-col view when 3 cards render, let the 3rd Best Seller card span full width so rows stay balanced
            const spanClass =
              primaryCards.length === 3 && idx === 2 ? "col-span-2 lg:col-span-1" : "";

            return (
              <article
                key={pkg.id}
                className={`relative rounded-[28px] pt-16 sm:pt-24 px-4 pb-4 sm:px-6 sm:pb-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 group ${spanClass} ${
                  pkg.isPopular
                    ? darkMode
                      ? "bg-[#241F1F] border border-[#810100]/65 shadow-xl shadow-black/30"
                      : "bg-[#FAF9F2] border border-[#810100]/30 shadow-md shadow-[#1B1717]/8"
                    : darkMode
                      ? "bg-[#241F1F] border border-[#EDEBDD]/10 shadow-lg shadow-black/25 hover:border-[#EDEBDD]/25"
                      : "bg-[#FAF9F2] border border-[#1B1717]/8 shadow-sm shadow-[#1B1717]/6 hover:shadow-md"
                }`}
              >
                {/* Signature Overhanging Circular Plate Photo */}
                <button
                  type="button"
                  onClick={() => openPackageDetail(pkg)}
                  aria-label={`Inspect ${shortName} cuts and details`}
                  className="absolute -top-12 sm:-top-16 left-1/2 -translate-x-1/2 w-28 h-28 sm:w-40 sm:h-40 rounded-full overflow-hidden ring-4 ring-[#EDEBDD] dark:ring-[#1B1717] shadow-xl shadow-[#1B1717]/25 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#810100]"
                >
                  <img
                    src={pkg.imageUrl}
                    alt={pkg.name}
                    className="w-full h-full object-cover scale-[1.05] group-hover:scale-110 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </button>

                {/* Card Copy — Clicking opens Circular Detail View */}
                <div className="pt-2 sm:pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] sm:text-xs mb-1.5">
                    <span
                      className={`font-semibold ${
                        pkg.isPopular
                          ? "text-[#810100] dark:text-[#EDEBDD]"
                          : darkMode
                            ? "text-[#EDEBDD]/70"
                            : "text-[#630000]"
                      }`}
                    >
                      {pkg.seasonalTag || "Christmas Special"}
                    </span>
                    {hasDiscount && (
                      <span
                        className={`font-mono tabular-nums font-semibold ${
                          darkMode ? "text-[#EDEBDD]/85" : "text-[#810100]"
                        }`}
                      >
                        Save ${savings.toLocaleString()}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openPackageDetail(pkg)}
                    className="text-left w-full cursor-pointer group/title"
                  >
                    <h3 className="font-display text-xl sm:text-[26px] font-bold leading-tight group-hover/title:text-[#810100] dark:group-hover/title:text-white transition-colors">
                      {shortName}
                    </h3>
                    <p
                      className={`text-xs sm:text-sm mt-1 leading-snug ${
                        darkMode ? "text-[#EDEBDD]/65" : "text-[#1B1717]/65"
                      }`}
                    >
                      {pkg.weightLbs} lbs · {pkg.pricePerLbLabel || "Bulk Rate"}
                    </p>
                    <p
                      className={`hidden sm:block text-xs mt-2.5 leading-relaxed line-clamp-2 ${
                        darkMode ? "text-[#EDEBDD]/75" : "text-[#1B1717]/70"
                      }`}
                    >
                      {pkg.description}
                    </p>
                  </button>
                </div>

                {/* Card Footer: Price + Heart Favorite + Quick Add */}
                <div className="mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-current/8 flex items-end justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-1 flex-wrap">
                      <span
                        className={`font-mono tabular-nums text-lg sm:text-2xl font-bold ${
                          darkMode ? "text-[#EDEBDD]" : "text-[#1B1717]"
                        }`}
                      >
                        ${pkg.salePrice.toLocaleString("en-US", { minimumFractionDigits: 0 })}
                      </span>
                      <span className="text-[10px] sm:text-xs opacity-60">
                        {pkg.taxNote || "+ Tax"}
                      </span>
                    </div>
                    {hasDiscount && (
                      <span className="font-mono tabular-nums text-[11px] line-through opacity-45 block">
                        ${pkg.regularPrice.toLocaleString("en-US", { minimumFractionDigits: 0 })}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(pkg.id)}
                      aria-label={
                        isFav ? `Remove ${shortName} from favorites` : `Save ${shortName} to favorites`
                      }
                      aria-pressed={isFav}
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                        isFav
                          ? "bg-[#810100]/12 border-[#810100]/40 text-[#810100]"
                          : darkMode
                            ? "border-[#EDEBDD]/15 text-[#EDEBDD]/70 hover:text-[#EDEBDD] hover:border-[#EDEBDD]/35"
                            : "border-[#1B1717]/12 bg-white text-[#1B1717]/70 hover:text-[#810100]"
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${isFav ? "fill-[#810100] text-[#810100]" : ""}`}
                        aria-hidden="true"
                      />
                    </button>

                    {qty > 0 ? (
                      <div
                        className={`inline-flex items-center rounded-full border overflow-hidden h-9 sm:h-10 ${
                          darkMode
                            ? "bg-[#1B1717] border-[#810100]"
                            : "bg-[#1B1717] border-[#1B1717] text-[#EDEBDD]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(pkg.id, qty - 1)}
                          aria-label={`Remove one ${shortName} from cart`}
                          className="w-7 sm:w-8 h-full flex items-center justify-center hover:bg-white/10 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <span className="px-1 font-mono tabular-nums text-xs font-bold">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateCartQty(pkg.id, qty + 1)}
                          aria-label={`Add one more ${shortName} to cart`}
                          className="w-7 sm:w-8 h-full flex items-center justify-center hover:bg-white/10 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddToCart(pkg.id)}
                        aria-label={`Add ${shortName} to cart`}
                        className={`w-9 h-9 sm:w-auto sm:h-10 sm:px-4 rounded-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          pkg.isPopular
                            ? "bg-[#810100] hover:bg-[#630000] text-[#EDEBDD]"
                            : darkMode
                              ? "bg-[#810100] hover:bg-[#630000] text-[#EDEBDD]"
                              : "bg-[#1B1717] hover:bg-[#810100] text-[#EDEBDD]"
                        }`}
                      >
                        <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span className="hidden sm:inline">Add</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Underlined "Christmas Specials" Horizontal Overhanging-Circle Section (Reference Match) */}
        {specialCards.length > 0 && (
          <div className="mt-14 sm:mt-18">
            <div className="flex items-end justify-between gap-4 mb-7 sm:mb-9">
              <div>
                <h3
                  className={`text-xl sm:text-2xl font-bold inline-block pb-1 border-b-2 ${
                    darkMode
                      ? "border-[#810100] text-[#EDEBDD]"
                      : "border-[#1B1717] text-[#1B1717]"
                  }`}
                >
                  Christmas Specials
                </h3>
                <p
                  className={`text-xs sm:text-sm mt-2 ${
                    darkMode ? "text-[#EDEBDD]/65" : "text-[#1B1717]/65"
                  }`}
                >
                  Our grand holiday reserves — the brand-new 3/4 Beef Package &amp; 500 lb Whole Beef
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
              {specialCards.map((pkg) => {
                const qty = getCartQty(pkg.id);
                const isFav = favorites.includes(pkg.id);
                const savings = pkg.regularPrice - pkg.salePrice;
                const shortName = pkg.name.split(" (")[0];

                return (
                  <article
                    key={pkg.id}
                    className="relative pr-4 sm:pr-7 flex items-center group"
                  >
                    {/* Wide Horizontal Rounded Card */}
                    <div
                      className={`w-full rounded-[28px] p-5 sm:p-7 pr-28 sm:pr-44 transition-all duration-200 group-hover:-translate-y-0.5 ${
                        darkMode
                          ? "bg-[#241F1F] border border-[#EDEBDD]/10 shadow-lg shadow-black/25 hover:border-[#810100]/60"
                          : "bg-[#FAF9F2] border border-[#1B1717]/8 shadow-sm shadow-[#1B1717]/6 hover:shadow-md"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs mb-1.5">
                        <span className="font-semibold text-[#810100] dark:text-[#EDEBDD]">
                          {pkg.seasonalTag || "Christmas Special"}
                        </span>
                        <span aria-hidden="true" className="hidden sm:inline opacity-35">·</span>
                        <span className="font-mono tabular-nums font-semibold text-[#630000] dark:text-[#EDEBDD]/80">
                          Save ${savings.toLocaleString()}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => openPackageDetail(pkg)}
                        className="text-left block w-full cursor-pointer group/stitle"
                      >
                        <h4 className="font-display text-2xl sm:text-3xl font-bold leading-tight group-hover/stitle:text-[#810100] dark:group-hover/stitle:text-white transition-colors">
                          {shortName}
                        </h4>
                        <p
                          className={`text-xs sm:text-sm mt-1.5 leading-relaxed ${
                            darkMode ? "text-[#EDEBDD]/70" : "text-[#1B1717]/70"
                          }`}
                        >
                          {pkg.weightLbs} lbs · {pkg.pricePerLbLabel} · {pkg.agingDays}d dry-aged
                        </p>
                      </button>

                      <div className="mt-4 sm:mt-5 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold">
                              ${pkg.salePrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                            </span>
                            <span className="text-xs opacity-60">{pkg.taxNote || "+ Tax"}</span>
                          </div>
                          <span className="font-mono tabular-nums text-xs line-through opacity-45 block">
                            Reg. ${pkg.regularPrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleFavorite(pkg.id)}
                            aria-label={
                              isFav
                                ? `Remove ${shortName} from favorites`
                                : `Save ${shortName} to favorites`
                            }
                            aria-pressed={isFav}
                            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                              isFav
                                ? "bg-[#810100]/12 border-[#810100]/40 text-[#810100]"
                                : darkMode
                                  ? "border-[#EDEBDD]/15 text-[#EDEBDD]/70 hover:text-[#EDEBDD]"
                                  : "border-[#1B1717]/12 bg-white text-[#1B1717]/70 hover:text-[#810100]"
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 ${isFav ? "fill-[#810100] text-[#810100]" : ""}`}
                              aria-hidden="true"
                            />
                          </button>

                          {qty > 0 ? (
                            <div className="inline-flex items-center rounded-full bg-[#1B1717] dark:bg-[#810100] text-[#EDEBDD] h-9 overflow-hidden">
                              <button
                                type="button"
                                onClick={() => onUpdateCartQty(pkg.id, qty - 1)}
                                aria-label={`Remove one ${shortName} from cart`}
                                className="w-8 h-full flex items-center justify-center hover:bg-white/10 cursor-pointer"
                              >
                                <Minus className="w-3 h-3" aria-hidden="true" />
                              </button>
                              <span className="px-1.5 font-mono tabular-nums text-xs font-bold">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateCartQty(pkg.id, qty + 1)}
                                aria-label={`Add one more ${shortName} to cart`}
                                className="w-8 h-full flex items-center justify-center hover:bg-white/10 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" aria-hidden="true" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onAddToCart(pkg.id)}
                              aria-label={`Add ${shortName} to cart`}
                              className="inline-flex items-center gap-1.5 pl-4 pr-2 h-9 rounded-l-xl rounded-r-full bg-[#1B1717] hover:bg-[#810100] dark:bg-[#810100] dark:hover:bg-[#630000] text-[#EDEBDD] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <span>Add</span>
                              <span className="w-6 h-6 rounded-full bg-[#EDEBDD] text-[#1B1717] flex items-center justify-center">
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Signature Right-Edge Overhanging Circular Beef Platter */}
                    <button
                      type="button"
                      onClick={() => openPackageDetail(pkg)}
                      aria-label={`Inspect ${shortName} cuts and details`}
                      className="absolute right-0 top-1/2 -translate-y-1/2 w-28 h-28 sm:w-40 sm:h-40 rounded-full overflow-hidden ring-4 ring-[#EDEBDD] dark:ring-[#1B1717] shadow-xl shadow-[#1B1717]/30 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#810100]"
                    >
                      <img
                        src={pkg.imageUrl}
                        alt={pkg.name}
                        className="w-full h-full object-cover scale-[1.05] group-hover:scale-110 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Compact Maroon Holiday Sizing Guide Banner */}
        <div className="mt-12 sm:mt-14 rounded-[28px] bg-[#630000] text-[#EDEBDD] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#EDEBDD]/85">
              <Snowflake className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Holiday Freezer Sizing Guide</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold">
              Not Sure Which Beef Share Fits Your Freezer?
            </h3>
            <p className="text-xs sm:text-sm text-[#EDEBDD]/80 leading-relaxed">
              1/8 (~2.2 cu ft) · 1/4 (~4.5 cu ft) · 1/2 (~9.0 cu ft) · 3/4 (~13.5 cu ft) · Whole (~18.0 cu ft). Free insulated dry-ice winter shipping included on every share.
            </p>
          </div>
          {onOpenPlanner && (
            <button
              type="button"
              onClick={onOpenPlanner}
              className="inline-flex items-center justify-center gap-2 px-6 min-h-[48px] rounded-full bg-[#EDEBDD] hover:bg-white text-[#1B1717] text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Calculator className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Open Freezer Space Planner</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>

        <p
          className={`text-center mt-8 text-xs sm:text-sm ${
            darkMode ? "text-[#EDEBDD]/55" : "text-[#1B1717]/60"
          }`}
        >
          Free insulated winter freezer-box shipping included on all bulk shares · All prices listed plus applicable tax.
        </p>

        {/* --- SIGNATURE CIRCULAR-HERO PACKAGE DETAIL SHEET (Portaled above sticky header) --- */}
        {selectedPkg &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${selectedPkg.name} details`}
              className={`fixed inset-0 z-[70] flex flex-col overflow-y-auto transition-colors duration-300 animate-fade-in ${
                darkMode ? "bg-[#1B1717] text-[#EDEBDD]" : "bg-[#EDEBDD] text-[#1B1717]"
              }`}
            >
            {/* Top Bar with Back Arrow (Matches Reference Detail Screen) */}
            <header
              className={`sticky top-0 z-20 px-4 sm:px-8 h-16 border-b backdrop-blur-md flex items-center justify-between gap-4 ${
                darkMode
                  ? "bg-[#1B1717]/95 border-[#EDEBDD]/10"
                  : "bg-[#EDEBDD]/95 border-[#1B1717]/10"
              }`}
            >
              <button
                type="button"
                onClick={() => setSelectedPkg(null)}
                aria-label="Back to holiday beef menu"
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  darkMode ? "hover:bg-[#EDEBDD]/10" : "hover:bg-[#1B1717]/8"
                }`}
              >
                <ArrowLeft className="w-5 h-5" aria-hidden="true" />
              </button>

              <div className="text-center min-w-0">
                <span className="text-xs font-semibold text-[#810100] dark:text-[#EDEBDD]/80 block truncate">
                  {selectedPkg.seasonalTag || "Christmas Special"} · {selectedPkg.weightLbs} lbs
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById("cuts-breakdown-section");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }}
                aria-label="Jump to included cuts"
                className={`inline-flex items-center gap-1.5 px-3 h-10 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  darkMode
                    ? "border-[#EDEBDD]/15 hover:bg-[#EDEBDD]/10"
                    : "border-[#1B1717]/12 bg-[#FAF9F2] hover:bg-white"
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{selectedPkg.contents.length} Cuts</span>
              </button>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-32 flex-1 w-full">
              {/* Centered Large Circular Showcase Hero (Exact Reference Focal Point) */}
              <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-12">
                <div className="relative mb-7">
                  <div
                    className="absolute inset-0 rounded-full blur-2xl opacity-25 scale-95 pointer-events-none"
                    style={{ backgroundColor: "#810100" }}
                  />
                  <div className="relative w-56 h-56 sm:w-72 sm:h-72 rounded-full overflow-hidden ring-8 ring-[#FAF9F2] dark:ring-[#241F1F] shadow-2xl shadow-[#1B1717]/35">
                    <img
                      src={selectedPkg.imageUrl}
                      alt={selectedPkg.name}
                      className="w-full h-full object-cover scale-[1.05]"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>

                <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
                  {selectedPkg.name.split(" (")[0]}
                </h2>

                <div
                  className={`flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-sm mt-2 ${
                    darkMode ? "text-[#EDEBDD]/70" : "text-[#1B1717]/70"
                  }`}
                >
                  <span className="font-mono tabular-nums font-semibold">
                    ~{selectedPkg.weightLbs} lbs
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedPkg.agingDays}d Dry Aged</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-[#810100] dark:text-[#EDEBDD] font-semibold">
                    {selectedPkg.pricePerLbLabel}
                  </span>
                </div>

                <p
                  className={`text-sm sm:text-base leading-relaxed mt-4 ${
                    darkMode ? "text-[#EDEBDD]/80" : "text-[#1B1717]/75"
                  }`}
                >
                  {selectedPkg.description}
                </p>

                {/* Highlights Strip */}
                <ul className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full text-left">
                  {selectedPkg.features.slice(0, 3).map((feature, idx) => (
                    <li
                      key={idx}
                      className={`rounded-2xl p-3.5 text-xs leading-relaxed flex items-start gap-2 border ${
                        darkMode
                          ? "bg-[#241F1F] border-[#EDEBDD]/10 text-[#EDEBDD]/85"
                          : "bg-[#FAF9F2] border-[#1B1717]/8 text-[#1B1717]/80"
                      }`}
                    >
                      <Check
                        className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#810100] dark:text-[#EDEBDD]"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Included Cuts Breakdown Section */}
              <div id="cuts-breakdown-section" className="pt-6 border-t border-current/10">
                <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mb-6">
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold">
                      Included Harvest Cuts ({selectedPkg.contents.length})
                    </h3>
                    <p className="text-xs sm:text-sm opacity-65 mt-0.5">
                      Tap any cut for nutrition, cooking tips, or to add an extra single cut.
                    </p>
                  </div>

                  <div className="relative flex-1 max-w-sm">
                    <Search
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 opacity-45"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      aria-label="Search cuts in this package"
                      placeholder="Search steaks, roasts, brisket..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className={`w-full pl-10 pr-10 py-2.5 min-h-[44px] text-sm rounded-full border focus:outline-none transition-colors ${
                        darkMode
                          ? "bg-[#241F1F] border-[#EDEBDD]/15 focus:border-[#810100] text-[#EDEBDD] placeholder-[#EDEBDD]/40"
                          : "bg-[#FAF9F2] border-[#1B1717]/12 focus:border-[#810100] text-[#1B1717] placeholder-[#1B1717]/45"
                      }`}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery("")}
                        aria-label="Clear cut search"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 opacity-60 hover:opacity-100 cursor-pointer"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Cut Category Tabs */}
                <div className="flex flex-wrap gap-2 mb-7">
                  {(["all", "steak", "roast", "slow-cook", "ground"] as const).map((tab) => {
                    const isActive = activeTab === tab;
                    const label =
                      tab === "all"
                        ? "All Cuts"
                        : tab === "slow-cook"
                          ? "Slow Cook"
                          : `${tab.charAt(0).toUpperCase() + tab.slice(1)}s`;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                          isActive
                            ? "bg-[#1B1717] dark:bg-[#810100] text-[#EDEBDD] border-transparent"
                            : darkMode
                              ? "bg-[#241F1F] border-[#EDEBDD]/12 text-[#EDEBDD]/75 hover:border-[#EDEBDD]/30"
                              : "bg-[#FAF9F2] border-[#1B1717]/10 text-[#1B1717]/75 hover:border-[#810100]/40"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Cuts Grid */}
                {(() => {
                  const filteredCuts = selectedPkg.contents.filter((cut) => {
                    const queryMatches = cut.name.toLowerCase().includes(searchQuery.toLowerCase());
                    const visual = CUT_VISUALS[cut.name] || DEFAULT_CUT_VISUAL;
                    const tabMatches = activeTab === "all" || visual.category === activeTab;
                    return queryMatches && tabMatches;
                  });

                  if (filteredCuts.length === 0) {
                    return (
                      <div
                        className={`rounded-3xl border p-12 text-center ${
                          darkMode
                            ? "bg-[#241F1F] border-[#EDEBDD]/10"
                            : "bg-[#FAF9F2] border-[#1B1717]/10"
                        }`}
                      >
                        <p className="text-sm opacity-70">No cuts match your search filter.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {filteredCuts.map((cut, idx) => {
                        const visual = CUT_VISUALS[cut.name] || DEFAULT_CUT_VISUAL;
                        const cutId = getCutId(cut.name);
                        const cutItem = cartItems.find((item) => item.packageId === cutId);
                        const cutQty = cutItem ? cutItem.quantity : 0;

                        return (
                          <div
                            key={idx}
                            className={`rounded-3xl border overflow-hidden flex flex-col justify-between transition-all ${
                              darkMode
                                ? "bg-[#241F1F] border-[#EDEBDD]/10 hover:border-[#EDEBDD]/25"
                                : "bg-[#FAF9F2] border-[#1B1717]/10 hover:border-[#810100]/35"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedCut({
                                  name: cut.name,
                                  amount: cut.amount,
                                  category: visual.category,
                                })
                              }
                              className="w-full text-left block group cursor-pointer"
                            >
                              <div className="aspect-[16/10] w-full overflow-hidden relative bg-[#1B1717]/10">
                                <img
                                  src={visual.image}
                                  alt={cut.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1B1717]/85 to-transparent" />
                                <span className="absolute bottom-3 left-3.5 font-mono tabular-nums text-xs font-semibold text-[#EDEBDD]">
                                  Allocation: {cut.amount}
                                </span>
                              </div>

                              <div className="p-4 pb-3">
                                <div className="flex items-start justify-between gap-2 mb-1">
                                  <h4 className="font-display text-xl font-bold leading-snug group-hover:text-[#810100] dark:group-hover:text-white transition-colors">
                                    {cut.name}
                                  </h4>
                                  <span className="font-mono tabular-nums text-xs font-semibold text-[#810100] dark:text-[#EDEBDD] shrink-0">
                                    {visual.price.split(" ")[0]}
                                  </span>
                                </div>
                                <p className="text-xs opacity-65 leading-relaxed line-clamp-2">
                                  {visual.desc}
                                </p>
                              </div>
                            </button>

                            <div className="px-4 py-3 border-t border-current/8 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedCut({
                                    name: cut.name,
                                    amount: cut.amount,
                                    category: visual.category,
                                  })
                                }
                                className="text-xs font-semibold text-[#810100] dark:text-[#EDEBDD] hover:underline cursor-pointer"
                              >
                                Cooking &amp; Nutrition
                              </button>

                              {cutQty > 0 ? (
                                <div className="inline-flex items-center rounded-full border border-current/20">
                                  <button
                                    type="button"
                                    onClick={() => onUpdateCartQty(cutId, cutQty - 1)}
                                    aria-label={`Remove one ${cut.name}`}
                                    className="w-8 h-8 flex items-center justify-center hover:bg-current/10 cursor-pointer"
                                  >
                                    <Minus className="w-3 h-3" aria-hidden="true" />
                                  </button>
                                  <span className="px-2 font-mono tabular-nums text-xs font-bold">
                                    {cutQty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => onUpdateCartQty(cutId, cutQty + 1)}
                                    aria-label={`Add one ${cut.name}`}
                                    className="w-8 h-8 flex items-center justify-center hover:bg-current/10 cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" aria-hidden="true" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => onAddToCart(cutId)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#1B1717] hover:bg-[#810100] dark:bg-[#810100] dark:hover:bg-[#630000] text-[#EDEBDD] transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  <ShoppingCart className="w-3 h-3" aria-hidden="true" />
                                  <span>Add Cut</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </main>

            {/* Sticky Bottom Purchase Bar (Exact Match to Right Screen of Reference) */}
            <div
              className={`fixed bottom-0 inset-x-0 z-30 border-t backdrop-blur-md ${
                darkMode
                  ? "bg-[#1B1717]/95 border-[#EDEBDD]/12"
                  : "bg-[#EDEBDD]/95 border-[#1B1717]/10"
              }`}
            >
              <div className="max-w-5xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs opacity-65 block">Total Price</span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono tabular-nums text-2xl sm:text-3xl font-bold">
                      ${selectedPkg.salePrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-xs opacity-65">{selectedPkg.taxNote || "+ Tax"}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleFavorite(selectedPkg.id)}
                    aria-label={
                      favorites.includes(selectedPkg.id)
                        ? `Remove ${selectedPkg.name} from favorites`
                        : `Save ${selectedPkg.name} to favorites`
                    }
                    className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                      favorites.includes(selectedPkg.id)
                        ? "bg-[#810100]/12 border-[#810100]/40 text-[#810100]"
                        : darkMode
                          ? "border-[#EDEBDD]/20 bg-[#241F1F] text-[#EDEBDD]"
                          : "border-[#1B1717]/12 bg-[#FAF9F2] text-[#1B1717]"
                    }`}
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        favorites.includes(selectedPkg.id) ? "fill-[#810100] text-[#810100]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {/* Signature Asymmetric Rounded Add-to-Cart Button with Circular + Icon */}
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(selectedPkg.id);
                      setSelectedPkg(null);
                    }}
                    className="inline-flex items-center gap-3 pl-6 pr-2.5 h-12 rounded-l-2xl rounded-r-full bg-[#1B1717] hover:bg-[#810100] dark:bg-[#810100] dark:hover:bg-[#630000] text-[#EDEBDD] text-sm font-semibold shadow-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Add to Cart</span>
                    <span className="w-8 h-8 rounded-full bg-[#EDEBDD] text-[#1B1717] flex items-center justify-center">
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Cut Detail Sub-Modal */}
            {selectedCut &&
              (() => {
                const visual = CUT_VISUALS[selectedCut.name] || DEFAULT_CUT_VISUAL;
                const details = getCutDetails(selectedCut.name);
                return (
                  <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={`${selectedCut.name} details`}
                    className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-[#1B1717]/80 backdrop-blur-xs animate-fade-in"
                  >
                    <div
                      className={`w-full max-w-2xl rounded-[28px] border flex flex-col md:flex-row shadow-2xl overflow-hidden max-h-[90vh] ${
                        darkMode
                          ? "bg-[#241F1F] border-[#EDEBDD]/15 text-[#EDEBDD]"
                          : "bg-[#FAF9F2] border-[#1B1717]/12 text-[#1B1717]"
                      }`}
                    >
                      <div className="w-full md:w-5/12 aspect-[16/10] md:aspect-auto relative bg-[#1B1717]/20 shrink-0">
                        <img
                          src={visual.image}
                          alt={selectedCut.name}
                          className="absolute inset-0 w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1B1717]/90 via-[#1B1717]/30 to-transparent" />
                        <div className="relative z-10 h-full flex flex-col justify-end p-5 text-[#EDEBDD]">
                          <span className="font-mono text-xs text-[#EDEBDD]/80">
                            Allocation: {selectedCut.amount}
                          </span>
                          <h3 className="font-display text-2xl font-bold mt-1">
                            {selectedCut.name}
                          </h3>
                          <span className="text-xs text-[#EDEBDD]/80 mt-0.5">{visual.price}</span>
                        </div>
                      </div>

                      <div className="w-full md:w-7/12 p-6 overflow-y-auto flex flex-col justify-between gap-5">
                        <div className="space-y-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="text-xs font-semibold opacity-55 block">
                                Tasting Note
                              </span>
                              <p className="text-sm leading-relaxed mt-1">{visual.desc}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedCut(null)}
                              aria-label="Close cut details"
                              className="p-2 rounded-full hover:bg-current/10 cursor-pointer shrink-0"
                            >
                              <X className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div>
                            <span className="text-xs font-semibold opacity-55 block mb-2">
                              Nutrition Profile (4 oz Raw)
                            </span>
                            <div className="grid grid-cols-3 gap-2">
                              {details.nutrients.map((nut, nIdx) => (
                                <div
                                  key={nIdx}
                                  className={`px-2.5 py-2 rounded-xl border text-center ${
                                    darkMode
                                      ? "bg-[#1B1717] border-[#EDEBDD]/10"
                                      : "bg-[#EDEBDD]/60 border-[#1B1717]/10"
                                  }`}
                                >
                                  <strong className="font-mono tabular-nums text-xs font-bold block">
                                    {nut.split(" ")[0]}
                                  </strong>
                                  <span className="text-[11px] opacity-65 block">
                                    {nut.split(" ").slice(1).join(" ")}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div>
                            <span className="text-xs font-semibold opacity-55 block mb-1.5">
                              Hendrick&apos;s Cooking Tips
                            </span>
                            <ul className="space-y-1.5">
                              {details.cookingTips.map((tip, tIdx) => (
                                <li
                                  key={tIdx}
                                  className="text-xs flex items-start gap-2 leading-relaxed"
                                >
                                  <span className="font-bold text-[#810100] dark:text-[#EDEBDD]">
                                    ·
                                  </span>
                                  <span>{tip}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div>
                            <span className="text-xs font-semibold opacity-55 block mb-1">
                              Storage &amp; Thawing
                            </span>
                            <p className="text-xs opacity-75 leading-relaxed">
                              {details.howToStore}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-current/10">
                          <button
                            type="button"
                            onClick={() => setSelectedCut(null)}
                            className={`px-4 py-2.5 min-h-[42px] rounded-full text-xs font-semibold border cursor-pointer ${
                              darkMode
                                ? "border-[#EDEBDD]/20 hover:bg-[#EDEBDD]/10"
                                : "border-[#1B1717]/15 hover:bg-[#EDEBDD]"
                            }`}
                          >
                            Close
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onAddToCart(getCutId(selectedCut.name));
                              setSelectedCut(null);
                            }}
                            className="px-5 py-2.5 min-h-[42px] rounded-full text-xs font-semibold bg-[#810100] hover:bg-[#630000] text-[#EDEBDD] cursor-pointer"
                          >
                            Add Single Cut
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>,
            document.body
          )}
      </div>
    </section>
  );
}
