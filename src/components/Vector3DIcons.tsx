import React, { useId } from 'react';

interface Vector3DProps {
  className?: string;
}

/**
 * Shared SVG Die-Cut 3D Sticker Wrapper
 * Renders a crisp white die-cut sticker contour + solid dark 3D offset edge
 * around multi-layered 3D shaded vector artwork, matching the uploaded 3D sticker vector aesthetic.
 */
const Sticker3DCanvas: React.FC<{
  viewBox?: string;
  className?: string;
  children: React.ReactNode;
}> = ({ viewBox = '0 0 64 64', className = 'w-8 h-8', children }) => {
  const rawId = useId().replace(/:/g, '');
  const filterId = `sticker3d_${rawId}`;

  return (
    <svg
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none shrink-0 overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <filter id={filterId} x="-25%" y="-25%" width="150%" height="150%">
          {/* Dilate alpha to create the thick white die-cut sticker border */}
          <feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="dilated" />
          <feFlood floodColor="#FFFFFF" result="whiteFill" />
          <feComposite in="whiteFill" in2="dilated" operator="in" result="whiteOutline" />

          {/* Solid 3D dark plum/charcoal offset shadow behind the white sticker border */}
          <feOffset in="dilated" dx="1.8" dy="2.8" result="offsetShadowAlpha" />
          <feFlood floodColor="#2A182D" result="darkFill" />
          <feComposite in="darkFill" in2="offsetShadowAlpha" operator="in" result="darkShadow" />

          <feMerge>
            <feMergeNode in="darkShadow" />
            <feMergeNode in="whiteOutline" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${filterId})`}>{children}</g>
    </svg>
  );
};

/**
 * 1. DealSense AI Brand Emblem (3D Financial Crystal, Golden Coin Stack & AI Star)
 */
export const Vector3DBrandEmblem: React.FC<Vector3DProps> = ({ className = 'w-11 h-11' }) => (
  <Sticker3DCanvas className={className}>
    {/* 3D Base Pedestal */}
    <path d="M10 44L32 54L54 44L32 34L10 44Z" fill="#FFD13B" />
    <path d="M10 44L32 54V60L10 50V44Z" fill="#D99B16" />
    <path d="M54 44L32 54V60L54 50V44Z" fill="#4A1D33" />

    {/* 3D Ascending Columns (Left: Coral, Mid: Purple, Right: Teal/Gold) */}
    {/* Left Column */}
    <path d="M14 28L22 24L22 42L14 46V28Z" fill="#E86F52" />
    <path d="M22 24L28 27V45L22 42V24Z" fill="#4A1D33" />
    <path d="M14 28L22 24L28 27L20 31L14 28Z" fill="#FF9E85" />

    {/* Center Column */}
    <path d="M26 18L34 14V40L26 44V18Z" fill="#7C5DFA" />
    <path d="M34 14L40 17V43L34 40V14Z" fill="#4A1D33" />
    <path d="M26 18L34 14L40 17L32 21L26 18Z" fill="#B5A4FF" />

    {/* Right Tall Column */}
    <path d="M38 10L46 6V38L38 42V10Z" fill="#2AB3A6" />
    <path d="M46 6L52 9V41L46 38V6Z" fill="#186961" />
    <path d="M38 10L46 6L52 9L44 13L38 10Z" fill="#7CE8DD" />

    {/* Floating 3D Golden Star / Crown at Apex */}
    <path
      d="M18 8L20.5 13.5L26 15.5L20.5 17.8L18 23L15.5 17.8L10 15.5L15.5 13.5L18 8Z"
      fill="#FFD13B"
    />
    <path
      d="M18 8L20.5 13.5L26 15.5L18 16.5V8Z"
      fill="#FFF0A8"
    />
  </Sticker3DCanvas>
);

/**
 * 2. Step 1 Icon: 3D Dossier Folder & Protruding Golden Contract Brief
 */
export const Vector3DFolderBrief: React.FC<Vector3DProps> = ({ className = 'w-8 h-8' }) => (
  <Sticker3DCanvas className={className}>
    {/* Back Folder Tab (Deep Plum Shadow Plane) */}
    <path
      d="M8 16C8 12.6863 10.6863 10 14 10H25L30 15H50C53.3137 15 56 17.6863 56 21V48C56 51.3137 53.3137 54 50 54H14C10.6863 54 8 51.3137 8 48V16Z"
      fill="#4A1D33"
    />
    {/* Protruding 3D Tilted Document Sheet */}
    <path d="M15 18L45 13L49 43L19 48L15 18Z" fill="#FFF9E6" />
    <path d="M20 23L39 20" stroke="#E86F52" strokeWidth="3" strokeLinecap="round" />
    <path d="M21 30L42 27" stroke="#6750A4" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M22 36L35 34" stroke="#2AB3A6" strokeWidth="2.5" strokeLinecap="round" />

    {/* Front 3D Curved Golden Folder Flap */}
    <path
      d="M8 27C8 24.7909 9.79086 23 12 23H52C54.2091 23 56 24.7909 56 27L53 50C52.6 52.5 50.5 54 48 54H14C10.6863 54 8 51.3137 8 48V27Z"
      fill="#FFD13B"
    />
    {/* 3D Shaded Fold on Front Flap */}
    <path
      d="M8 44L53.8 44L53 50C52.6 52.5 50.5 54 48 54H14C10.6863 54 8 51.3137 8 48V44Z"
      fill="#D99B16"
    />
    {/* Red/Coral Wax Seal Stamp on Folder */}
    <circle cx="42" cy="37" r="6" fill="#E86F52" />
    <circle cx="41" cy="36" r="4" fill="#FF9E85" />
  </Sticker3DCanvas>
);

/**
 * 3. Step 2 Icon: 3D AI Magic Prism Lens & Floating Sparkle Stars
 */
export const Vector3DAIScanner: React.FC<Vector3DProps> = ({ className = 'w-8 h-8' }) => (
  <Sticker3DCanvas className={className}>
    {/* 3D Tilted Tablet / Document Base */}
    <path d="M10 18L36 10L46 44L20 52L10 18Z" fill="#4A1D33" />
    <path d="M13 15L39 7L49 41L23 49L13 15Z" fill="#E8DEF8" />
    <path d="M19 22L36 17" stroke="#6750A4" strokeWidth="3" strokeLinecap="round" />
    <path d="M21 29L38 24" stroke="#E86F52" strokeWidth="3" strokeLinecap="round" />
    <path d="M23 36L33 33" stroke="#2AB3A6" strokeWidth="3" strokeLinecap="round" />

    {/* 3D Magnifying Lens / AI Ring */}
    <circle cx="38" cy="36" r="14" fill="#4A1D33" />
    <circle cx="36" cy="34" r="13" fill="#FFD13B" />
    <circle cx="36" cy="34" r="9" fill="#2AB3A6" />
    {/* Specular Glass Highlight */}
    <path d="M31 29C33 27 36 27 38 28" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />

    {/* 3D Handle */}
    <path d="M46 44L56 54L51 58L42 48L46 44Z" fill="#E86F52" />
    <path d="M51 58L56 54L58 56L53 60L51 58Z" fill="#4A1D33" />

    {/* Golden 3D Sparkle */}
    <path d="M14 38L16.5 43L22 45L16.5 47L14 52L11.5 47L6 45L11.5 43L14 38Z" fill="#FFD13B" />
  </Sticker3DCanvas>
);

/**
 * 4. Step 3 Icon: 3D Financial Calculator & Stacked Golden SAR Coins
 */
export const Vector3DCalculatorVault: React.FC<Vector3DProps> = ({ className = 'w-8 h-8' }) => (
  <Sticker3DCanvas className={className}>
    {/* 3D Calculator Extruded Body */}
    <rect x="12" y="10" width="32" height="46" rx="7" fill="#4A1D33" />
    <rect x="9" y="7" width="32" height="46" rx="7" fill="#7C5DFA" />
    {/* Screen Well */}
    <rect x="14" y="12" width="22" height="11" rx="3" fill="#2AB3A6" />
    <path d="M17 17H32" stroke="#FFF9E6" strokeWidth="2.5" strokeLinecap="round" />

    {/* 3D Raised Keypad Buttons */}
    <circle cx="17" cy="31" r="3" fill="#FFF9E6" />
    <circle cx="25" cy="31" r="3" fill="#FFF9E6" />
    <circle cx="33" cy="31" r="3" fill="#E86F52" />
    <circle cx="17" cy="40" r="3" fill="#FFF9E6" />
    <circle cx="25" cy="40" r="3" fill="#FFF9E6" />
    <rect x="30" y="37" width="6" height="11" rx="3" fill="#FFD13B" />

    {/* 3D Stacked Golden Coin Cylinder in Foreground */}
    <path d="M36 38C36 34.5 41 32 47 32C53 32 58 34.5 58 38V52C58 55.5 53 58 47 58C41 58 36 55.5 36 52V38Z" fill="#D99B16" />
    <ellipse cx="47" cy="38" rx="11" ry="5" fill="#FFD13B" />
    <path d="M36 44C36 47.5 41 50 47 50C53 50 58 47.5 58 44" stroke="#4A1D33" strokeWidth="2" />
    <path d="M36 49C36 52.5 41 55 47 55C53 55 58 52.5 58 49" stroke="#4A1D33" strokeWidth="2" />
  </Sticker3DCanvas>
);

/**
 * 5. Step 4 Icon: 3D Isometric Analytics Bars & Rising Profit Arrow
 */
export const Vector3DChartAnalytics: React.FC<Vector3DProps> = ({ className = 'w-8 h-8' }) => (
  <Sticker3DCanvas className={className}>
    {/* 3D Isometric Base Platform */}
    <path d="M6 48L32 58L58 48L32 38L6 48Z" fill="#E8DEF8" />
    <path d="M6 48L32 58V62L6 52V48Z" fill="#7C5DFA" />
    <path d="M58 48L32 58V62L58 52V48Z" fill="#4A1D33" />

    {/* Bar 1 (Coral) */}
    <rect x="12" y="30" width="9" height="18" rx="2" fill="#E86F52" />
    <path d="M21 30L25 27V45L21 48V30Z" fill="#4A1D33" />

    {/* Bar 2 (Golden Yellow) */}
    <rect x="26" y="21" width="9" height="27" rx="2" fill="#FFD13B" />
    <path d="M35 21L39 18V45L35 48V21Z" fill="#D99B16" />

    {/* Bar 3 (Teal) */}
    <rect x="40" y="11" width="9" height="37" rx="2" fill="#2AB3A6" />
    <path d="M49 11L53 8V45L49 48V11Z" fill="#4A1D33" />

    {/* 3D Extruded Rising Trend Ribbon */}
    <path
      d="M12 24L26 15L34 19L48 6"
      stroke="#4A1D33"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11 22L25 13L33 17L47 4"
      stroke="#FFD13B"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M41 4H48V11" stroke="#FFD13B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </Sticker3DCanvas>
);

/**
 * 6. Step 5 Icon: 3D Signed Executive Scroll & Golden Award Seal
 */
export const Vector3DApprovalSeal: React.FC<Vector3DProps> = ({ className = 'w-8 h-8' }) => (
  <Sticker3DCanvas className={className}>
    {/* 3D Rolled Parchment Scroll */}
    <rect x="13" y="8" width="34" height="46" rx="5" fill="#4A1D33" />
    <rect x="10" y="6" width="34" height="46" rx="5" fill="#FFF9E6" />
    {/* Top Scroll Roll */}
    <rect x="7" y="5" width="40" height="8" rx="4" fill="#FFD13B" />
    <circle cx="45" cy="9" r="4" fill="#4A1D33" />

    {/* Document Lines */}
    <path d="M17 20H36" stroke="#4A1D33" strokeWidth="3" strokeLinecap="round" />
    <path d="M17 27H34" stroke="#7C5DFA" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M17 34H28" stroke="#E86F52" strokeWidth="2.5" strokeLinecap="round" />

    {/* 3D Ribbons Hanging Below Seal */}
    <path d="M39 43L35 59L41 55L45 59L43 43" fill="#E86F52" />
    <path d="M45 43L49 58L53 53L58 56L51 42" fill="#4A1D33" />

    {/* 3D Golden Starburst Wax Seal with Emerald Check */}
    <circle cx="44" cy="39" r="12" fill="#4A1D33" />
    <circle cx="42" cy="37" r="12" fill="#FFD13B" />
    <circle cx="42" cy="37" r="8.5" fill="#2AB3A6" />
    <path
      d="M38 37L41 40L47 34"
      stroke="#FFFFFF"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Sticker3DCanvas>
);

/**
 * 7. Large Hero 3D Cloud Upload & Flying Brief Illustration (For Step 1 Dropzone)
 */
export const Vector3DCloudUpload: React.FC<Vector3DProps> = ({ className = 'w-20 h-20' }) => (
  <Sticker3DCanvas className={className}>
    {/* Back 3D Cloud Shadow Layer */}
    <path
      d="M18 46H49C55.0751 46 60 41.0751 60 35C60 29.4 55.8 24.8 50.4 24.1C48.8 15.5 41.3 9 32.2 9C22.1 9 14 17.1 14 27.2C14 27.6 14 28 14.1 28.4C9.5 30 6 34.4 6 39.6C6 45.2 11.4 46 18 46Z"
      fill="#4A1D33"
    />
    {/* Main Puffy 3D Cloud Body */}
    <path
      d="M16 43H47C53.0751 43 58 38.0751 58 32C58 26.4 53.8 21.8 48.4 21.1C46.8 12.5 39.3 6 30.2 6C20.1 6 12 14.1 12 24.2C12 24.6 12 25 12.1 25.4C7.5 27 4 31.4 4 36.6C4 42.2 9.4 43 16 43Z"
      fill="#E8DEF8"
    />
    {/* Warm Sunlight Rim Highlight on Cloud */}
    <path
      d="M18 18C20 12 26 9 32 10"
      stroke="#FFFFFF"
      strokeWidth="3"
      strokeLinecap="round"
    />

    {/* 3D Extruded Golden Upload Arrow */}
    <path d="M33 20L46 34H38V54H28V34H20L33 20Z" fill="#4A1D33" />
    <path d="M31 18L44 32H36V52H26V32H18L31 18Z" fill="#FFD13B" />
    <path d="M31 18L44 32H36V52H31V18Z" fill="#D99B16" />

    {/* Floating Mini 3D Coral Tag & Teal Sparkle */}
    <rect x="8" y="45" width="12" height="9" rx="3" transform="rotate(-12 8 45)" fill="#E86F52" />
    <circle cx="51" cy="48" r="4.5" fill="#2AB3A6" />
  </Sticker3DCanvas>
);

/**
 * 8. 3D Database Cylinders & Coin Stack (For Load Sample Simulated Deal)
 */
export const Vector3DDatabasePresets: React.FC<Vector3DProps> = ({ className = 'w-7 h-7' }) => (
  <Sticker3DCanvas className={className}>
    {/* Bottom Cylinder Tier */}
    <path d="M12 38V48C12 52.4 21 56 32 56C43 56 52 52.4 52 48V38H12Z" fill="#4A1D33" />
    <path d="M12 36V46C12 50.4 21 54 32 54C43 54 52 50.4 52 46V36H12Z" fill="#2AB3A6" />

    {/* Middle Cylinder Tier */}
    <path d="M12 24V34C12 38.4 21 42 32 42C43 42 52 38.4 52 34V24H12Z" fill="#7C5DFA" />

    {/* Top Golden Cylinder Tier */}
    <path d="M12 14V23C12 27.4 21 31 32 31C43 31 52 27.4 52 23V14H12Z" fill="#D99B16" />
    <ellipse cx="32" cy="14" rx="20" ry="7" fill="#FFD13B" />

    {/* Status Gem Dots */}
    <circle cx="42" cy="24" r="2.2" fill="#FFF9E6" />
    <circle cx="42" cy="35" r="2.2" fill="#FFD13B" />
    <circle cx="42" cy="46" r="2.2" fill="#FFF9E6" />
  </Sticker3DCanvas>
);

/**
 * 9. 3D Ascending Profit Trend & Golden Coin (For Expected Margin KPI)
 */
export const Vector3DTrendUp: React.FC<Vector3DProps> = ({ className = 'w-9 h-9' }) => (
  <Sticker3DCanvas className={className}>
    {/* 3D Golden Coin Disc Backdrop */}
    <circle cx="30" cy="34" r="21" fill="#4A1D33" />
    <circle cx="28" cy="32" r="21" fill="#FFD13B" />
    <circle cx="28" cy="32" r="16" fill="#FFF0A8" />

    {/* 3D Extruded Teal & Emerald Lightning Trend Arrow */}
    <path
      d="M12 44L26 30L35 38L54 16"
      stroke="#4A1D33"
      strokeWidth="8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10 42L24 28L33 36L52 14"
      stroke="#2AB3A6"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M39 14H52V27"
      stroke="#2AB3A6"
      strokeWidth="7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Sticker3DCanvas>
);

/**
 * 10. 3D Faceted Guardian Risk Shield (For Composite Risk KPI & Risk Sections)
 */
export const Vector3DRiskShield: React.FC<Vector3DProps> = ({ className = 'w-9 h-9' }) => (
  <Sticker3DCanvas className={className}>
    {/* 3D Shield Dark Base Extrusion */}
    <path
      d="M34 8L54 16V32C54 45.5 45.2 55.8 34 60C22.8 55.8 14 45.5 14 32V16L34 8Z"
      fill="#4A1D33"
    />
    {/* Left Lit Shield Plane (Golden Yellow) */}
    <path
      d="M32 6L12 14V30C12 43.5 20.8 53.8 32 58V6Z"
      fill="#FFD13B"
    />
    {/* Right Shaded Shield Plane (Coral/Amber) */}
    <path
      d="M32 6L52 14V30C52 43.5 43.2 53.8 32 58V6Z"
      fill="#E86F52"
    />
    {/* Inner 3D Emblem Exclamation / Radar Core */}
    <path d="M32 18V36" stroke="#4A1D33" strokeWidth="5.5" strokeLinecap="round" />
    <circle cx="32" cy="45" r="3.2" fill="#4A1D33" />
  </Sticker3DCanvas>
);

/**
 * 11. 3D Faceted AI Crystal Orb & Orbiting Stars (For AI Confidence & AI Panels)
 */
export const Vector3DAISparkleOrb: React.FC<Vector3DProps> = ({ className = 'w-9 h-9' }) => (
  <Sticker3DCanvas className={className}>
    {/* 3D Magic Crystal Gem */}
    <path d="M34 8L52 24L34 56L16 24L34 8Z" fill="#4A1D33" />
    <path d="M32 6L50 22L32 54L14 22L32 6Z" fill="#7C5DFA" />
    {/* Facet Planes */}
    <path d="M32 6L32 54L14 22L32 6Z" fill="#B5A4FF" />
    <path d="M14 22H50L32 54L14 22Z" fill="#6750A4" />
    <path d="M23 22L32 6L41 22H23Z" fill="#E8DEF8" />

    {/* Orbiting 3D Golden Stars */}
    <path
      d="M50 8L52 13L57 15L52 17L50 22L48 17L43 15L48 13L50 8Z"
      fill="#FFD13B"
    />
    <path
      d="M13 36L15 40L19 42L15 44L13 48L11 44L7 42L11 40L13 36Z"
      fill="#E86F52"
    />
  </Sticker3DCanvas>
);

/**
 * 12. 3D Rules Engine Balance Scale & Governance Gear
 */
export const Vector3DRulesEngineGear: React.FC<Vector3DProps> = ({ className = 'w-9 h-9' }) => (
  <Sticker3DCanvas className={className}>
    {/* 3D Base Pedestal */}
    <rect x="18" y="50" width="32" height="8" rx="4" fill="#4A1D33" />
    <rect x="16" y="48" width="32" height="7" rx="3.5" fill="#FFD13B" />

    {/* Central Pillar */}
    <rect x="29" y="14" width="6" height="36" rx="3" fill="#4A1D33" />
    <rect x="28" y="14" width="4" height="36" rx="2" fill="#E86F52" />

    {/* Crossbar */}
    <path d="M12 22L52 18" stroke="#4A1D33" strokeWidth="5" strokeLinecap="round" />
    <path d="M12 20L52 16" stroke="#FFD13B" strokeWidth="4" strokeLinecap="round" />

    {/* Left Scale Bowl (Teal) */}
    <path d="M6 34H22L19 42C17.5 45 10.5 45 9 42L6 34Z" fill="#2AB3A6" />
    <path d="M14 21L8 34M14 21L20 34" stroke="#4A1D33" strokeWidth="2" />

    {/* Right Scale Bowl (Purple) */}
    <path d="M42 30H58L55 38C53.5 41 46.5 41 45 38L42 30Z" fill="#7C5DFA" />
    <path d="M50 17L44 30M50 17L56 30" stroke="#4A1D33" strokeWidth="2" />

    {/* Top Crown Jewel */}
    <circle cx="31" cy="12" r="5" fill="#FFD13B" />
  </Sticker3DCanvas>
);

/**
 * 13. 3D Partner Revenue-Sharing Interlocking Cubes / Rings
 */
export const Vector3DPartnerHandshake: React.FC<Vector3DProps> = ({ className = 'w-9 h-9' }) => (
  <Sticker3DCanvas className={className}>
    {/* Left 3D Isometric Cube (Elm Share - Purple/Gold) */}
    <path d="M24 12L40 20L24 28L8 20L24 12Z" fill="#FFD13B" />
    <path d="M8 20L24 28V46L8 38V20Z" fill="#7C5DFA" />
    <path d="M40 20L24 28V46L40 38V20Z" fill="#4A1D33" />

    {/* Right Interlocking 3D Isometric Cube (Partner Share - Teal/Coral) */}
    <path d="M42 22L58 30L42 38L26 30L42 22Z" fill="#7CE8DD" />
    <path d="M26 30L42 38V56L26 48V30Z" fill="#2AB3A6" />
    <path d="M58 30L42 38V56L58 48V30Z" fill="#E86F52" />
  </Sticker3DCanvas>
);

/**
 * 14. 3D Glowing Idea Lightbulb (For AI Key Findings)
 */
export const Vector3DLightbulbIdea: React.FC<Vector3DProps> = ({ className = 'w-8 h-8' }) => (
  <Sticker3DCanvas className={className}>
    {/* Screw Base */}
    <rect x="24" y="44" width="16" height="12" rx="4" fill="#4A1D33" />
    <rect x="23" y="43" width="16" height="9" rx="3" fill="#7C5DFA" />

    {/* 3D Bulb Globe */}
    <circle cx="33" cy="26" r="17" fill="#D99B16" />
    <circle cx="31" cy="24" r="17" fill="#FFD13B" />
    {/* Warm Highlight */}
    <circle cx="25" cy="18" r="6" fill="#FFF9E6" />

    {/* Inner Filament */}
    <path
      d="M27 34V26L31 22L35 26V34"
      stroke="#E86F52"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Sticker3DCanvas>
);

/**
 * 15. 3D Overlapping Strategy Speech Bubbles (For Client Objections & Playbook)
 */
export const Vector3DChatObjection: React.FC<Vector3DProps> = ({ className = 'w-8 h-8' }) => (
  <Sticker3DCanvas className={className}>
    {/* Back Bubble (Coral) */}
    <path
      d="M12 12H40C43.3 12 46 14.7 46 18V34C46 37.3 43.3 40 40 40H22L12 48V40C9.8 40 8 38.2 8 36V18C8 14.7 9.8 12 12 12Z"
      fill="#4A1D33"
    />
    <path
      d="M10 10H38C41.3 10 44 12.7 44 16V32C44 35.3 41.3 38 38 38H20L10 46V38C7.8 38 6 36.2 6 34V16C6 12.7 7.8 10 10 10Z"
      fill="#E86F52"
    />

    {/* Front Counter-Response Bubble (Golden Yellow & Teal) */}
    <path
      d="M26 24H52C55.3 24 58 26.7 58 30V44C58 47.3 55.3 50 52 50V57L43 50H26C22.7 50 20 47.3 20 44V30C20 26.7 22.7 24 26 24Z"
      fill="#FFD13B"
    />
    <path d="M28 34H50" stroke="#4A1D33" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M28 41H42" stroke="#2AB3A6" strokeWidth="3.5" strokeLinecap="round" />
  </Sticker3DCanvas>
);

/**
 * 16. 3D Executive Sign-Off Stamp / Gavel (For Step 5 Human-in-the-Loop Sign-Off)
 */
export const Vector3DExecutiveSign: React.FC<Vector3DProps> = ({ className = 'w-9 h-9' }) => (
  <Sticker3DCanvas className={className}>
    {/* Stamp Base Pad */}
    <ellipse cx="32" cy="51" rx="20" ry="7" fill="#4A1D33" />
    <ellipse cx="32" cy="48" rx="20" ry="7" fill="#2AB3A6" />
    <ellipse cx="32" cy="45" rx="16" ry="5" fill="#FFD13B" />

    {/* 3D Turned Wooden/Golden Handle */}
    <path
      d="M25 24C25 24 22 10 32 10C42 10 39 24 39 24L43 43H21L25 24Z"
      fill="#4A1D33"
    />
    <path
      d="M24 23C24 23 21 9 31 9C41 9 38 23 38 23L41 42H20L24 23Z"
      fill="#E86F52"
    />
    <circle cx="31" cy="15" r="6" fill="#FFD13B" />
  </Sticker3DCanvas>
);

/**
 * 17. 3D Pocket Chronometer (For Target Timeline)
 */
export const Vector3DClockTimeline: React.FC<Vector3DProps> = ({ className = 'w-9 h-9' }) => (
  <Sticker3DCanvas className={className}>
    {/* Top Crown Button */}
    <rect x="27" y="5" width="10" height="6" rx="2" fill="#FFD13B" />
    {/* Outer 3D Watch Body */}
    <circle cx="34" cy="36" r="22" fill="#4A1D33" />
    <circle cx="32" cy="34" r="22" fill="#FFD13B" />
    <circle cx="32" cy="34" r="16" fill="#FFF9E6" />

    {/* Clock Hands */}
    <path
      d="M32 23V34L41 39"
      stroke="#E86F52"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="32" cy="34" r="3.5" fill="#4A1D33" />
  </Sticker3DCanvas>
);

/**
 * 18. 3D Stacked SAR Currency Bills & Gold Ingot (For Initial Budget Mentions)
 */
export const Vector3DBanknoteSAR: React.FC<Vector3DProps> = ({ className = 'w-9 h-9' }) => (
  <Sticker3DCanvas className={className}>
    {/* Bottom Stack Extrusion */}
    <rect x="8" y="22" width="48" height="28" rx="5" fill="#4A1D33" />
    {/* Middle Bill Layer */}
    <rect x="6" y="18" width="48" height="28" rx="5" fill="#186961" />
    {/* Top Bill Layer */}
    <rect x="6" y="14" width="48" height="28" rx="5" fill="#2AB3A6" />

    {/* Central Golden Currency Band & Medallion */}
    <rect x="24" y="14" width="12" height="28" fill="#FFD13B" />
    <circle cx="30" cy="28" r="7" fill="#E86F52" />
    <circle cx="30" cy="28" r="3.5" fill="#FFF9E6" />
  </Sticker3DCanvas>
);

/**
 * 19. 3D Printer & Stamped Report (For Print / Save as PDF)
 */
export const Vector3DPrinterDoc: React.FC<Vector3DProps> = ({ className = 'w-6 h-6' }) => (
  <Sticker3DCanvas className={className}>
    {/* Top Paper Tray */}
    <rect x="18" y="8" width="28" height="14" rx="2" fill="#FFF9E6" />
    {/* Printer Body */}
    <rect x="10" y="22" width="46" height="24" rx="6" fill="#4A1D33" />
    <rect x="8" y="20" width="46" height="24" rx="6" fill="#7C5DFA" />
    {/* Emerging Printed Sheet */}
    <rect x="18" y="36" width="28" height="20" rx="2" fill="#FFD13B" />
    <path d="M23 43H41M23 49H35" stroke="#4A1D33" strokeWidth="3" strokeLinecap="round" />
    <circle cx="45" cy="28" r="3" fill="#2AB3A6" />
  </Sticker3DCanvas>
);

/**
 * 20. 3D Checkmark Medal Badge (For Completed Steps & Go Verdicts)
 */
export const Vector3DCheckBadge: React.FC<Vector3DProps> = ({ className = 'w-7 h-7' }) => (
  <Sticker3DCanvas className={className}>
    <circle cx="34" cy="34" r="22" fill="#4A1D33" />
    <circle cx="32" cy="32" r="22" fill="#2AB3A6" />
    <circle cx="32" cy="32" r="16" fill="#FFD13B" />
    <path
      d="M23 32L29 38L42 25"
      stroke="#4A1D33"
      strokeWidth="5.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Sticker3DCanvas>
);

/**
 * 21. 3D Warning Beacon Badge (For Conditional / No-Go / Simulation Banner)
 */
export const Vector3DWarningAlert: React.FC<Vector3DProps> = ({ className = 'w-7 h-7' }) => (
  <Sticker3DCanvas className={className}>
    <path d="M34 10L58 52H10L34 10Z" fill="#4A1D33" />
    <path d="M32 8L56 50H8L32 8Z" fill="#FFD13B" />
    <path d="M32 8L56 50H32V8Z" fill="#E86F52" />
    <path d="M32 23V36" stroke="#4A1D33" strokeWidth="5" strokeLinecap="round" />
    <circle cx="32" cy="43" r="3" fill="#4A1D33" />
  </Sticker3DCanvas>
);

/**
 * 22. 3D Showcase Hero Sticker Character/Illustration (Executive Advisor Owl / Genie Carpet Briefcase)
 * A rich 3D hand-crafted sticker illustration in the exact yellow/burgundy/coral/lavender palette
 * of the user's reference image, depicting an airborne 3D Golden Magic Briefcase & Financial Compass!
 */
export const Vector3DHeroIllustration: React.FC<Vector3DProps> = ({ className = 'w-28 h-28' }) => (
  <Sticker3DCanvas viewBox="0 0 120 120" className={className}>
    {/* Dynamic Soaring Broom/Magic Ribbon Trail in Burgundy & Gold */}
    <path
      d="M12 82C32 92 64 90 106 64"
      stroke="#4A1D33"
      strokeWidth="9"
      strokeLinecap="round"
    />
    <path
      d="M12 79C32 89 64 87 106 61"
      stroke="#E86F52"
      strokeWidth="6"
      strokeLinecap="round"
    />

    {/* Floating 3D Golden Carpet / Winged Platform */}
    <path
      d="M22 72C40 62 72 64 98 76L84 96C62 86 36 86 16 92L22 72Z"
      fill="#4A1D33"
    />
    <path
      d="M20 68C38 58 70 60 96 72L82 92C60 82 34 82 14 88L20 68Z"
      fill="#FFD13B"
    />
    {/* Shaded Pleats on Golden Carpet (Matching the Yellow/Plum folds in reference image) */}
    <path d="M42 74L34 86L46 85L42 74Z" fill="#4A1D33" />
    <path d="M62 76L56 87L68 88L62 76Z" fill="#4A1D33" />
    <path d="M24 72L18 87L30 85L24 72Z" fill="#D99B16" />

    {/* 3D Floating Executive Treasure Chest / Deal Gift Box with Ribbon (Matching Gift Box in reference) */}
    <path d="M40 32L72 26L78 62L46 68L40 32Z" fill="#4A1D33" />
    <path d="M37 30L69 24L75 60L43 66L37 30Z" fill="#E86F52" />
    <path d="M53 27L69 24L75 60L59 63L53 27Z" fill="#D4573B" />
    {/* Vertical & Horizontal Ribbon on Deal Box */}
    <path d="M51 27L57 63" stroke="#FFD13B" strokeWidth="6" />
    <path d="M39 46L73 40" stroke="#FFD13B" strokeWidth="6" />
    {/* Ribbon Bow on Top */}
    <path
      d="M51 25C44 16 36 22 44 27C51 25 51 25 51 25ZM51 25C56 14 66 19 57 25C51 25 51 25 51 25Z"
      fill="#E86F52"
      stroke="#4A1D33"
      strokeWidth="2.5"
    />

    {/* 3D Soaring Wizard/Advisor Hat / Golden Decision Spire on Top-Right */}
    <path
      d="M72 34C84 26 92 10 86 6C98 10 102 28 96 42L108 50C94 54 78 46 72 34Z"
      fill="#FFD13B"
    />
    <path
      d="M72 34C80 28 87 16 86 6C91 12 91 26 85 38L72 34Z"
      fill="#E86F52"
    />
    <ellipse cx="88" cy="42" rx="18" ry="6" transform="rotate(22 88 42)" fill="#4A1D33" />

    {/* Floating 3D Teal & Lavender Coins / Stars */}
    <circle cx="24" cy="40" r="8" fill="#2AB3A6" />
    <circle cx="22" cy="38" r="5" fill="#7CE8DD" />
    <path
      d="M96 14L98.5 19.5L104 22L98.5 24.5L96 30L93.5 24.5L88 22L93.5 19.5L96 14Z"
      fill="#FFD13B"
    />
  </Sticker3DCanvas>
);

/**
 * 23. 3D Embossed & Distressed Executive Document Stamp (Dynamic: GO / CONDITIONAL / NO-GO)
 * Inspired by the circular ring + curved text + stars + diagonal bold banner stamp reference,
 * enhanced with 3D ink bevel extrusion, paper emboss highlights, and organic grunge distress lines.
 */
export const Vector3DDecisionStamp: React.FC<{
  decision: 'Go' | 'Conditional' | 'No-Go';
  dealCode?: string;
  className?: string;
}> = ({ decision, dealCode = 'ELM-2026', className = 'w-40 h-40' }) => {
  const uid = useId().replace(/:/g, '');
  const topArcId = `stampTopArc_${uid}`;
  const bottomArcId = `stampBottomArc_${uid}`;
  const filter3dId = `stamp3dEmboss_${uid}`;
  const grungeMaskId = `stampGrungeMask_${uid}`;

  // Palette & Copy based on Authorized Decision
  const config =
    decision === 'Go'
      ? {
          mainColor: '#0B7A58', // Rich Emerald Stamp Ink
          lightRim: '#14A377',
          dark3dShadow: '#053B2A',
          paperTint: '#ECFDF5',
          bannerText: 'APPROVED • GO',
          topArcText: 'ELM COMMERCIAL COMMITTEE',
          bottomArcText: 'FEASIBLE • AUTHORIZED',
          subRibbon: '100% VERIFIED',
        }
      : decision === 'Conditional'
      ? {
          mainColor: '#B45309', // Rich Amber/Bronze Stamp Ink
          lightRim: '#D97706',
          dark3dShadow: '#632B04',
          paperTint: '#FFFBEB',
          bannerText: 'CONDITIONAL',
          topArcText: 'ELM COMMERCIAL COMMITTEE',
          bottomArcText: 'SUBJECT TO CAP • REVIEW',
          subRibbon: 'VP ESCALATION',
        }
      : {
          mainColor: '#B91C1C', // Deep Crimson Red Stamp Ink (Matches reference image)
          lightRim: '#DC2626',
          dark3dShadow: '#630D0D',
          paperTint: '#FEF2F2',
          bannerText: 'NO-GO • REJECT',
          topArcText: 'ELM COMMERCIAL COMMITTEE',
          bottomArcText: 'BELOW HURDLE • DECLINED',
          subRibbon: 'NOT AUTHORIZED',
        };

  return (
    <svg
      viewBox="0 0 260 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none shrink-0 overflow-visible ${className}`}
      aria-label={`Official 3D Stamp: ${config.bannerText}`}
    >
      <defs>
        {/* 3D Raised Ink & Paper Emboss Filter */}
        <filter id={filter3dId} x="-20%" y="-20%" width="140%" height="140%">
          {/* White Die-Cut Paper Emboss Rim */}
          <feMorphology in="SourceAlpha" operator="dilate" radius="1.6" result="embossRimAlpha" />
          <feFlood floodColor="#FFFFFF" floodOpacity="0.92" result="whiteRimColor" />
          <feComposite in="whiteRimColor" in2="embossRimAlpha" operator="in" result="whiteRim" />

          {/* 3D Solid Ink Extrusion Depth (Bottom-Right 3D Thickness) */}
          <feOffset in="SourceAlpha" dx="2.4" dy="3.2" result="extrudeAlpha" />
          <feFlood floodColor={config.dark3dShadow} result="extrudeColor" />
          <feComposite in="extrudeColor" in2="extrudeAlpha" operator="in" result="extrude3D" />

          {/* Soft Ambient Contact Shadow on the Document Paper */}
          <feDropShadow
            dx="3"
            dy="5"
            stdDeviation="3.5"
            floodColor={config.dark3dShadow}
            floodOpacity="0.28"
            result="paperShadow"
          />

          <feMerge>
            <feMergeNode in="paperShadow" />
            <feMergeNode in="whiteRim" />
            <feMergeNode in="extrude3D" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Circular Text Paths for Curved Stamp Lettering */}
        {/* Top semicircle: left to right, centered in the ring channel (r=77) */}
        <path
          id={topArcId}
          d="M 53,130 A 77,77 0 1,1 207,130"
        />
        {/* Bottom semicircle: left to right along bottom arc (r=86) */}
        <path
          id={bottomArcId}
          d="M 44,130 A 86,86 0 0,0 216,130"
        />

        {/* Grunge / Distressed Ink Texture Mask (Creates authentic weathered stamp cracks) */}
        <mask id={grungeMaskId}>
          <rect x="0" y="0" width="260" height="260" fill="white" />
          {/* Organic Distress Cracks & Ink Texture Scratches */}
          <g stroke="black" strokeLinecap="round">
            <path d="M22 88L74 112L98 96" strokeWidth="2.2" />
            <path d="M165 42L142 89L178 105" strokeWidth="1.8" />
            <path d="M40 165L95 144L118 175" strokeWidth="2.4" />
            <path d="M150 185L195 152L225 168" strokeWidth="2.0" />
            <path d="M78 36L108 78" strokeWidth="1.6" />
            <path d="M188 78L235 95" strokeWidth="2.3" />
            <path d="M60 210L112 182" strokeWidth="1.9" />
            <path d="M122 108L144 156" strokeWidth="2.1" />
            <path d="M30 132L86 125" strokeWidth="1.7" />
            <path d="M174 132L232 118" strokeWidth="2.2" />
            {/* Fine Speckles */}
            <circle cx="85" cy="62" r="2.2" fill="black" />
            <circle cx="172" cy="68" r="2.6" fill="black" />
            <circle cx="195" cy="122" r="2.0" fill="black" />
            <circle cx="68" cy="148" r="2.5" fill="black" />
            <circle cx="145" cy="202" r="2.4" fill="black" />
            <circle cx="112" cy="198" r="1.9" fill="black" />
            <circle cx="104" cy="128" r="2.3" fill="black" />
            <circle cx="158" cy="118" r="2.1" fill="black" />
          </g>
        </mask>
      </defs>

      {/* Main 3D Embossed Stamp Group tilted at an authentic -17 degree angle */}
      <g filter={`url(#${filter3dId})`} transform="rotate(-17 130 130)">
        <g mask={`url(#${grungeMaskId})`}>
          {/* 1. Outer Thick Stamp Ring */}
          <circle
            cx="130"
            cy="130"
            r="108"
            stroke={config.mainColor}
            strokeWidth="8"
          />
          {/* 3D Inner Highlight Rim on Outer Ring */}
          <circle
            cx="129"
            cy="129"
            r="105"
            stroke={config.lightRim}
            strokeWidth="1.5"
          />

          {/* 2. Second Concentric Tracking Ring */}
          <circle
            cx="130"
            cy="130"
            r="99"
            stroke={config.mainColor}
            strokeWidth="2.8"
          />

          {/* 3. Inner Ring Framing the Center Crescent */}
          <circle
            cx="130"
            cy="130"
            r="63"
            stroke={config.mainColor}
            strokeWidth="2.8"
          />

          {/* 4. Inner Filled Solid Stamp Medallion with 5-Star Arcs */}
          <circle
            cx="130"
            cy="130"
            r="57"
            fill={config.mainColor}
          />

          {/* Top 5-Star Cluster inside Upper Half-Moon Crescent (White Knockout Stars) */}
          <g fill="#FFFFFF">
            {/* Center Large Top Star */}
            <path d="M130 76L133.5 83.2L141.5 84.3L135.7 89.9L137.1 97.8L130 94.1L122.9 97.8L124.3 89.9L118.5 84.3L126.5 83.2L130 76Z" />
            {/* Left Medium Star */}
            <path d="M107 81L109.2 85.5L114.2 86.2L110.6 89.7L111.5 94.6L107 92.3L102.5 94.6L103.4 89.7L99.8 86.2L104.8 85.5L107 81Z" />
            {/* Right Medium Star */}
            <path d="M153 81L155.2 85.5L160.2 86.2L156.6 89.7L157.5 94.6L153 92.3L148.5 94.6L149.4 89.7L145.8 86.2L150.8 85.5L153 81Z" />
            {/* Far Left Small Star */}
            <path d="M89 91L90.6 94.2L94.1 94.7L91.5 97.2L92.1 100.7L89 99.1L85.9 100.7L86.5 97.2L83.9 94.7L87.4 94.2L89 91Z" />
            {/* Far Right Small Star */}
            <path d="M171 91L172.6 94.2L176.1 94.7L173.5 97.2L174.1 100.7L171 99.1L167.9 100.7L168.5 97.2L165.9 94.7L169.4 94.2L171 91Z" />
          </g>

          {/* Bottom 5-Star Cluster inside Lower Half-Moon Crescent (White Knockout Stars) */}
          <g fill="#FFFFFF">
            {/* Center Large Bottom Star */}
            <path d="M130 162L133.5 169.2L141.5 170.3L135.7 175.9L137.1 183.8L130 180.1L122.9 183.8L124.3 175.9L118.5 170.3L126.5 169.2L130 162Z" />
            {/* Left Medium Star */}
            <path d="M107 160L109.2 164.5L114.2 165.2L110.6 168.7L111.5 173.6L107 171.3L102.5 173.6L103.4 168.7L99.8 165.2L104.8 164.5L107 160Z" />
            {/* Right Medium Star */}
            <path d="M153 160L155.2 164.5L160.2 165.2L156.6 168.7L157.5 173.6L153 171.3L148.5 173.6L149.4 168.7L145.8 165.2L150.8 164.5L153 160Z" />
            {/* Far Left Small Star */}
            <path d="M89 154L90.6 157.2L94.1 157.7L91.5 160.2L92.1 163.7L89 162.1L85.9 163.7L86.5 160.2L83.9 157.7L87.4 157.2L89 154Z" />
            {/* Far Right Small Star */}
            <path d="M171 154L172.6 157.2L176.1 157.7L173.5 160.2L174.1 163.7L171 162.1L167.9 163.7L168.5 160.2L165.9 157.7L169.4 157.2L171 154Z" />
          </g>

          {/* 5. Curved Top Arc Text ("ELM COMMERCIAL COMMITTEE") */}
          <text
            fill={config.mainColor}
            fontSize="11.5"
            fontWeight="900"
            letterSpacing="1.6"
            fontFamily="Roboto, system-ui, sans-serif"
          >
            <textPath
              href={`#${topArcId}`}
              startOffset="50%"
              textAnchor="middle"
            >
              ★ {config.topArcText} ★
            </textPath>
          </text>

          {/* 6. Curved Bottom Arc Text ("FEASIBLE • AUTHORIZED" / "BELOW HURDLE • DECLINED") */}
          <text
            fill={config.mainColor}
            fontSize="11.5"
            fontWeight="900"
            letterSpacing="1.6"
            fontFamily="Roboto, system-ui, sans-serif"
          >
            <textPath
              href={`#${bottomArcId}`}
              startOffset="50%"
              textAnchor="middle"
            >
              {config.bottomArcText}
            </textPath>
          </text>

          {/* 7. Center Knockout Banner Cutting Across the Circle (Just like "APPROVED" in reference) */}
          <rect
            x="2"
            y="103"
            width="256"
            height="54"
            rx="4"
            fill="#FFFFFF"
          />
          {/* Top & Bottom Double Bars on the Diagonal Banner */}
          <line
            x1="6"
            y1="106"
            x2="254"
            y2="106"
            stroke={config.mainColor}
            strokeWidth="4"
          />
          <line
            x1="6"
            y1="154"
            x2="254"
            y2="154"
            stroke={config.mainColor}
            strokeWidth="4"
          />

          {/* Bold Protruding Diagonal Stamp Verdict Text */}
          <text
            x="130"
            y="139"
            textAnchor="middle"
            fill={config.mainColor}
            fontSize="27"
            fontWeight="900"
            letterSpacing="2"
            fontFamily="Roboto, Impact, system-ui, sans-serif"
          >
            {config.bannerText}
          </text>

          {/* Micro Serial Number Sub-stamp */}
          <text
            x="130"
            y="175"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="7.5"
            fontWeight="700"
            letterSpacing="1.5"
            fontFamily="Roboto Mono, monospace"
          >
            {dealCode} • {config.subRibbon}
          </text>
        </g>
      </g>
    </svg>
  );
};

