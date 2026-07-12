import React from "react";

interface BrandLogoProps {
  className?: string;
  darkMode: boolean;
  variant?: "header" | "sidebar";
}

export default function BrandLogo({ className = "w-full max-w-[200px]", darkMode, variant = "sidebar" }: BrandLogoProps) {
  // Determine matching background color to make the cutouts work
  const bgColor = variant === "header"
    ? (darkMode ? "#0A0A0A" : "#F8F7F4")
    : (darkMode ? "#141414" : "#F5F4F0");

  const textColor = darkMode ? "#F5F4F0" : "#1A1A1A";
  const plaqueBg = darkMode ? "#141414" : "#FFFFFF"; // Plaque should have a distinct background to contrast with its border

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 860 520"
        className="w-full h-auto select-none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ color: textColor }}
      >
        <defs>
          <g id="cleaver">
            {/* Handle */}
            <rect x="-8" y="15" width="16" height="45" rx="5" fill="currentColor" />
            <circle cx="0" cy="25" r="2" fill={bgColor} />
            <circle cx="0" cy="38" r="2" fill={bgColor} />
            <circle cx="0" cy="51" r="2" fill={bgColor} />
            
            {/* Blade */}
            <path d="M -8,15 L 8,15 L 8,0 L 22,0 C 25,-20 30,-40 30,-60 L -25,-60 L -25,0 L -8,0 Z" fill="currentColor" />
            
            {/* Hole */}
            <circle cx="-15" cy="-48" r="4.5" fill={bgColor} />
          </g>
        </defs>

        {/* 1. Cutting board silhouette */}
        <path 
          d="M 300,220 
             C 280,220 260,200 240,180
             C 200,140 180,140 140,140
             C 80,140 60,100 60,60
             C 60,20 80,-20 140,-20
             C 190,-20 220,0 260,35
             C 280,55 290,65 300,65
             L 300,10
             C 300,-5 315,-20 330,-20
             L 810,-20
             C 825,-20 840,-5 840,10
             L 840,220
             Z" 
          fill="currentColor" 
        />

        {/* Cutting board handle hole */}
        <circle cx="115" cy="60" r="28" fill={bgColor} />
        
        {/* Shadow/highlight crescent on the handle cutout */}
        <path d="M 95,45 A 28 28 0 0 0 95 75" stroke={textColor} strokeWidth="4.5" fill="none" opacity="0.15" strokeLinecap="round" />

        {/* 2. Cow silhouette inside cutting board */}
        <g transform="translate(420, -10) scale(1.6)">
          <path
            d="M 23,70 
               C 20,75 20,85 21,92
               C 21,96 23,105 23,112
               C 23,115 24,118 25,121
               C 25,123 26,123 26,121
               C 26,116 25,108 25,102
               L 30,130 L 35,130 L 34,103
               C 37,103 39,114 41,130
               L 46,130 L 43,96
               C 55,95 68,95 82,93
               C 90,92 96,102 99,114
               C 100,119 102,125 104,130
               L 109,130 L 107,101
               C 110,101 112,112 114,130
               L 119,130 L 117,88
               C 125,85 134,80 139,71
               C 141,68 145,69 149,71
               C 151,72 154,70 155,67
               C 156,65 153,64 151,63
               C 153,62 155,60 154,57
               C 153,54 149,54 147,56
               C 145,57 144,56 143,54
               C 142,52 139,52 137,54
               C 133,49 127,51 123,53
               C 100,51 75,53 50,56
               C 36,56 28,60 23,70 Z"
            fill={bgColor}
          />
        </g>

        {/* 3. Plaque/Frame with Concave Inverted Rounded Corners */}
        <path
          d="M 30,220
             L 830,220
             A 25 25 0 0 0 855,245
             L 855,395
             A 25 25 0 0 0 830,420
             L 30,420
             A 25 25 0 0 0 5,395
             L 5,245
             A 25 25 0 0 0 30,220 Z"
          fill={plaqueBg}
          stroke="currentColor"
          strokeWidth="10"
        />

        {/* 4. Text: "GRASSFED BEEF" */}
        <text
          x="430"
          y="330"
          textAnchor="middle"
          style={{
            fontSize: "82px",
            fontWeight: 900,
            fontFamily: "Georgia, serif",
            letterSpacing: "0.02em",
            fill: "currentColor"
          }}
        >
          GRASSFED BEEF
        </text>

        {/* 5. Text: "- SUPPLIES -" */}
        <text
          x="430"
          y="390"
          textAnchor="middle"
          style={{
            fontSize: "38px",
            fontWeight: 800,
            fontFamily: "Georgia, serif",
            letterSpacing: "0.06em",
            fill: "#DC2626"
          }}
        >
          - SUPPLIES -
        </text>

        {/* 6. ESTD. Text */}
        <text
          x="300"
          y="490"
          textAnchor="middle"
          style={{
            fontSize: "28px",
            fontWeight: 800,
            fontFamily: "Georgia, serif",
            letterSpacing: "0.04em",
            fill: "currentColor"
          }}
        >
          ESTD.
        </text>

        {/* 7. Crossed Cleavers */}
        <g transform="translate(430, 475)">
          <use href="#cleaver" transform="rotate(-45)" />
          <use href="#cleaver" transform="scale(-1, 1) rotate(-45)" />
        </g>

        {/* 8. 1876 Text */}
        <text
          x="560"
          y="490"
          textAnchor="middle"
          style={{
            fontSize: "28px",
            fontWeight: 800,
            fontFamily: "Georgia, serif",
            letterSpacing: "0.04em",
            fill: "currentColor"
          }}
        >
          1876
        </text>
      </svg>
    </div>
  );
}
