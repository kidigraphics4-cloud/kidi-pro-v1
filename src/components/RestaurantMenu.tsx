import React, { useState } from "react";
import { Sparkles, ShoppingCart, List, Check, Plus, Minus, Info, X, Search, Flame } from "lucide-react";
import { BEEF_PACKAGES, CUT_VISUALS, DEFAULT_CUT_VISUAL, getCutId } from "../data";
import { BeefPackage } from "../types";

interface CutDetails {
  nutrients: string[];
  cookingTips: string[];
  bestMood: string;
  howToStore: string;
}

const getCutDetails = (cutName: string, category: string): CutDetails => {
  const lower = cutName.toLowerCase();
  
  let nutrients = ["26g Protein", "14g Fat", "220 kcal", "15% DV Iron", "30% DV Zinc", "35% DV B12"];
  let cookingTips = [
    "Pat dry with paper towels before seasoning to ensure a perfect caramelized crust.",
    "Preheat your cooking surface (cast iron skillet or hot grill) to high heat.",
    "Baste with butter, garlic cloves, and fresh rosemary/thyme in the final minutes.",
    "Rest for 8-10 minutes under loose foil before slicing to preserve rich pasture juices."
  ];
  let bestMood = "An elegant candlelit dinner at home, celebrating milestones or sharing a quiet moment with a robust red wine.";
  let howToStore = "Keep sealed in original thick vacuum film. Place flat in freezer at 0°F or below. Keeps perfectly for up to 12 months. Thaw slowly in refrigerator for 24 hours.";

  if (lower.includes("ribeye")) {
    nutrients = ["24g Protein", "22g Fat", "291 kcal", "12% DV Iron", "25% DV Zinc", "35% DV B12"];
    cookingTips = [
      "Due to rich marbling, watch out for sudden grill flare-ups.",
      "Cast iron skillet searing is highly recommended to build a magnificent golden crust.",
      "Cook to Medium-Rare (130°F-135°F) to let the savory ribeye fat melt down.",
      "Rest 10 minutes; slice against the grain for supreme tenderness."
    ];
    bestMood = "A celebratory family feast, weekend backyard barbecue over hardwood charcoal, or a decadent personal reward after a long week.";
  } else if (lower.includes("filet") || lower.includes("tenderloin")) {
    nutrients = ["28g Protein", "8g Fat", "185 kcal", "18% DV Iron", "35% DV Zinc", "40% DV B12"];
    cookingTips = [
      "Filet mignon is extremely lean; avoid overcooking at all costs.",
      "Quick, high-heat pan sear with generous butter basting is best.",
      "Cook strictly to Rare or Medium-Rare (125°F-130°F).",
      "Serve with a clean red wine reduction or a dab of garlic butter."
    ];
    bestMood = "A quiet, romantic evening by the fireplace, celebrating an anniversary, or an upscale intimate dinner party.";
  } else if (lower.includes("strip") || lower.includes("ny strip") || lower.includes("new york")) {
    nutrients = ["25g Protein", "14g Fat", "220 kcal", "15% DV Iron", "30% DV Zinc", "30% DV B12"];
    cookingTips = [
      "Great for grilling or skillet cooking due to tight, rich muscle fibers.",
      "Sear the fat cap side first to render delicious beef fat onto the cooking surface.",
      "Cook to Medium-Rare and rest 8 minutes.",
      "Season simply with coarse sea salt and freshly cracked black pepper."
    ];
    bestMood = "Classic steakhouse style night. Crank up some jazz, light a candle, and enjoy with roasted asparagus and wedge salad.";
  } else if (lower.includes("sirloin")) {
    nutrients = ["26g Protein", "6g Fat", "180 kcal", "16% DV Iron", "35% DV Zinc", "25% DV B12"];
    cookingTips = [
      "Sirloin is very lean and highly beefy. Do not overcook.",
      "Ideal for quick stir-frys, skewered kebabs, or quick high-heat grilling.",
      "Thick cuts should be cooked with high heat, flipped often, and kept to Medium-Rare.",
      "Marinades with citrus juice or vinegar work beautifully to enhance tenderness."
    ];
    bestMood = "A vibrant mid-week family dinner, summer skewered kebab grill-out, or a clean protein-focused post-workout recovery meal.";
  } else if (lower.includes("brisket")) {
    nutrients = ["22g Protein", "24g Fat", "340 kcal", "14% DV Iron", "40% DV Zinc", "45% DV B12"];
    cookingTips = [
      "Do NOT rush a brisket. This collagen-rich cut requires low-and-slow heat.",
      "Smoke over hickory or oak at 225°F for 10-14 hours until internal temp reaches 203°F.",
      "Wrap in peach butcher paper once the bark is set (~165°F internal) to maintain moisture.",
      "Rest in an insulated cooler for at least 2 hours before slicing."
    ];
    bestMood = "The ultimate Sunday afternoon football tailgate, summer family reunion, or a competitive smoking session among backyard pitmasters.";
  } else if (lower.includes("roast") || lower.includes("rump") || lower.includes("chuck")) {
    nutrients = ["26g Protein", "16g Fat", "280 kcal", "18% DV Iron", "45% DV Zinc", "50% DV B12"];
    cookingTips = [
      "Excellent for traditional pot roasts, slow braising, or pressure cooking.",
      "Sear all sides in a heavy Dutch oven first to build a deep, caramelized flavor.",
      "Braise in beef stock, red wine, root vegetables, and herbs at 300°F for 3-4 hours.",
      "The meat should shred effortlessly with two forks once completed."
    ];
    bestMood = "Cozy autumn and winter Sundays. The house fills with the smell of rich roasting beef while family gathers for a warm, comforting meal.";
  } else if (lower.includes("ground") || lower.includes("burger")) {
    nutrients = ["21g Protein", "17g Fat", "287 kcal", "15% DV Iron", "32% DV Zinc", "30% DV B12"];
    cookingTips = [
      "Form into patties without overworking the meat to keep burgers juicy.",
      "Sear in a hot cast-iron skillet to get a perfect smash-burger style crust.",
      "No extra oil needed in the pan due to the natural beef fats.",
      "Season generously with salt just before cooking."
    ];
    bestMood = "Informal, high-energy backyard cookouts, Friday night smash burger parties, or quick, comforting taco nights.";
  } else if (lower.includes("ribs") || lower.includes("short rib")) {
    nutrients = ["20g Protein", "26g Fat", "350 kcal", "14% DV Iron", "35% DV Zinc", "40% DV B12"];
    cookingTips = [
      "Braised short ribs are a gourmet delicacy that melt in your mouth.",
      "Sear bone-in pieces in a Dutch oven, then slow-braise in red wine for 3 hours.",
      "Baste the ribs with the reduced red wine sauce to create a rich glaze.",
      "The bone should slip out cleanly with zero resistance."
    ];
    bestMood = "An upscale Sunday dinner, impressing dinner guests with professional restaurant-quality culinary skills, or a luxurious winter meal.";
  } else if (lower.includes("fajita") || lower.includes("stew") || lower.includes("tips") || lower.includes("skirt") || lower.includes("flank")) {
    nutrients = ["24g Protein", "10g Fat", "170 kcal", "14% DV Iron", "28% DV Zinc", "30% DV B12"];
    cookingTips = [
      "Slice thinly against the grain at a 45-degree angle for maximum tenderness.",
      "Sear on blistering high heat for only 2-3 minutes per side.",
      "A citrus marinade (lime juice, soy sauce, garlic, cumin) works miracles.",
      "Serve sizzling hot straight from the skillet."
    ];
    bestMood = "High-energy taco Tuesdays, quick weeknight dinners full of lime and sizzle, or vibrant skillet meals shared directly on the table.";
  }
  
  return { nutrients, cookingTips, bestMood, howToStore };
};

