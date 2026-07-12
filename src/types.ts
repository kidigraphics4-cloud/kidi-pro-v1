export interface PackageContentItem {
  name: string;
  amount: string; // e.g., "5.5 lbs" or "4 steaks"
}

export interface BeefPackage {
  id: string;
  name: string;
  description: string;
  regularPrice: number;
  salePrice: number;
  weightLbs: number; // e.g., 124
  grade: string; // e.g., "Choice Grade"
  agingDays: number; // e.g., 20
  feedType: string; // e.g., "100% Grass Fed & Finished" or "Corn & Grass Finished"
  features: string[];
  contents: PackageContentItem[];
  imageUrl: string;
  isPopular?: boolean;
}

export interface CartItem {
  packageId: string;
  quantity: number;
}

export interface User {
  name: string;
  email: string;
  phone: string;
  address: string;
  joinedDate: string;
}

export interface Message {
  id: string;
  sender: "user" | "butcher";
  text: string;
  timestamp: Date;
}

export interface Invoice {
  id: string;
  items: {
    packageId: string;
    packageName: string;
    quantity: number;
    price: number;
  }[];
  subtotal: number;
  shipping: number;
  trackingFee?: number;
  total: number;
  paymentMethod: "card" | "btc" | "doge" | "usdt";
  cryptoPaidAmount?: number;
  cryptoSymbol?: string;
  status: "paid" | "pending";
  date: string;
  shippingAddress: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
}
