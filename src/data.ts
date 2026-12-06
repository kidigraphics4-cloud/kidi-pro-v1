import { BeefPackage } from "./types";

/**
 * Default receiving wallets. These are only the FALLBACK defaults for the
 * server (see server.ts); the browser never reads them - checkout asks the
 * server for its payment config instead, so a wallet change can never leave the
 * MoonPay widget and the order record disagreeing.
 */
export const MERCHANT_WALLETS = {
  btc: "1PmikzBcPStgrkx7wHx3qBswjpkugvfGGW",
  usdt_trc20: "TVN2EpTEC8xMbRR1RoF7eNrp4j2nXbvrPd",
  // Dogecoin is advertised in the brand copy but was never wired up: there is no
  // real DOGE address to send funds to. Leave this empty until the ranch
  // supplies one (or set MERCHANT_DOGE_ADDRESS on the server) - the checkout
  // only offers DOGE when an address exists.
  doge: "",
};

export const BEEF_PACKAGES: BeefPackage[] = [
  {
    id: "eighth-beef",
    name: "1/8 Beef Package (72 lbs)",
    shareLabel: "1/8 Share",
    description: "An approachable starter share for smaller households or holiday gifting. Enjoy a balanced mix of dry-aged steaks, Sunday roasts, and pasture-raised ground beef prepared to our ranch butcher specifications.",
    regularPrice: 480,
    salePrice: 380,
    weightLbs: 72,
    pricePerLbLabel: "Approx. $5.27/lb",
    taxNote: "+ Tax",
    seasonalTag: "Christmas Special",
    sizeTier: "starter",
    grade: "Choice Grade",
    agingDays: 14,
    feedType: "100% Grass Fed & Finished",
    features: [
      "Fits comfortably in a standard kitchen freezer",
      "Individually vacuum-sealed, labeled holiday cuts",
      "Ideal starter share or thoughtful Christmas family gift",
      "Free insulated dry-ice winter delivery included"
    ],
    imageUrl: "/images/pkg_eighth_platter.jpg",
    contents: [
      { name: "Ribeye Steaks", amount: "4 steaks" },
      { name: "NY Strip Steaks", amount: "4 steaks" },
      { name: "Filet Mignon Steaks", amount: "2 steaks" },
      { name: "Sirloin Steaks", amount: "2 steaks" },
      { name: "Flat Iron Steak", amount: "1 steak" },
      { name: "Skirt or Flank Steak", amount: "1/2 portion" },
      { name: "Cubed Steaks", amount: "2 packs" },
      { name: "Fajita Meat", amount: "2 lbs" },
      { name: "Stew Meat", amount: "2 lbs" },
      { name: "Beef Tips", amount: "2 lbs" },
      { name: "Brisket", amount: "1/4 portion" },
      { name: "Chuck Roast", amount: "1 roast" },
      { name: "Short Ribs", amount: "1 pack" },
      { name: "Premium Ground Beef", amount: "30 lbs" }
    ]
  },
  {
    id: "quarter-beef",
    name: "1/4 Beef Package (105 lbs)",
    shareLabel: "1/4 Share",
    description: "Our signature Quarter Beef holiday special—harvested, dry-aged for 21 days, custom-cut, and vacuum-sealed. Stocks your freezer for months with prime holiday roasts, steaks, brisket, and rich ground beef.",
    regularPrice: 1038,
    salePrice: 680,
    weightLbs: 105,
    pricePerLbLabel: "Approx. $6.50/lb",
    taxNote: "+ Tax",
    seasonalTag: "Christmas Special",
    sizeTier: "starter",
    grade: "Choice Grade",
    agingDays: 21,
    feedType: "Grass & Pasture Finished",
    features: [
      "21 days dry-aged for superior Christmas roast tenderness",
      "Balanced mix of prime steaks, holiday roasts & ground",
      "Fits neatly inside a compact 5 cu ft chest freezer",
      "Individually vacuum-sealed & flash frozen at peak freshness"
    ],
    imageUrl: "/images/pkg_quarter_platter.jpg",
    contents: [
      { name: "Ribeye Steak", amount: "5.5 lbs" },
      { name: "Filet Mignon Steak", amount: "1.75 lbs" },
      { name: "New York Strip Steak", amount: "5 lbs" },
      { name: "Sirloin Steak", amount: "4.75 lbs" },
      { name: "Flank Steak", amount: "0.75 lbs" },
      { name: "Skirt Steak", amount: "2 lbs" },
      { name: "Tri Tip Steak", amount: "1.25 lbs" },
      { name: "Brisket", amount: "6 lbs" },
      { name: "Cubed Steak", amount: "2.5 lbs" },
      { name: "Chuck Roast", amount: "14 lbs" },
      { name: "Rump Roast", amount: "9.5 lbs" },
      { name: "Sirloin Tip Roast", amount: "5 lbs" },
      { name: "Short Ribs", amount: "2.5 lbs" },
      { name: "Fajita Meat", amount: "2 lbs" },
      { name: "Stew Meat", amount: "2.25 lbs" },
      { name: "Ground Beef (80/20)", amount: "41.25 lbs" }
    ]
  },
  {
    id: "half-beef",
    name: "1/2 Beef Package (250 lbs)",
    shareLabel: "1/2 Share",
    description: "Also known as a Side of Beef or Half Cow. Features 250 lbs of 20-day dry-aged, 100% grass-fed and finished Arkansas beef—our most popular holiday reserve for families gathering around the Christmas table.",
    regularPrice: 2140,
    salePrice: 1480,
    weightLbs: 250,
    pricePerLbLabel: "Approx. $5.92/lb",
    taxNote: "+ Tax",
    seasonalTag: "Best Seller · Holiday Special",
    sizeTier: "family",
    grade: "Premium Choice & Prime",
    agingDays: 20,
    feedType: "100% Grass Fed & Finished",
    features: [
      "20 days dry-aged for deep marbling & rich pasture flavor",
      "Save $660 with The Grassfedbeef Christmas Special",
      "100% traceable pasture-to-plate Sulphur Rock ranch beef",
      "Soup bones and organs included free upon request"
    ],
    imageUrl: "/images/pkg_half_platter.jpg",
    isPopular: true,
    contents: [
      { name: "Ribeye Steak", amount: "11 lbs" },
      { name: "Filet Mignon Steak", amount: "3.5 lbs" },
      { name: "New York Strip Steak", amount: "10 lbs" },
      { name: "Sirloin Steak", amount: "9.5 lbs" },
      { name: "Flank Steak", amount: "1.5 lbs" },
      { name: "Skirt Steak", amount: "4 lbs" },
      { name: "Tri Tip Steak", amount: "2.5 lbs" },
      { name: "Brisket", amount: "12 lbs" },
      { name: "Cubed Steak", amount: "5 lbs" },
      { name: "Chuck Roast", amount: "34 lbs" },
      { name: "Rump Roast", amount: "23.5 lbs" },
      { name: "Sirloin Tip Roast", amount: "12 lbs" },
      { name: "Short Ribs", amount: "5 lbs" },
      { name: "Fajita Meat", amount: "4 lbs" },
      { name: "Stew Meat", amount: "4.5 lbs" },
      { name: "Ground Beef (85/15)", amount: "106 lbs" }
    ]
  },
  {
    id: "three-quarter-beef",
    name: "3/4 Beef Package (375 lbs)",
    shareLabel: "3/4 Share",
    description: "Our brand-new 3/4 Family Reserve bridges the gap between a Half and Whole cow. Designed for large families, holiday hosts, or two households splitting a winter harvest with full custom butcher support.",
    regularPrice: 2890,
    salePrice: 2210,
    weightLbs: 375,
    pricePerLbLabel: "Approx. $5.89/lb",
    taxNote: "+ Tax",
    seasonalTag: "New Holiday Reserve",
    sizeTier: "reserve",
    grade: "Premium Choice & Prime",
    agingDays: 21,
    feedType: "100% Grass Fed & Finished",
    features: [
      "375 lbs of custom-cut steaks, holiday roasts & ground",
      "Perfect for large families or splitting between two homes",
      "Includes direct butcher cut-sheet consultation",
      "21 days dry-aged and double-barrier vacuum sealed"
    ],
    imageUrl: "/images/pkg_three_quarter_platter.jpg",
    contents: [
      { name: "Ribeye Steak", amount: "16.5 lbs" },
      { name: "Filet Mignon Steak", amount: "5.25 lbs" },
      { name: "New York Strip Steak", amount: "15 lbs" },
      { name: "Sirloin Steak", amount: "14.25 lbs" },
      { name: "Flank Steak", amount: "2.25 lbs" },
      { name: "Skirt Steak", amount: "6 lbs" },
      { name: "Tri Tip Steak", amount: "3.75 lbs" },
      { name: "Brisket", amount: "18 lbs" },
      { name: "Cubed Steak", amount: "7.5 lbs" },
      { name: "Chuck Roast", amount: "51 lbs" },
      { name: "Rump Roast", amount: "35.25 lbs" },
      { name: "Sirloin Tip Roast", amount: "18 lbs" },
      { name: "Short Ribs", amount: "7.5 lbs" },
      { name: "Fajita Meat", amount: "6 lbs" },
      { name: "Stew Meat", amount: "6.75 lbs" },
      { name: "Ground Beef (85/15)", amount: "159 lbs" }
    ]
  },
  {
    id: "whole-beef",
    name: "Whole Beef Package (500 lbs)",
    shareLabel: "Whole Cow",
    description: "The ultimate heritage beef harvest. With a full 500 lbs Whole Beef share, you command every detail—steak thickness, roast weight, and ground blend—guided 1-on-1 by our Sulphur Rock master butcher.",
    regularPrice: 3500,
    salePrice: 2940,
    weightLbs: 500,
    pricePerLbLabel: "Approx. $5.88/lb",
    taxNote: "+ Tax",
    seasonalTag: "Grand Christmas Special",
    sizeTier: "reserve",
    grade: "Custom Premium & Prime",
    agingDays: 21,
    feedType: "100% Grass Fed & Finished",
    features: [
      "Complete custom processing & butcher cut-sheet control",
      "Direct 1-on-1 phone consultation with our master butcher",
      "Stocks your freezer for an entire year at ~$5.88/lb",
      "Save $560 with our seasonal holiday ranch pricing"
    ],
    imageUrl: "/images/pkg_whole_platter.jpg",
    contents: [
      { name: "Ribeye Steaks", amount: "32 steaks" },
      { name: "NY Strip Steaks", amount: "32 steaks" },
      { name: "Filet Steaks", amount: "16 steaks" },
      { name: "Picanha (Rump Cap)", amount: "8 steaks" },
      { name: "Sirloin Steaks", amount: "16 steaks" },
      { name: "Flat Iron Steaks", amount: "8 steaks" },
      { name: "Skirt Steak Packs", amount: "8 packs" },
      { name: "Cubed Steak Packs", amount: "16 packs" },
      { name: "Fajita Meat Packs (1 lb)", amount: "16 packs" },
      { name: "Stew Meat Packs (1 lb)", amount: "16 packs" },
      { name: "Beef Tips Packs (1 lb)", amount: "16 packs" },
      { name: "Whole Brisket", amount: "2 whole (4 halves)" },
      { name: "Chuck Roasts", amount: "8 roasts" },
      { name: "Sirloin Tip Roasts", amount: "4 roasts" },
      { name: "Short Ribs Packs", amount: "4 packs" },
      { name: "Premium Ground Beef", amount: "220 lbs" }
    ]
  }
];

