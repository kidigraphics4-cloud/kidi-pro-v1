import React from "react";
import BrandLogo from "./BrandLogo";
import { RANCH_INFO } from "../data";
import { Facebook, Mail, Phone, MapPin, Snowflake } from "lucide-react";

interface FooterProps {
  darkMode: boolean;
  onNavigate: (screen: string) => void;
}

export default function Footer({ darkMode, onNavigate }: FooterProps) {
  return (
    <footer
      className={`border-t transition-colors ${
        darkMode
          ? "bg-[#151212] border-[#EDEBDD]/10 text-[#EDEBDD]/75"
          : "bg-[#E4E1D1] border-[#1B1717]/10 text-[#1B1717]/80"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand & Seasonal Wish (Original Logo Untouched) */}
          <div className="space-y-4">
            <BrandLogo darkMode={darkMode} variant="header" />
            <p className="text-sm leading-relaxed">
              Five generations of heritage pasture ranching in Sulphur Rock, Arkansas—bringing 100% grass-fed, dry-aged beef directly from our family pastures to your table.
            </p>
            <p
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                darkMode ? "text-[#EDEBDD]" : "text-[#810100]"
              }`}
            >
              <Snowflake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Merry Christmas & Warm Holiday Wishes</span>
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={RANCH_INFO.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Grassfedbeefsupply on Facebook"
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
                  darkMode
                    ? "border-[#EDEBDD]/15 hover:bg-[#810100] hover:border-[#810100] text-[#EDEBDD]"
                    : "border-[#1B1717]/15 bg-[#F6F4EA] hover:bg-[#1B1717] hover:text-[#EDEBDD] text-[#1B1717]"
                }`}
              >
                <Facebook className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="https://vt.tiktok.com/ZSXByfB6C/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Grassfedbeefsupply on TikTok"
                className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors ${
                  darkMode
                    ? "border-[#EDEBDD]/15 hover:bg-[#810100] hover:border-[#810100] text-[#EDEBDD]"
                    : "border-[#1B1717]/15 bg-[#F6F4EA] hover:bg-[#1B1717] hover:text-[#EDEBDD] text-[#1B1717]"
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  stroke="none"
                  className="w-4 h-4"
                  aria-hidden="true"
                >
                  <path d="M19.589 6.686a4.793 4.793 0 0 1-3.77-4.245V2h-3.445v13.672a2.896 2.896 0 0 1-5.201 1.743l-.002-.001.002.001a2.895 2.895 0 0 1 3.183-4.51v-3.5a6.329 6.329 0 0 0-5.394 10.692 6.33 6.33 0 0 0 10.857-4.424V8.687a8.182 8.182 0 0 0 4.773 1.526V6.79a4.831 4.831 0 0 1-1.003-.104z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Explore */}
          <div className="space-y-3.5">
            <h3
              className={`text-xs font-semibold uppercase tracking-wider ${
                darkMode ? "text-[#EDEBDD]" : "text-[#1B1717]"
              }`}
            >
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("items")}
                  className="hover:text-[#810100] dark:hover:text-[#EDEBDD] hover:underline cursor-pointer"
                >
                  Christmas Beef Specials
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("calculator")}
                  className="hover:text-[#810100] dark:hover:text-[#EDEBDD] hover:underline cursor-pointer"
                >
                  Freezer Space Planner
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("education")}
                  className="hover:text-[#810100] dark:hover:text-[#EDEBDD] hover:underline cursor-pointer"
                >
                  Butcher Advice
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("tracking")}
                  className="hover:text-[#810100] dark:hover:text-[#EDEBDD] hover:underline cursor-pointer"
                >
                  Order Tracking
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("history")}
                  className="hover:text-[#810100] dark:hover:text-[#EDEBDD] hover:underline cursor-pointer"
                >
                  Our Ranch Heritage
                </button>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-3.5">
            <h3
              className={`text-xs font-semibold uppercase tracking-wider ${
                darkMode ? "text-[#EDEBDD]" : "text-[#1B1717]"
              }`}
            >
              Support
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("faq")}
                  className="hover:text-[#810100] dark:hover:text-[#EDEBDD] hover:underline cursor-pointer"
                >
                  FAQ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("shipping")}
                  className="hover:text-[#810100] dark:hover:text-[#EDEBDD] hover:underline cursor-pointer"
                >
                  Shipping Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("returns")}
                  className="hover:text-[#810100] dark:hover:text-[#EDEBDD] hover:underline cursor-pointer"
                >
                  Returns & Refunds
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("privacy")}
                  className="hover:text-[#810100] dark:hover:text-[#EDEBDD] hover:underline cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("terms")}
                  className="hover:text-[#810100] dark:hover:text-[#EDEBDD] hover:underline cursor-pointer"
                >
                  Terms of Service
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3.5">
            <h3
              className={`text-xs font-semibold uppercase tracking-wider ${
                darkMode ? "text-[#EDEBDD]" : "text-[#1B1717]"
              }`}
            >
              Contact the Ranch
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-[#810100] dark:text-[#EDEBDD]/70" aria-hidden="true" />
                <span>
                  N Main St
                  <br />
                  Sulphur Rock, AR 72579
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0 text-[#810100] dark:text-[#EDEBDD]/70" aria-hidden="true" />
                <span>{RANCH_INFO.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 shrink-0 text-[#810100] dark:text-[#EDEBDD]/70" aria-hidden="true" />
                <span className="break-all">{RANCH_INFO.email}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div
          className={`mt-12 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs opacity-75 ${
            darkMode ? "border-[#EDEBDD]/10" : "border-[#1B1717]/10"
          }`}
        >
          <p>&copy; {new Date().getFullYear()} Grassfedbeefsupply · Ranch Heritage. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span>Ethically Pasture-Raised in Arkansas</span>
            <button
              type="button"
              onClick={() => onNavigate("admin")}
              className="hover:underline cursor-pointer font-medium"
            >
              Staff Portal
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
