import React from "react";

interface BrandLogoProps {
  className?: string;
  darkMode: boolean;
  variant?: "header" | "sidebar";
}

export default function BrandLogo({
  className = "",
  darkMode,
  variant = "sidebar",
}: BrandLogoProps) {
  const isHeader = variant === "header";

  return (
    <div
      className={`flex items-center justify-center ${
        isHeader ? "shrink-0" : "w-full max-w-[200px]"
      } ${className}`}
    >
      <div
        className={`transition-all duration-300 flex items-center justify-center ${
          darkMode
            ? isHeader
              ? "bg-[#EDEBDD] px-2.5 py-1 rounded-xl shadow-xs border border-[#EDEBDD]/20"
              : "bg-[#EDEBDD] p-3 rounded-xl shadow-md border border-[#EDEBDD]/15"
            : ""
        }`}
      >
        <img
          src="/images/grassfed_logo_transparent.png"
          alt="Grassfed Beef Supplies"
          className={
            isHeader
              ? "h-10 sm:h-12 w-auto max-w-none select-none object-contain"
              : "w-full h-auto select-none object-contain"
          }
          draggable={false}
        />
      </div>
    </div>
  );
}