export const RANCH_INFO = {
  name: "Grassfedbeefsupply",
  address: "N Main St, Sulphur Rock, AR, 72579",
  email: "grassfedbeefsupply@gmail.com",
  phone: "+16178585413",
  facebook: "https://www.facebook.com/share/1GCSGPG2Y7/?mibextid=wwXIfr",
  businessHours: {
    weekdays: "9:00 AM - 5:00 PM",
    saturday: "9:00 AM - 12:00 PM",
    sunday: "Closed"
  }
};

export const CUT_VISUALS: Record<string, { image: string; price: string; desc: string; calories: string; category: "steak" | "roast" | "slow-cook" | "ground" }> = {
  "Ribeye Steak": {
    image: "/images/single_ribeye.png",
    price: "$24.99/lb Retail Value",
    desc: "Prized for rich, dense marbling, exceptional flavor, and supreme juiciness. Excellent for skillet searing.",
    calories: "291 kcal",
    category: "steak"
  },
  "Ribeye Steaks": {
    image: "/images/single_ribeye.png",
    price: "$24.99/lb Retail Value",
    desc: "Prized for rich, dense marbling, exceptional flavor, and supreme juiciness. Excellent for skillet searing.",
    calories: "291 kcal",
    category: "steak"
  },
  "Filet Mignon Steak": {
    image: "/images/single_filet.png",
    price: "$32.99/lb Retail Value",
    desc: "The absolute most tender steak on the animal. Unmatched buttery texture that melts in your mouth.",
    calories: "185 kcal",
    category: "steak"
  },
  "Filet Mignon Steaks": {
    image: "/images/single_filet.png",
    price: "$32.99/lb Retail Value",
    desc: "The absolute most tender steak on the animal. Unmatched buttery texture that melts in your mouth.",
    calories: "185 kcal",
    category: "steak"
  },
  "Filet Steaks": {
    image: "/images/single_filet.png",
    price: "$32.99/lb Retail Value",
    desc: "The absolute most tender steak on the animal. Unmatched buttery texture that melts in your mouth.",
    calories: "185 kcal",
    category: "steak"
  },
  "New York Strip Steak": {
    image: "/images/single_nystrip.png",
    price: "$21.99/lb Retail Value",
    desc: "A steakhouse classic. Features a robust beefy flavor with a signature firm, delicious bite.",
    calories: "220 kcal",
    category: "steak"
  },
  "NY Strip Steaks": {
    image: "/images/single_nystrip.png",
    price: "$21.99/lb Retail Value",
    desc: "A steakhouse classic. Features a robust beefy flavor with a signature firm, delicious bite.",
    calories: "220 kcal",
    category: "steak"
  },
  "Sirloin Steak": {
    image: "/images/single_sirloin.png",
    price: "$16.99/lb Retail Value",
    desc: "A lean, muscular cut that balances deep, authentic beef flavor with excellent tenderness.",
    calories: "180 kcal",
    category: "steak"
  },
  "Sirloin Steaks": {
    image: "/images/single_sirloin.png",
    price: "$16.99/lb Retail Value",
    desc: "A lean, muscular cut that balances deep, authentic beef flavor with excellent tenderness.",
    calories: "180 kcal",
    category: "steak"
  },
  "Flat Iron Steak": {
    image: "/images/single_flat_iron.png",
    price: "$18.99/lb Retail Value",
    desc: "Incredibly tender and finely textured with rich, sweet marbling throughout. A rancher's top pick.",
    calories: "200 kcal",
    category: "steak"
  },
  "Flat Iron Steaks": {
    image: "/images/single_flat_iron.png",
    price: "$18.99/lb Retail Value",
    desc: "Incredibly tender and finely textured with rich, sweet marbling throughout. A rancher's top pick.",
    calories: "200 kcal",
    category: "steak"
  },
  "Flank Steak": {
    image: "/images/single_flank.png",
    price: "$15.99/lb Retail Value",
    desc: "Long, thin cut with a prominent grain. Ideal for marinating and quick high-heat searing.",
    calories: "165 kcal",
    category: "steak"
  },
  "Skirt Steak": {
    image: "/images/single_skirt.png",
    price: "$15.99/lb Retail Value",
    desc: "Outstanding beefy depth. Excellent choice for high-heat skillet fajitas and quick stir-frys.",
    calories: "240 kcal",
    category: "steak"
  },
  "Skirt or Flank Steak": {
    image: "/images/single_skirt.png",
    price: "$15.99/lb Retail Value",
    desc: "Outstanding beefy depth. Excellent choice for high-heat skillet fajitas and quick stir-frys.",
    calories: "210 kcal",
    category: "steak"
  },
  "Skirt Steak Packs": {
    image: "/images/single_skirt.png",
    price: "$15.99/lb Retail Value",
    desc: "Outstanding beefy depth. Excellent choice for high-heat skillet fajitas and quick stir-frys.",
    calories: "240 kcal",
    category: "steak"
  },
  "Tri Tip Steak": {
    image: "/images/single_tri_tip.jpg",
    price: "$17.49/lb Retail Value",
    desc: "A triangle-shaped roast cut from the bottom sirloin, bursting with classic sirloin beef flavor.",
    calories: "190 kcal",
    category: "steak"
  },
  "Brisket": {
    image: "/images/single_brisket.png",
    price: "$12.99/lb Retail Value",
    desc: "Rich in collagen. Yields spectacular tenderness when smoked low-and-slow over hickory hardwood.",
    calories: "340 kcal",
    category: "slow-cook"
  },
  "Whole Brisket": {
    image: "/images/single_brisket.png",
    price: "$12.99/lb Retail Value",
    desc: "Rich in collagen. Yields spectacular tenderness when smoked low-and-slow over hickory hardwood.",
    calories: "340 kcal",
    category: "slow-cook"
  },
  "Cubed Steak": {
    image: "/images/single_cubed.png",
    price: "$11.99/lb Retail Value",
    desc: "Pre-tenderized by our master butcher. Highly popular for pan-frying or chicken-fried steak.",
    calories: "170 kcal",
    category: "slow-cook"
  },
  "Cubed Steaks": {
    image: "/images/single_cubed.png",
    price: "$11.99/lb Retail Value",
    desc: "Pre-tenderized by our master butcher. Highly popular for pan-frying or chicken-fried steak.",
    calories: "170 kcal",
    category: "slow-cook"
  },
  "Cubed Steak Packs": {
    image: "/images/single_cubed.png",
    price: "$11.99/lb Retail Value",
    desc: "Pre-tenderized by our master butcher. Highly popular for pan-frying or chicken-fried steak.",
    calories: "170 kcal",
    category: "slow-cook"
  },
  "Chuck Roast": {
    image: "/images/single_roast.png",
    price: "$10.99/lb Retail Value",
    desc: "Deeply beefy, marbled cut from the shoulder block. Braises down into a tender classic pot roast.",
    calories: "280 kcal",
    category: "roast"
  },
  "Chuck Roasts": {
    image: "/images/single_roast.png",
    price: "$10.99/lb Retail Value",
    desc: "Deeply beefy, marbled cut from the shoulder block. Braises down into a tender classic pot roast.",
    calories: "280 kcal",
    category: "roast"
  },
  "Rump Roast": {
    image: "/images/beef_roast_1783821952603.jpg",
    price: "$11.49/lb Retail Value",
    desc: "Lean and highly flavorful roast. Ideal for oven-roasting and slicing thin for roast beef sandwiches.",
    calories: "160 kcal",
    category: "roast"
  },
  "Sirloin Tip Roast": {
    image: "/images/beef_roast_1783821952603.jpg",
    price: "$12.49/lb Retail Value",
    desc: "A boneless, budget-friendly cut that slow roasts beautifully and carves into beautiful, tidy slices.",
    calories: "150 kcal",
    category: "roast"
  },
  "Sirloin Tip Roasts": {
    image: "/images/beef_roast_1783821952603.jpg",
    price: "$12.49/lb Retail Value",
    desc: "A boneless, budget-friendly cut that slow roasts beautifully and carves into beautiful, tidy slices.",
    calories: "150 kcal",
    category: "roast"
  },
  "Short Ribs": {
    image: "/images/short_ribs_1783821964243.jpg",
    price: "$14.99/lb Retail Value",
    desc: "Bone-in blocks of deeply marbled beef. Braises down into rich, falling-off-the-bone dinner delicacies.",
    calories: "350 kcal",
    category: "slow-cook"
  },
  "Short Ribs Packs": {
    image: "/images/short_ribs_1783821964243.jpg",
    price: "$14.99/lb Retail Value",
    desc: "Bone-in blocks of deeply marbled beef. Braises down into rich, falling-off-the-bone dinner delicacies.",
    calories: "350 kcal",
    category: "slow-cook"
  },
  "Fajita Meat": {
    image: "/images/single_fajita.png",
    price: "$12.99/lb Retail Value",
    desc: "Pre-sliced, lean steak strips ready to sizzle with peppers, onions, and traditional fajita spices.",
    calories: "170 kcal",
    category: "slow-cook"
  },
  "Fajita Meat Packs (1 lb)": {
    image: "/images/single_fajita.png",
    price: "$12.99/lb Retail Value",
    desc: "Pre-sliced, lean steak strips ready to sizzle with peppers, onions, and traditional fajita spices.",
    calories: "170 kcal",
    category: "slow-cook"
  },
  "Stew Meat": {
    image: "/images/single_stew.png",
    price: "$10.49/lb Retail Value",
    desc: "Hand-cubed boneless beef chunks. Ready to be slow-simmered into hearty winter soups or cozy stews.",
    calories: "210 kcal",
    category: "slow-cook"
  },
  "Stew Meat Packs (1 lb)": {
    image: "/images/single_stew.png",
    price: "$10.49/lb Retail Value",
    desc: "Hand-cubed boneless beef chunks. Ready to be slow-simmered into hearty winter soups or cozy stews.",
    calories: "210 kcal",
    category: "slow-cook"
  },
  "Beef Tips": {
    image: "/images/single_beef_tips.png",
    price: "$13.49/lb Retail Value",
    desc: "Tender sirloin and tenderloin tips. Cook quickly in a hot skillet with foaming butter.",
    calories: "190 kcal",
    category: "steak"
  },
  "Beef Tips Packs (1 lb)": {
    image: "/images/single_beef_tips.png",
    price: "$13.49/lb Retail Value",
    desc: "Tender sirloin and tenderloin tips. Cook quickly in a hot skillet with foaming butter.",
    calories: "190 kcal",
    category: "steak"
  },
  "Premium Ground Beef": {
    image: "/images/single_ground.png",
    price: "$8.99/lb Retail Value",
    desc: "Signature blend of lean pasture-raised beef trimmings. Rich, juicy flavor that elevates burgers.",
    calories: "287 kcal",
    category: "ground"
  },
  "Ground Beef (80/20)": {
    image: "/images/single_ground_new.png",
    price: "$8.99/lb Retail Value",
    desc: "Signature blend of 80% lean pasture beef trimmings. Rich, juicy flavor that elevates any ground recipe.",
    calories: "287 kcal",
    category: "ground"
  },
  "Ground Beef (85/15)": {
    image: "/images/single_ground_new.png",
    price: "$8.99/lb Retail Value",
    desc: "Signature blend of 85% lean pasture beef trimmings. Incredibly versatile and clean.",
    calories: "240 kcal",
    category: "ground"
  },
  "Picanha (Rump Cap)": {
    image: "/images/single_picanha.png",
    price: "$19.99/lb Retail Value",
    desc: "Brazilian steakhouse specialty. Boasts a thick, buttery fat cap that melts down beautifully.",
    calories: "260 kcal",
    category: "steak"
  }
};