interface BulkBeefShopProps {
  onAddToCart: (packageId: string) => void;
  onUpdateCartQty: (packageId: string, qty: number) => void;
  cartItems: { packageId: string; quantity: number }[];
  darkMode?: boolean;
}

export default function RestaurantMenu({ onAddToCart, onUpdateCartQty, cartItems, darkMode = false }: BulkBeefShopProps) {
  const [selectedPkg, setSelectedPkg] = useState<BeefPackage | null>(null);
  const [selectedCut, setSelectedCut] = useState<{ name: string; amount: string; category: string } | null>(null);
  
  // Cut gallery filters inside modal
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "steak" | "roast" | "slow-cook" | "ground">("all");

  const getCartQty = (packageId: string) => {
    const item = cartItems.find((i) => i.packageId === packageId);
    return item ? item.quantity : 0;
  };

  return (
    <section 
      id="shop" 
      className={`py-20 border-b transition-colors duration-300 ${
        darkMode 
          ? "bg-[#0A0A0A] text-[#F5F5F0] border-white/10" 
          : "bg-[#F8F7F4] text-[#1A1A1A] border-[#1A1A1A]/10"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className={`font-mono text-[10px] uppercase tracking-[0.2em] mb-3 block font-bold transition-colors ${
            darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
          }`}>
            BULK BEEF CATEGORIES AND DESCRIPTIONS
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-normal italic tracking-tight mb-4">
            Premium Ranch Packages
          </h2>
          <div className={`h-[1px] w-24 mx-auto mb-6 transition-colors ${
            darkMode ? "bg-white/20" : "bg-[#1A1A1A]/20"
          }`}></div>
          <p className={`font-sans text-xs sm:text-sm font-light leading-relaxed transition-colors ${
            darkMode ? "text-[#F5F5F0]/70" : "text-[#1A1A1A]/70"
          }`}>
            Choose the perfect share size for your family. All our beef is pasture-raised, dry-aged, master-butchered, individually vacuum-sealed, and shipped frozen in insulated boxes.
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
          {BEEF_PACKAGES.map((pkg) => {
            const qty = getCartQty(pkg.id);
            const hasDiscount = pkg.regularPrice > pkg.salePrice;
            const savings = pkg.regularPrice - pkg.salePrice;

            return (
              <div 
                key={pkg.id} 
                className={`border p-6 rounded-none transition-all duration-300 flex flex-col justify-between group relative shadow-xs ${
                  darkMode 
                    ? "bg-[#141414] border-white/10 hover:border-[#D4A373]/40" 
                    : "bg-white border-[#1A1A1A]/10 hover:border-[#8B4513]/40"
                }`}
              >
                {pkg.isPopular && (
                  <div className={`absolute -top-3 right-6 text-white font-mono text-[9px] uppercase tracking-widest font-bold px-3 py-1 shadow-md transition-colors ${
                    darkMode ? "bg-[#D4A373]" : "bg-[#8B4513]"
                  }`}>
                    BEST SELLER
                  </div>
                )}

                <div>
                  {/* Package Image */}
                  <div className={`aspect-[4/3] w-full overflow-hidden border mb-6 relative transition-colors ${
                    darkMode ? "bg-white/5 border-white/5" : "bg-[#1A1A1A]/5 border-[#1A1A1A]/5"
                  }`}>
                    <img 
                      src={pkg.imageUrl} 
                      alt={pkg.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90"
                      referrerPolicy="no-referrer"
                    />
                    <div className={`absolute bottom-4 left-4 backdrop-blur-sm px-3 py-1 font-mono text-[10px] uppercase transition-colors ${
                      darkMode ? "bg-[#0A0A0A]/90 text-[#F5F5F0]" : "bg-[#1A1A1A]/90 text-[#F8F7F4]"
                    }`}>
                      {pkg.weightLbs} lbs of Premium Beef
                    </div>
                  </div>

                  {/* Header row */}
                  <div className="flex justify-between items-start gap-4 mb-3">
                    <div>
                      <h3 className={`font-serif text-xl font-semibold transition-colors duration-300 ${
                        darkMode ? "group-hover:text-[#D4A373]" : "group-hover:text-[#8B4513]"
                      }`}>
                        {pkg.name}
                      </h3>
                      <div className="flex gap-2 items-center mt-1">
                        <span className={`font-mono text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 border transition-all ${
                          darkMode 
                            ? "text-[#D4A373] bg-[#D4A373]/10 border-[#D4A373]/25" 
                            : "text-[#8B4513] bg-[#8B4513]/10 border-[#8B4513]/25"
                        }`}>
                          {pkg.feedType}
                        </span>
                        <span className={`font-mono text-[9px] uppercase tracking-wider ${
                          darkMode ? "text-[#F5F5F0]/50" : "text-[#1A1A1A]/50"
                        }`}>
                          {pkg.grade}
                        </span>
                      </div>
                    </div>

                    {/* Price display */}
                    <div className="text-right shrink-0">
                      {hasDiscount ? (
                        <>
                          <span className={`font-serif text-2xl font-bold block ${
                            darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
                          }`}>
                            ${pkg.salePrice.toFixed(2)}
                          </span>
                          <span className={`font-mono text-xs line-through block ${
                            darkMode ? "text-[#F5F5F0]/40" : "text-[#1A1A1A]/40"
                          }`}>
                            ${pkg.regularPrice.toFixed(2)}
                          </span>
                          <span className={`font-mono text-[9px] font-semibold block uppercase tracking-wider mt-0.5 ${
                            darkMode ? "text-[#4ade80]" : "text-emerald-700"
                          }`}>
                            Save ${savings}
                          </span>
                        </>
                      ) : (
                        <span className="font-serif text-2xl font-bold block">
                          ${pkg.salePrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className={`text-xs leading-relaxed mb-6 font-light transition-colors ${
                    darkMode ? "text-[#F5F5F0]/70" : "text-[#1A1A1A]/70"
                  }`}>
                    {pkg.description}
                  </p>

                  {/* Key Features Bullets */}
                  <div className={`border-t pt-4 mb-6 transition-colors ${
                    darkMode ? "border-white/10" : "border-[#1A1A1A]/10"
                  }`}>
                    <span className={`font-mono text-[9px] uppercase tracking-widest block mb-2 font-bold ${
                      darkMode ? "text-[#F5F5F0]/40" : "text-[#1A1A1A]/40"
                    }`}>
                      PACKAGE HIGHLIGHTS
                    </span>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {pkg.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-[11px] font-light">
                          <Check className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                            darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
                          }`} />
                          <span className={darkMode ? "text-[#F5F5F0]/80" : "text-[#1A1A1A]/80"}>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Actions Row */}
                <div className={`border-t pt-4 mt-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  darkMode ? "border-white/10" : "border-[#1A1A1A]/10"
                }`}>
                  {/* Detailed Cut List Trigger Button */}
                  <button
                    onClick={() => {
                      setSelectedPkg(pkg);
                      setSearchQuery("");
                      setActiveTab("all");
                    }}
                    className={`flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest transition-colors cursor-pointer text-left ${
                      darkMode 
                        ? "text-[#F5F5F0]/60 hover:text-[#D4A373]" 
                        : "text-[#1A1A1A]/60 hover:text-[#8B4513]"
                    }`}
                  >
                    <List className={`w-4 h-4 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
                    <span>View Cut Details ({pkg.contents.length} types)</span>
                  </button>

                  {/* Add / Update Cart controls */}
                  <div>
                    {qty > 0 ? (
                      <div className={`flex items-center border ${
                        darkMode ? "bg-white/5 border-[#D4A373]/30" : "bg-[#1A1A1A]/5 border-[#8B4513]/30"
                      }`}>
                        <button
                          onClick={() => onUpdateCartQty(pkg.id, qty - 1)}
                          className={`px-3 py-2 transition-colors cursor-pointer ${
                            darkMode ? "hover:bg-white/10 text-[#F5F5F0]" : "hover:bg-[#1A1A1A]/10 text-[#1A1A1A]"
                          }`}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-3 font-mono text-xs font-bold min-w-[2rem] text-center">
                          {qty}
                        </span>
                        <button
                          onClick={() => onUpdateCartQty(pkg.id, qty + 1)}
                          className={`px-3 py-2 transition-colors cursor-pointer ${
                            darkMode ? "hover:bg-white/10 text-[#F5F5F0]" : "hover:bg-[#1A1A1A]/10 text-[#1A1A1A]"
                          }`}
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => onAddToCart(pkg.id)}
                        className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-none font-sans font-bold text-[11px] uppercase tracking-[0.1em] transition-all duration-300 cursor-pointer shadow-sm ${
                          darkMode
                            ? "bg-[#D4A373] text-black hover:bg-white"
                            : "bg-[#1A1A1A] text-white hover:bg-[#8B4513]"
                        }`}
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Add to Cart</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Shipping Note */}
        <div className={`text-center mt-12 text-[10px] font-mono uppercase tracking-widest transition-colors ${
          darkMode ? "text-[#F5F5F0]/40" : "text-[#1A1A1A]/40"
        }`}>
          FREE SHIPPING AND INSULATED FREEZER BOX PACKAGING INCLUDED FOR ALL BULK ORDERS.
        </div>

        {/* --- MAGNIFICENT FULL SCREEN CUTS GALLERY SCREEN --- */}
        {selectedPkg && (
          <div className={`fixed inset-0 z-50 flex flex-col overflow-y-auto transition-colors duration-300 animate-fade-in ${
            darkMode ? "bg-[#0A0A0A] text-[#F5F5F0]" : "bg-[#F8F7F4] text-[#1A1A1A]"
          }`}>
            
            {/* Gallery Control Top Header */}
            <header className={`sticky top-0 z-10 px-4 sm:px-8 py-5 border-b backdrop-blur-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-colors ${
              darkMode ? "bg-[#0A0A0A]/95 border-white/10" : "bg-[#F8F7F4]/95 border-[#1A1A1A]/10"
            }`}>
              
              <div>
                <span className={`font-mono text-[9px] uppercase tracking-wider block mb-1 font-bold ${
                  darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
                }`}>
                  FULL HARVEST CUT DETAILS · ESTIMATED ALLOCATIONS
                </span>
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold">
                  {selectedPkg.name} — Full Steak & Roast Gallery
                </h1>
                <p className={`text-xs font-light mt-0.5 ${darkMode ? "text-white/60" : "text-black/60"}`}>
                  Each portion is dry-aged, custom cut, individually vacuum-sealed, and cataloged below.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={() => {
                    onAddToCart(selectedPkg.id);
                    setSelectedPkg(null);
                  }}
                  className={`px-5 py-2.5 font-sans font-bold text-xs uppercase tracking-widest transition-all cursor-pointer ${
                    darkMode 
                      ? "bg-[#D4A373] text-black hover:bg-white" 
                      : "bg-[#1A1A1A] text-white hover:bg-[#8B4513]"
                  }`}
                >
                  Add Package to Cart
                </button>

                <button
                  onClick={() => setSelectedPkg(null)}
                  className={`p-2.5 border transition-all cursor-pointer rounded-none flex items-center justify-center ${
                    darkMode 
                      ? "border-white/15 text-white hover:bg-white/10" 
                      : "border-[#1A1A1A]/15 text-[#1A1A1A] hover:bg-[#1A1A1A]/5"
                  }`}
                  title="Close Gallery"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </header>

            {/* Gallery Interactive Filter & Summary Container */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
              
              {/* Package Summary Box */}
              <div className={`border p-6 mb-8 transition-colors ${
                darkMode ? "bg-[#141414] border-white/10" : "bg-white border-[#1A1A1A]/10"
              }`}>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center md:text-left divide-y md:divide-y-0 md:divide-x divide-gray-500/20">
                  <div className="pt-4 md:pt-0">
                    <span className="font-mono text-[9px] text-gray-500 block uppercase font-bold">PACKAGE TOTAL WEIGHT</span>
                    <span className="font-serif text-3xl font-bold block mt-1">~{selectedPkg.weightLbs} lbs</span>
                    <span className="font-mono text-[9px] text-gray-400 block mt-0.5">Retail-Ready Custom Cuts</span>
                  </div>
                  <div className="pt-4 md:pt-0 md:pl-6">
                    <span className="font-mono text-[9px] text-gray-500 block uppercase font-bold">TOTAL ITEM VARIETY</span>
                    <span className="font-serif text-3xl font-bold block mt-1">{selectedPkg.contents.length} Distinct Cuts</span>
                    <span className="font-mono text-[9px] text-gray-400 block mt-0.5">Fully labeled & ready to store</span>
                  </div>
                  <div className="pt-4 md:pt-0 md:pl-6">
                    <span className="font-mono text-[9px] text-gray-500 block uppercase font-bold">DRY AGING MINIMUM</span>
                    <span className="font-serif text-3xl font-bold block mt-1">{selectedPkg.agingDays} Days Aged</span>
                    <span className="font-mono text-[9px] text-gray-400 block mt-0.5">Slow hung for maximum texture</span>
                  </div>
                  <div className="pt-4 md:pt-0 md:pl-6">
                    <span className="font-mono text-[9px] text-emerald-600 block uppercase font-bold">BULK SAVINGS RATIO</span>
                    <span className="font-serif text-3xl font-bold text-emerald-600 block mt-1">Up to 38% Off</span>
                    <span className="font-mono text-[9px] text-emerald-500/80 block mt-0.5">Compared to grocery butcher counters</span>
                  </div>
                </div>
              </div>

              {/* Gallery Controls (Search & Category filter) */}
              <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mb-8">
                
                {/* Search Field */}
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40" />
                  <input
                    type="text"
                    placeholder="Search steaks (e.g., Ribeye, Flat Iron, Brisket...)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full pl-10 pr-4 py-2.5 text-xs rounded-none border focus:outline-none focus:ring-0 transition-colors ${
                      darkMode
                        ? "bg-[#141414] border-white/10 focus:border-[#D4A373] text-white placeholder-white/30"
                        : "bg-white border-[#1A1A1A]/10 focus:border-[#8B4513] text-[#1A1A1A] placeholder-[#1A1A1A]/30"
                    }`}
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 hover:text-black"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Filter Tabs */}
                <div className="flex flex-wrap gap-1.5 overflow-x-auto shrink-0 pb-1 md:pb-0">
                  {(["all", "steak", "roast", "slow-cook", "ground"] as const).map((tab) => {
                    const isActive = activeTab === tab;
                    return (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-3.5 py-2 font-mono text-[10px] uppercase tracking-wider font-bold border transition-all cursor-pointer ${
                          isActive
                            ? darkMode
                              ? "bg-[#D4A373] text-black border-[#D4A373]"
                              : "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                            : darkMode
                              ? "bg-white/5 border-white/5 text-[#F5F5F0]/60 hover:border-white/10"
                              : "bg-[#1A1A1A]/5 border-[#1A1A1A]/5 text-[#1A1A1A]/60 hover:border-[#1A1A1A]/10"
                        }`}
                      >
                        {tab === "slow-cook" ? "slow cook / other" : tab}s
                      </button>
                    );
                  })}
                </div>

              </div>

              {/* Gallery Grid of 14/16 items */}
              {(() => {
                const filteredCuts = selectedPkg.contents.filter((cut) => {
                  const queryMatches = cut.name.toLowerCase().includes(searchQuery.toLowerCase());
                  const visual = CUT_VISUALS[cut.name] || DEFAULT_CUT_VISUAL;
                  const tabMatches = activeTab === "all" || visual.category === activeTab;
                  return queryMatches && tabMatches;
                });

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                    {filteredCuts.map((cut, idx) => {
                      const visual = CUT_VISUALS[cut.name] || DEFAULT_CUT_VISUAL;
                      return (
                        <div 
                          key={idx} 
                          onClick={() => setSelectedCut({ name: cut.name, amount: cut.amount, category: visual.category })}
                          className={`border rounded-none overflow-hidden transition-all duration-300 flex flex-col group h-full shadow-sm relative cursor-pointer transform hover:-translate-y-1 ${
                            darkMode 
                              ? "bg-[#141414] border-white/10 hover:border-[#D4A373]/40" 
                              : "bg-white border-[#1A1A1A]/10 hover:border-[#8B4513]/40"
                          }`}
                        >
                          
                          {/* Rich High Quality image */}
                          <div className={`aspect-[16/10] w-full overflow-hidden border-b transition-colors relative ${
                            darkMode ? "bg-white/5 border-white/5" : "bg-[#1A1A1A]/5 border-[#1A1A1A]/5"
                          }`}>
                            <img 
                              src={visual.image} 
                              alt={cut.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-90 filter brightness-95"
                              referrerPolicy="no-referrer"
                            />

                            {/* View info overlay on hover */}
                            <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px]">
                              <span className="font-mono text-[9px] uppercase tracking-widest text-white border border-white/30 px-3 py-1.5 bg-black/45 font-bold">
                                View Specs & Nutrients
                              </span>
                            </div>
                            
                            {/* Quantity tag overlay */}
                            <div className="absolute top-4 left-4 bg-black/80 backdrop-blur-sm border border-white/10 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                              {cut.amount}
                            </div>

                            {/* Category badge */}
                            <div className={`absolute bottom-4 right-4 text-[9px] font-mono uppercase tracking-widest font-bold px-2 py-0.5 border ${
                              darkMode 
                                ? "bg-[#D4A373] text-black border-transparent" 
                                : "bg-white text-[#1A1A1A] border-[#1A1A1A]/10"
                            }`}>
                              {visual.category}
                            </div>
                          </div>

                          {/* Cut specification info body */}
                          <div className="p-5 flex flex-col justify-between flex-1 gap-4">
                            <div>
                              <div className="flex justify-between items-start gap-2 mb-1">
                                <h3 className="font-serif text-lg sm:text-xl font-semibold leading-tight group-hover:text-[#D4A373] transition-colors">
                                  {cut.name}
                                </h3>
                                <span className={`font-mono text-[10px] font-bold shrink-0 py-0.5 px-2 bg-emerald-500/10 text-emerald-600 border border-emerald-500/20`}>
                                  {visual.price.split(" ")[0]}
                                </span>
                              </div>
                              <span className={`font-mono text-[9px] uppercase tracking-wider ${
                                darkMode ? "text-[#D4A373]" : "text-[#8B4513]"
                              }`}>
                                {visual.price}
                              </span>
                              
                              <div className="flex flex-wrap gap-2 items-center mt-2">
                                <span className={`font-mono text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 border ${
                                  darkMode 
                                    ? "bg-[#D4A373]/10 text-[#D4A373] border-[#D4A373]/25" 
                                    : "bg-[#8B4513]/10 text-[#8B4513] border-[#8B4513]/25"
                                }`}>
                                  🔥 {visual.calories} per 4 oz
                                </span>
                                <span className={`font-mono text-[9px] uppercase tracking-wider font-semibold ${
                                  darkMode ? "text-[#F5F5F0]/40" : "text-[#1A1A1A]/40"
                                }`}>
                                  100% Raw Beef
                                </span>
                              </div>

                              <p className={`text-xs font-light mt-3 leading-relaxed ${
                                darkMode ? "text-[#F5F5F0]/70" : "text-[#1A1A1A]/70"
                              }`}>
                                {visual.desc}
                              </p>
                            </div>

                            <div className={`border-t pt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider ${
                              darkMode ? "border-white/5 text-[#F5F5F0]/40" : "border-[#1A1A1A]/5 text-[#1A1A1A]/40"
                            }`}>
                              <span>Harvest Cut Standard</span>
                              <span className="font-bold text-emerald-500 flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                                Premium Choice
                              </span>
                            </div>

                            {/* Add / Update Cart controls for this cut */}
                            <div className="mt-2 pt-3 border-t border-dashed border-gray-500/10 flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
                              <span className="font-mono text-[9px] uppercase tracking-wider text-gray-500 font-medium">
                                Order Portion
                              </span>
                              {(() => {
                                const cutId = getCutId(cut.name);
                                const cutItem = cartItems.find((item) => item.packageId === cutId);
                                const cutQty = cutItem ? cutItem.quantity : 0;
                                return cutQty > 0 ? (
                                  <div className={`flex items-center border ${
                                    darkMode ? "bg-white/5 border-[#D4A373]/30" : "bg-[#1A1A1A]/5 border-[#8B4513]/30"
                                  }`}>
                                    <button
                                      onClick={() => onUpdateCartQty(cutId, cutQty - 1)}
                                      className={`px-2 py-1 transition-colors cursor-pointer ${
                                        darkMode ? "hover:bg-white/10 text-[#F5F5F0]" : "hover:bg-[#1A1A1A]/10 text-[#1A1A1A]"
                                      }`}
                                    >
                                      <Minus className="w-2 h-2" />
                                    </button>
                                    <span className="px-2 font-mono text-[10px] font-bold min-w-[1rem] text-center">
                                      {cutQty}
                                    </span>
                                    <button
                                      onClick={() => onUpdateCartQty(cutId, cutQty + 1)}
                                      className={`px-2 py-1 transition-colors cursor-pointer ${
                                        darkMode ? "hover:bg-white/10 text-[#F5F5F0]" : "hover:bg-[#1A1A1A]/10 text-[#1A1A1A]"
                                      }`}
                                    >
                                      <Plus className="w-2 h-2" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => onAddToCart(cutId)}
                                    className={`flex items-center gap-1 px-3 py-1.5 rounded-none font-sans font-bold text-[9px] uppercase tracking-[0.1em] transition-all duration-300 cursor-pointer shadow-xs ${
                                      darkMode
                                        ? "bg-[#D4A373] text-black hover:bg-white"
                                        : "bg-[#1A1A1A] text-white hover:bg-[#8B4513]"
                                    }`}
                                  >
                                    <ShoppingCart className="w-3 h-3" />
                                    <span>Add portion</span>
                                  </button>
                                );
                              })()}
                            </div>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Bottom Reassurance Banner in Fullscreen view */}
              <div className={`border mt-16 p-6 flex flex-col sm:flex-row items-center gap-6 justify-between transition-colors ${
                darkMode ? "bg-[#141414] border-white/10" : "bg-[#F5F4F0] border-[#1A1A1A]/10"
              }`}>
                <div className="flex gap-4 items-start text-left">
                  <Flame className={`w-8 h-8 shrink-0 mt-0.5 ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`} />
                  <div>
                    <h4 className="font-serif text-base font-bold italic">Rancher's Processing Standard Guarantee</h4>
                    <p className={`text-xs font-light mt-1 max-w-2xl leading-relaxed ${darkMode ? "text-white/60" : "text-black/60"}`}>
                      All standard cutting specifications are prepared under strict state livestock inspector supervision. Steaks are cut to 1.25" thickness, individually wrapped in thick commercial vacuum seals, labeled, flash frozen, and stored under stable conditions.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onAddToCart(selectedPkg.id);
                    setSelectedPkg(null);
                  }}
                  className={`w-full sm:w-auto px-6 py-3.5 font-serif font-bold text-xs uppercase tracking-widest cursor-pointer whitespace-nowrap ${
                    darkMode
                      ? "bg-[#D4A373] text-black hover:bg-white"
                      : "bg-[#1A1A1A] text-white hover:bg-[#8B4513]"
                  }`}
                >
                  Confirm & Add to Cart
                </button>
              </div>

            </main>

            {/* Sticky close bottom footer */}
            <footer className={`mt-auto py-5 text-center border-t text-[10px] font-mono uppercase tracking-widest ${
              darkMode ? "bg-[#0E0E0E] border-white/10 text-white/30" : "bg-[#F0EFEA] border-[#1A1A1A]/10 text-black/30"
            }`}>
              <span>GRASSFEDBEEFSUPPLY BULK MEAT LEDGER COUNTER</span>
            </footer>

            {/* --- HIGH RESOLUTION CUT DETAIL OVERLAY / SUBSCREEN --- */}
            {selectedCut && (() => {
              const visual = CUT_VISUALS[selectedCut.name] || DEFAULT_CUT_VISUAL;
              const details = getCutDetails(selectedCut.name, selectedCut.category);
              return (
                <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
                  <div className={`w-full max-w-2xl border transition-colors flex flex-col md:flex-row shadow-2xl relative overflow-hidden ${
                    darkMode ? "bg-[#141414] border-white/15 text-[#F5F5F0]" : "bg-[#F8F7F4] border-[#1A1A1A]/15 text-[#1A1A1A]"
                  }`}>
                    
                    {/* Visual Image half */}
                    <div className="w-full md:w-1/2 aspect-[4/3] md:aspect-auto relative bg-black/5 flex flex-col justify-between min-h-[220px]">
                      <img 
                        src={visual.image} 
                        alt={selectedCut.name}
                        className="absolute inset-0 w-full h-full object-cover filter brightness-[0.85]"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Category tag */}
                      <div className="relative z-10 m-4 flex justify-between items-start">
                        <span className={`font-mono text-[8px] uppercase tracking-widest px-2 py-0.5 border ${
                          darkMode ? "bg-black text-[#D4A373] border-[#D4A373]/20" : "bg-white text-[#8B4513] border-[#8B4513]/20"
                        }`}>
                          {selectedCut.category}
                        </span>
                        <span className="font-mono text-[9px] bg-black/80 backdrop-blur-sm border border-white/10 px-2.5 py-0.5 font-bold uppercase tracking-wider text-white">
                          Allocation: {selectedCut.amount}
                        </span>
                      </div>

                      {/* Brand name */}
                      <div className="relative z-10 p-4 bg-gradient-to-t from-black/90 via-black/40 to-transparent pt-20 text-left">
                        <h2 className="font-serif text-2xl font-bold italic text-white leading-tight">
                          {selectedCut.name}
                        </h2>
                        <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-400 font-semibold block mt-1">
                          {visual.price}
                        </span>
                      </div>
                    </div>

                    {/* Content specifications half */}
                    <div className="w-full md:w-1/2 p-6 flex flex-col justify-between h-[450px] md:h-[500px] overflow-y-auto text-left">
                      
                      <div className="space-y-5">
                        
                        {/* Description */}
                        <div>
                          <span className="font-mono text-[8px] text-gray-500 block uppercase font-bold mb-1">Rancher's Tasting Note</span>
                          <p className={`text-xs font-light leading-relaxed ${darkMode ? "text-white/80" : "text-black/80"}`}>
                            {visual.desc}
                          </p>
                        </div>

                        {/* Nutrients Breakdown */}
                        <div>
                          <span className="font-mono text-[8px] text-gray-500 block uppercase font-bold mb-2">Nutrient Profile (4 oz Raw)</span>
                          <div className="grid grid-cols-2 gap-2">
                            {details.nutrients.map((nut, nIdx) => (
                              <div 
                                key={nIdx} 
                                className={`px-2.5 py-1.5 border font-mono text-[9px] flex flex-col justify-between ${
                                  darkMode ? "bg-[#0A0A0A] border-white/5" : "bg-white border-black/5"
                                }`}
                              >
                                <span className="text-gray-400 uppercase tracking-widest text-[7px]">
                                  {nut.split(" ").slice(1).join(" ") || "Nutrient"}
                                </span>
                                <strong className={`font-bold text-[10px] ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`}>
                                  {nut.split(" ")[0]}
                                </strong>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Cooking Guides */}
                        <div>
                          <span className="font-mono text-[8px] text-gray-500 block uppercase font-bold mb-1.5">Hendrick's Master Cooking Tips</span>
                          <ul className="space-y-1">
                            {details.cookingTips.map((tip, tIdx) => (
                              <li key={tIdx} className="text-[11px] font-light flex items-start gap-2 leading-relaxed">
                                <span className={`font-bold ${darkMode ? "text-[#D4A373]" : "text-[#8B4513]"}`}>·</span>
                                <span>{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Best Mood */}
                        <div>
                          <span className="font-mono text-[8px] text-gray-500 block uppercase font-bold mb-1">Best Situation or Mood to Serve</span>
                          <p className="text-[11px] font-light italic leading-relaxed text-gray-400">
                            "{details.bestMood}"
                          </p>
                        </div>

                        {/* How to Store */}
                        <div>
                          <span className="font-mono text-[8px] text-gray-500 block uppercase font-bold mb-1">How to Store & Thaw</span>
                          <p className={`text-[10px] font-light leading-relaxed ${darkMode ? "text-white/60" : "text-black/60"}`}>
                            {details.howToStore}
                          </p>
                        </div>

                      </div>

                      {/* Cart actions & Close button inside panel */}
                      <div className="pt-6 border-t border-gray-500/10 mt-6 flex items-center justify-between gap-4">
                        {/* Cart controls for Selected Cut */}
                        {(() => {
                          const cutId = getCutId(selectedCut.name);
                          const cutItem = cartItems.find((item) => item.packageId === cutId);
                          const cutQty = cutItem ? cutItem.quantity : 0;
                          return cutQty > 0 ? (
                            <div className={`flex items-center border shrink-0 transition-colors ${
                              darkMode ? "bg-white/5 border-[#D4A373]/30" : "bg-[#1A1A1A]/5 border-[#8B4513]/30"
                            }`}>
                              <button
                                onClick={() => onUpdateCartQty(cutId, cutQty - 1)}
                                className={`px-2.5 py-1.5 transition-colors cursor-pointer ${
                                  darkMode ? "hover:bg-white/10 text-[#F5F5F0]" : "hover:bg-[#1A1A1A]/10 text-[#1A1A1A]"
                                }`}
                              >
                                <Minus className="w-2.5 h-2.5" />
                              </button>
                              <span className="px-3 font-mono text-xs font-bold min-w-[1.5rem] text-center">
                                {cutQty} in Cart
                              </span>
                              <button
                                onClick={() => onUpdateCartQty(cutId, cutQty + 1)}
                                className={`px-2.5 py-1.5 transition-colors cursor-pointer ${
                                  darkMode ? "hover:bg-white/10 text-[#F5F5F0]" : "hover:bg-[#1A1A1A]/10 text-[#1A1A1A]"
                                }`}
                              >
                                <Plus className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => onAddToCart(cutId)}
                              className={`flex items-center gap-1.5 px-4 py-2 font-sans font-bold text-[9px] uppercase tracking-widest transition-all duration-300 cursor-pointer shadow-xs shrink-0 ${
                                darkMode
                                  ? "bg-[#D4A373] text-black hover:bg-white"
                                  : "bg-[#8B4513] text-white hover:bg-[#6F350A]"
                              }`}
                            >
                              <ShoppingCart className="w-3.5 h-3.5" />
                              <span>Add to Cart</span>
                            </button>
                          );
                        })()}

                        <button
                          onClick={() => setSelectedCut(null)}
                          className={`px-5 py-2 font-mono text-[9px] uppercase tracking-widest font-bold border transition-colors cursor-pointer shrink-0 ${
                            darkMode 
                              ? "bg-white text-black hover:bg-[#D4A373] border-transparent" 
                              : "bg-[#1A1A1A] text-white hover:bg-[#8B4513] border-transparent"
                          }`}
                        >
                          Close Specs
                        </button>
                      </div>

                    </div>

                    {/* Corner floating close button */}
                    <button
                      onClick={() => setSelectedCut(null)}
                      className={`absolute top-4 right-4 z-20 p-2 rounded-full border transition-all cursor-pointer backdrop-blur-md ${
                        darkMode 
                          ? "border-white/10 text-white bg-[#141414]/80 hover:bg-white/10" 
                          : "border-black/10 text-black bg-white/80 hover:bg-black/5"
                      }`}
                    >
                      <X className="w-4 h-4" />
                    </button>

                  </div>
                </div>
              );
            })()}

          </div>
        )}

      </div>
    </section>
  );
}
