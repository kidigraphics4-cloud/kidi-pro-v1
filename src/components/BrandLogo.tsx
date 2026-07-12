import React from "react";

interface BrandLogoProps {
  className?: string;
  darkMode: boolean;
  variant?: "header" | "sidebar";
}

export default function BrandLogo({ className = "w-full max-w-[200px]", darkMode, variant = "sidebar" }: BrandLogoProps) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className={`transition-colors duration-300 ${darkMode ? 'bg-white/95 p-2 rounded-xl shadow-sm' : ''}`}>
        <img
          src="/images/grassfed_logo.png"
          alt="Grassfed Beef Supplies"
          className="w-full h-auto select-none object-contain"
          draggable={false}
        />
      </div>
    </div>
  );
}