export const DEFAULT_CUT_VISUAL = {
  image: "/images/single_ribeye.png",
  price: "$12.99/lb Retail Value",
  desc: "Locally raised, artisanally cut premium beef portion.",
  calories: "200 kcal",
  category: "steak" as const
};

export const getCutId = (name: string): string => {
  return "cut-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
};

export const findProductById = (id: string): BeefPackage | null => {
  const pkg = BEEF_PACKAGES.find((p) => p.id === id);
  if (pkg) return pkg;

  if (id.startsWith("cut-")) {
    // Find matching cut in CUT_VISUALS
    const foundCutName = Object.keys(CUT_VISUALS).find(
      (key) => getCutId(key) === id
    );

    if (foundCutName) {
      const visual = CUT_VISUALS[foundCutName];
      // Parse price
      const priceMatch = visual.price.match(/\$(\d+\.\d+)/);
      const price = priceMatch ? parseFloat(priceMatch[1]) : 14.99;

      return {
        id,
        name: foundCutName,
        description: visual.desc,
        regularPrice: price,
        salePrice: price,
        weightLbs: 1,
        grade: "Premium Choice",
        agingDays: 14,
        feedType: "Grass Fed & Finished",
        features: ["Hand-cut by master butcher", "Individually vacuum-sealed"],
        contents: [],
        imageUrl: visual.image,
      };
    }
  }

  return null;
};

