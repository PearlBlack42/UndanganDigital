import { useId } from 'react';
import type { AnimationMode, OrnamentIntensity, OrnamentStyle, ParticleType } from '../types/event';
import {
  BaliUkiranPolengCornerSvg,
  BatakUlosGorgaCornerSvg,
  BohoPampasArchCornerSvg,
  BugisLontaraCornerSvg,
  CulturalSectionDividerSvg,
  EditorialMonochromeCornerSvg,
  IndianPaisleyLotusCornerSvg,
  JapanSakuraWashiCornerSvg,
  JawaBatikGebyokCornerSvg,
  KidsSafariStoryCornerSvg,
  MinangRumahGadangCornerSvg,
  MoroccanArabesqueCornerSvg,
  OrientalChinoiserieCornerSvg,
  RetroDiscoStarburstCornerSvg,
  SundaPrianganCornerSvg,
} from './ornaments/CulturalOrnaments';

/* ============================================================================
 * 1. FALLING PARTICLES (True-color Inline SVG Vectors, Desktop Responsive Scale)
 * ========================================================================== */

interface ParticleSpec {
  left: string;
  size: number;
  duration: number;
  delay: number;
  variant: 0 | 1 | 2;
  altSway: boolean;
  tier: 'base' | 'festive' | 'super';
}

const PARTICLE_SPECS: ParticleSpec[] = [
  // Base 7 particles visible on all viewports (mobile + desktop)
  { left: '4%', size: 18, duration: 12, delay: -2, variant: 0, altSway: false, tier: 'base' },
  { left: '16%', size: 16, duration: 15, delay: -7, variant: 1, altSway: true, tier: 'base' },
  { left: '29%', size: 22, duration: 13.5, delay: -1.5, variant: 2, altSway: false, tier: 'base' },
  { left: '44%', size: 17, duration: 15.8, delay: -9.5, variant: 0, altSway: true, tier: 'base' },
  { left: '59%', size: 21, duration: 12.8, delay: -4.2, variant: 1, altSway: false, tier: 'base' },
  { left: '75%', size: 16, duration: 14.2, delay: -10, variant: 2, altSway: true, tier: 'base' },
  { left: '91%', size: 19, duration: 13.2, delay: -3.4, variant: 0, altSway: false, tier: 'base' },
  // Extra 5 particles for desktop minimal+ (12 total)
  { left: '10%', size: 20, duration: 14.6, delay: -5.1, variant: 2, altSway: true, tier: 'base' },
  { left: '37%', size: 24, duration: 12.4, delay: -6.8, variant: 1, altSway: false, tier: 'base' },
  { left: '51%', size: 18, duration: 15.1, delay: -1.9, variant: 0, altSway: true, tier: 'base' },
  { left: '67%', size: 23, duration: 13.8, delay: -8.3, variant: 2, altSway: false, tier: 'base' },
  { left: '84%', size: 19, duration: 11.9, delay: -4.7, variant: 1, altSway: true, tier: 'base' },
  // Extra 4 particles for desktop festive+ (16 total)
  { left: '22%', size: 25, duration: 14.0, delay: -11.2, variant: 0, altSway: false, tier: 'festive' },
  { left: '48%', size: 22, duration: 12.9, delay: -3.0, variant: 2, altSway: true, tier: 'festive' },
  { left: '63%', size: 26, duration: 15.4, delay: -7.5, variant: 1, altSway: false, tier: 'festive' },
  { left: '96%', size: 20, duration: 13.3, delay: -2.4, variant: 0, altSway: true, tier: 'festive' },
  // Extra 6 particles for desktop super_festive (22 total)
  { left: '7%', size: 26, duration: 13.7, delay: -8.9, variant: 1, altSway: false, tier: 'super' },
  { left: '26%', size: 21, duration: 16.2, delay: -4.1, variant: 0, altSway: true, tier: 'super' },
  { left: '40%', size: 27, duration: 12.6, delay: -10.6, variant: 2, altSway: false, tier: 'super' },
  { left: '55%', size: 23, duration: 14.9, delay: -6.2, variant: 1, altSway: true, tier: 'super' },
  { left: '79%', size: 25, duration: 13.1, delay: -1.2, variant: 0, altSway: false, tier: 'super' },
  { left: '88%', size: 22, duration: 15.7, delay: -9.0, variant: 2, altSway: true, tier: 'super' },
];

function SnowflakeSvg({
  variant,
  isDarkBackground,
}: {
  variant: 0 | 1 | 2;
  isDarkBackground: boolean;
}) {
  // Always pure white (#FFFFFF) to soft ice blue (#E0F2FE), never theme accent color
  const mainStroke = variant === 1 ? '#E0F2FE' : '#FFFFFF';
  const outlineStroke = isDarkBackground ? 'rgba(186, 230, 253, 0.45)' : 'rgba(56, 130, 184, 0.55)';

  if (variant === 0) {
    return (
      <svg viewBox="0 0 32 32" className="h-full w-full overflow-visible">
        <g
          fill="none"
          stroke={outlineStroke}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 2v28M3.9 9l24.2 14M28.1 9L3.9 23" />
          <path d="M12.5 5.5L16 9l3.5-3.5M12.5 26.5L16 23l3.5 3.5" />
          <path d="M5.5 13l4.6-1.3L8.8 7M26.5 19l-4.6 1.3L23.2 25" />
          <path d="M23.2 7l-1.3 4.7 4.6 1.3M8.8 25l1.3-4.7-4.6-1.3" />
        </g>
        <g
          fill="none"
          stroke={mainStroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 2v28M3.9 9l24.2 14M28.1 9L3.9 23" />
          <path d="M12.5 5.5L16 9l3.5-3.5M12.5 26.5L16 23l3.5 3.5" />
          <path d="M5.5 13l4.6-1.3L8.8 7M26.5 19l-4.6 1.3L23.2 25" />
          <path d="M23.2 7l-1.3 4.7 4.6 1.3M8.8 25l1.3-4.7-4.6-1.3" />
        </g>
        <circle cx="16" cy="16" r="2.2" fill={mainStroke} stroke={outlineStroke} strokeWidth="0.7" />
      </svg>
    );
  }

  if (variant === 1) {
    return (
      <svg viewBox="0 0 32 32" className="h-full w-full overflow-visible">
        <g fill="none" stroke={outlineStroke} strokeWidth="2.5" strokeLinecap="round">
          <path d="M16 2.5v27M4.3 9.25l23.4 13.5M27.7 9.25L4.3 22.75" />
          <polygon points="16,10.5 20.8,13.25 20.8,18.75 16,21.5 11.2,18.75 11.2,13.25" />
        </g>
        <g fill="none" stroke={mainStroke} strokeWidth="1.35" strokeLinecap="round">
          <path d="M16 2.5v27M4.3 9.25l23.4 13.5M27.7 9.25L4.3 22.75" />
          <polygon
            points="16,10.5 20.8,13.25 20.8,18.75 16,21.5 11.2,18.75 11.2,13.25"
            fill="rgba(224, 242, 254, 0.35)"
          />
          <path d="M13.5 6.5L16 8.5l2.5-2M13.5 25.5L16 23.5l2.5 2" />
        </g>
        <circle cx="16" cy="2.5" r="1.4" fill={mainStroke} />
        <circle cx="16" cy="29.5" r="1.4" fill={mainStroke} />
        <circle cx="4.3" cy="9.25" r="1.4" fill={mainStroke} />
        <circle cx="27.7" cy="22.75" r="1.4" fill={mainStroke} />
        <circle cx="27.7" cy="9.25" r="1.4" fill={mainStroke} />
        <circle cx="4.3" cy="22.75" r="1.4" fill={mainStroke} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 32 32" className="h-full w-full overflow-visible">
      <g fill="none" stroke={outlineStroke} strokeWidth="2.4" strokeLinecap="round">
        <path d="M16 3v26M4.7 9.5l22.6 13M27.3 9.5L4.7 22.5" />
        <path d="M13 8l3 2.5L19 8M13 24l3-2.5L19 24" />
        <path d="M7.5 14l3.5-1-1-3.5M24.5 18l-3.5 1 1 3.5" />
        <path d="M22 9.5l-1 3.5 3.5 1M10 22.5l1-3.5-3.5-1" />
      </g>
      <g fill="none" stroke={mainStroke} strokeWidth="1.25" strokeLinecap="round">
        <path d="M16 3v26M4.7 9.5l22.6 13M27.3 9.5L4.7 22.5" />
        <path d="M13 8l3 2.5L19 8M13 24l3-2.5L19 24" />
        <path d="M7.5 14l3.5-1-1-3.5M24.5 18l-3.5 1 1 3.5" />
        <path d="M22 9.5l-1 3.5 3.5 1M10 22.5l1-3.5-3.5-1" />
      </g>
      <circle cx="16" cy="16" r="1.8" fill="#E0F2FE" />
    </svg>
  );
}

function HollyPineParticleSvg({ variant }: { variant: 0 | 1 | 2 }) {
  if (variant === 1) {
    return (
      <svg viewBox="0 0 28 28" className="h-full w-full overflow-visible">
        <path d="M14 5 C11 2, 8 4, 10 8 C13 8, 15 7, 14 5 Z" fill="#15803D" />
        <path d="M14 5 C17 2, 20 4, 18 8 C15 8, 13 7, 14 5 Z" fill="#166534" />
        <circle cx="10.5" cy="14.5" r="5.5" fill="#DC2626" stroke="#991B1B" strokeWidth="0.8" />
        <circle cx="17.5" cy="15.5" r="5" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="0.8" />
        <circle cx="8.8" cy="12.5" r="1.5" fill="#FECACA" opacity="0.85" />
        <circle cx="16" cy="13.8" r="1.3" fill="#FECACA" opacity="0.85" />
      </svg>
    );
  }

  if (variant === 2) {
    return (
      <svg viewBox="0 0 28 28" className="h-full w-full overflow-visible">
        <path d="M5 23 C11 16, 17 10, 23 5" stroke="#78350F" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        <path
          d="M9 19 L5 13 M12 16 L8 9 M16 12 L13 5 M19 9 L18 3 M11 17 L17 20 M14 14 L21 16 M18 10 L24 11"
          stroke="#15803D"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M12 16 L10 10 M16 12 L15 6 M14 14 L20 15"
          stroke="#22C55E"
          strokeWidth="0.9"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 28 28" className="h-full w-full overflow-visible">
      <path
        d="M14 2 C16 6, 21 6, 23 8 C20 11, 21 15, 24 18 C19 19, 17 22, 14 26 C11 22, 9 19, 4 18 C7 15, 8 11, 5 8 C7 6, 12 6, 14 2 Z"
        fill="#15803D"
        stroke="#14532D"
        strokeWidth="0.8"
      />
      <path
        d="M14 2 C16 6, 21 6, 23 8 C20 11, 21 15, 24 18 C19 19, 17 22, 14 26 Z"
        fill="#166534"
        opacity="0.55"
      />
      <path d="M14 5 V23" stroke="#86EFAC" strokeWidth="0.9" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

function RosePetalSvg({ variant }: { variant: 0 | 1 | 2 }) {
  const fill = variant === 0 ? '#FBCFE8' : variant === 1 ? '#FFF1F2' : '#FDE68A';
  const stroke = variant === 0 ? '#F472B6' : variant === 1 ? '#FDA4AF' : '#D97706';
  return (
    <svg viewBox="0 0 28 28" className="h-full w-full overflow-visible">
      <path
        d="M14 4 C20 6, 23 13, 19 20 C16 24, 10 24, 8 18 C6 12, 9 6, 14 4 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="0.8"
        opacity="0.92"
      />
      <path d="M14 7 C13 12, 13 16, 12 20" fill="none" stroke={stroke} strokeWidth="0.6" opacity="0.55" />
    </svg>
  );
}

function ConfettiSvg({ variant }: { variant: 0 | 1 | 2 }) {
  if (variant === 0) {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible">
        <rect x="6" y="4" width="10" height="14" rx="2" transform="rotate(18 11 11)" fill="#F43F5E" />
      </svg>
    );
  }
  if (variant === 1) {
    return (
      <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible">
        <polygon points="12,3 21,19 3,19" fill="#3B82F6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full overflow-visible">
      <circle cx="12" cy="12" r="5.5" fill="#FACC15" />
    </svg>
  );
}

function GoldenSparkleSvg({ variant }: { variant: 0 | 1 | 2 }) {
  if (variant === 1) {
    return (
      <svg viewBox="0 0 28 28" className="festive-twinkle-svg h-full w-full overflow-visible">
        <polygon
          points="14,2 17.3,9.6 25.5,10.4 19.3,15.8 21.1,23.9 14,19.6 6.9,23.9 8.7,15.8 2.5,10.4 10.7,9.6"
          fill="#FACC15"
          stroke="#D97706"
          strokeWidth="0.8"
        />
        <polygon
          points="14,6 15.8,10.6 20.5,11.1 17,14.2 18,18.8 14,16.4 10,18.8 11,14.2 7.5,11.1 12.2,10.6"
          fill="#FEF08A"
          opacity="0.75"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 28 28" className="festive-twinkle-svg h-full w-full overflow-visible">
      <path
        d="M14 1 L16.8 11.2 L27 14 L16.8 16.8 L14 27 L11.2 16.8 L1 14 L11.2 11.2 Z"
        fill={variant === 0 ? '#FACC15' : '#F59E0B'}
        stroke="#B45309"
        strokeWidth="0.6"
      />
      <path
        d="M14 6.5 L15.4 12.6 L21.5 14 L15.4 15.4 L14 21.5 L12.6 15.4 L6.5 14 L12.6 12.6 Z"
        fill="#FEF9C3"
      />
    </svg>
  );
}

function SakuraPetalSvg({ variant }: { variant: 0 | 1 | 2 }) {
  const fill = variant === 0 ? '#FBCFE8' : variant === 1 ? '#FCE7F3' : '#F9A8D4';
  return (
    <svg viewBox="0 0 28 28" className="h-full w-full overflow-visible">
      <path
        d="M14 4 C19 7, 22 14, 17 21 C15 24, 11 23, 9 18 C7 13, 10 7, 14 4 Z"
        fill={fill}
        stroke="#C97B8A"
        strokeWidth="0.7"
        opacity="0.92"
      />
    </svg>
  );
}

function MarigoldPetalSvg({ variant }: { variant: 0 | 1 | 2 }) {
  const fill = variant === 0 ? '#F59E0B' : variant === 1 ? '#FBBF24' : '#FFFDF7';
  const stroke = variant === 2 ? '#C8942E' : '#B45309';
  return (
    <svg viewBox="0 0 26 26" className="h-full w-full overflow-visible">
      <circle cx="13" cy="13" r="6" fill={fill} stroke={stroke} strokeWidth="0.8" />
      <circle cx="13" cy="13" r="2.2" fill={variant === 2 ? '#D97706' : '#FEF3C7'} />
    </svg>
  );
}

function LanternSparkleSvg({ variant }: { variant: 0 | 1 | 2 }) {
  if (variant === 1) {
    return (
      <svg viewBox="0 0 26 28" className="h-full w-full overflow-visible">
        <ellipse cx="13" cy="14" rx="7" ry="8.5" fill="#DC2626" stroke="#FACC15" strokeWidth="1" />
        <rect x="9" y="4.5" width="8" height="2" fill="#FACC15" />
        <rect x="9" y="21.5" width="8" height="2" fill="#FACC15" />
      </svg>
    );
  }
  return <GoldenSparkleSvg variant={variant} />;
}

interface ParticleLayerProps {
  enabled: boolean;
  particleType: ParticleType;
  intensity?: OrnamentIntensity;
  animationMode?: AnimationMode;
  isDarkBackground: boolean;
}

export function ParticleLayer({
  enabled,
  particleType,
  intensity = 'festive',
  animationMode = 'full',
  isDarkBackground,
}: ParticleLayerProps) {
  if (!enabled || particleType === 'none' || intensity === 'hidden' || animationMode === 'off') {
    return null;
  }

  const isLite = animationMode === 'lite';
  const filterShadow = isLite
    ? undefined
    : particleType === 'snowflakes'
      ? isDarkBackground
        ? 'drop-shadow(0 1px 4px rgba(15, 23, 42, 0.55))'
        : 'drop-shadow(0 1px 3px rgba(30, 80, 130, 0.34))'
      : particleType === 'golden_sparkles' || particleType === 'lantern_sparkles'
        ? 'drop-shadow(0 0 6px rgba(245, 158, 11, 0.45))'
        : undefined;

  const filteredSpecs = PARTICLE_SPECS.filter((spec) => {
    if (intensity === 'minimal') return spec.tier === 'base';
    if (intensity === 'festive') return spec.tier !== 'super';
    return true;
  });
  const visibleSpecs = isLite ? filteredSpecs.slice(0, 5) : filteredSpecs;

  // Mobile keeps 100% scale; tablet/desktop scale up progressively for visual presence
  const desktopScaleClass =
    intensity === 'super_festive' && !isLite
      ? 'md:scale-125 lg:scale-150 xl:scale-[1.7]'
      : intensity === 'festive' && !isLite
        ? 'md:scale-125 lg:scale-140 xl:scale-150'
        : 'md:scale-110';

  return (
    <div
      aria-hidden="true"
      data-testid="particle-layer"
      data-particle-type={particleType}
      data-intensity={intensity}
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden opacity-88"
    >
      {visibleSpecs.map((p, idx) => (
        <span
          key={idx}
          className={`${p.altSway ? 'festive-particle-alt' : 'festive-particle'} absolute top-0 block ${
            idx >= 7 ? 'hidden sm:block' : ''
          }`}
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            filter: filterShadow,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        >
          <span className={`block h-full w-full ${desktopScaleClass}`}>
            {particleType === 'snowflakes' ? (
              <SnowflakeSvg variant={p.variant} isDarkBackground={isDarkBackground} />
            ) : particleType === 'holly_pine' ? (
              <HollyPineParticleSvg variant={p.variant} />
            ) : particleType === 'rose_petals' ? (
              <RosePetalSvg variant={p.variant} />
            ) : particleType === 'sakura_petals' ? (
              <SakuraPetalSvg variant={p.variant} />
            ) : particleType === 'marigold_petals' ? (
              <MarigoldPetalSvg variant={p.variant} />
            ) : particleType === 'lantern_sparkles' ? (
              <LanternSparkleSvg variant={p.variant} />
            ) : particleType === 'confetti' ? (
              <ConfettiSvg variant={p.variant} />
            ) : (
              <GoldenSparkleSvg variant={p.variant} />
            )}
          </span>
        </span>
      ))}
    </div>
  );
}

/* ============================================================================
 * 2. RICH MULTI-COLOR SVG CHRISTMAS OBJECTS
 * ========================================================================== */

export function DecoratedTreeSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 220" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-tree1`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#22C55E" />
          <stop offset="55%" stopColor="#15803D" />
          <stop offset="100%" stopColor="#14532D" />
        </linearGradient>
        <linearGradient id={`${gradId}-tree2`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#16A34A" />
          <stop offset="100%" stopColor="#052E16" />
        </linearGradient>
        <linearGradient id={`${gradId}-star`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="55%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="90" cy="202" rx="46" ry="6" fill="#000000" opacity="0.14" />

      {/* Trunk */}
      <rect x="79" y="176" width="22" height="24" rx="2" fill="#78350F" stroke="#451A03" strokeWidth="1" />

      {/* 4 Layered Evergreen Tiers */}
      <polygon points="90,118 158,180 22,180" fill={`url(#${gradId}-tree2)`} stroke="#052E16" strokeWidth="1" />
      <polygon points="90,84 146,144 34,144" fill={`url(#${gradId}-tree1)`} stroke="#14532D" strokeWidth="1" />
      <polygon points="90,54 132,108 48,108" fill={`url(#${gradId}-tree2)`} stroke="#14532D" strokeWidth="1" />
      <polygon points="90,28 116,70 64,70" fill={`url(#${gradId}-tree1)`} stroke="#14532D" strokeWidth="1" />

      {/* Swooping Golden Garland */}
      <path d="M68 68 Q90 80 112 68" fill="none" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M52 106 Q90 124 128 106" fill="none" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M38 142 Q90 164 142 142" fill="none" stroke="#FACC15" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M26 176 Q90 198 154 176" fill="none" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />

      {/* Colorful Christmas Baubles with Specular Highlights */}
      {[
        { cx: 78, cy: 62, r: 4.5, fill: '#DC2626' },
        { cx: 102, cy: 64, r: 4.2, fill: '#38BDF8' },
        { cx: 66, cy: 96, r: 5, fill: '#FACC15' },
        { cx: 92, cy: 100, r: 5.2, fill: '#DC2626' },
        { cx: 116, cy: 98, r: 4.8, fill: '#E2E8F0' },
        { cx: 54, cy: 132, r: 5.5, fill: '#38BDF8' },
        { cx: 82, cy: 136, r: 5.2, fill: '#FACC15' },
        { cx: 108, cy: 134, r: 5.5, fill: '#DC2626' },
        { cx: 130, cy: 130, r: 4.8, fill: '#FACC15' },
        { cx: 42, cy: 168, r: 5.8, fill: '#DC2626' },
        { cx: 70, cy: 170, r: 5.4, fill: '#E2E8F0' },
        { cx: 96, cy: 166, r: 5.8, fill: '#38BDF8' },
        { cx: 124, cy: 169, r: 5.5, fill: '#FACC15' },
        { cx: 142, cy: 166, r: 4.8, fill: '#DC2626' },
      ].map((b, i) => (
        <g key={i}>
          <circle cx={b.cx} cy={b.cy} r={b.r} fill={b.fill} stroke="rgba(0,0,0,0.22)" strokeWidth="0.7" />
          <circle cx={b.cx - b.r * 0.32} cy={b.cy - b.r * 0.32} r={b.r * 0.28} fill="#FFFFFF" opacity="0.82" />
        </g>
      ))}

      {/* Glowing Golden Topper Star */}
      <g className="festive-twinkle-svg">
        <circle cx="90" cy="21" r="14" fill="#FEF08A" opacity="0.28" />
        <polygon
          points="90,6 94.2,16.2 105,17 96.8,24 99.3,34.5 90,28.8 80.7,34.5 83.2,24 75,17 85.8,16.2"
          fill={`url(#${gradId}-star)`}
          stroke="#B45309"
          strokeWidth="0.9"
        />
      </g>

      {/* Mini gift boxes nestled under the tree */}
      <g transform="translate(36, 182)">
        <rect x="0" y="4" width="22" height="16" rx="1.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.8" />
        <rect x="9" y="4" width="4" height="16" fill="#FACC15" />
        <rect x="0" y="10" width="22" height="3.5" fill="#FACC15" />
        <path d="M11 4 C7 -1, 4 3, 9 4 M11 4 C15 -1, 18 3, 13 4" fill="none" stroke="#FACC15" strokeWidth="1.4" />
      </g>
      <g transform="translate(122, 184)">
        <rect x="0" y="4" width="20" height="14" rx="1.5" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="0.8" />
        <rect x="8" y="4" width="4" height="14" fill="#FDE047" />
        <rect x="0" y="9.5" width="20" height="3" fill="#FDE047" />
      </g>
    </svg>
  );
}

export function ReindeerSleighSvg({
  isDarkBackground,
  gradId,
}: {
  isDarkBackground: boolean;
  gradId: string;
}) {
  const deerMain = isDarkBackground ? '#E5CA8D' : '#854D0E';
  const deerHighlight = isDarkBackground ? '#FEF08A' : '#B45309';
  const sleighColor = isDarkBackground ? '#DC2626' : '#991B1B';

  return (
    <svg viewBox="0 0 210 165" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-deer`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={deerHighlight} />
          <stop offset="100%" stopColor={deerMain} />
        </linearGradient>
        <linearGradient id={`${gradId}-sleigh`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor={sleighColor} />
        </linearGradient>
      </defs>

      {/* Stardust & small stars around reindeer & sleigh */}
      <path d="M36 26 L38.5 33 L45.5 35.5 L38.5 38 L36 45 L33.5 38 L26.5 35.5 L33.5 33 Z" fill="#FACC15" />
      <path d="M168 20 L170 25 L175 27 L170 29 L168 34 L166 29 L161 27 L166 25 Z" fill="#FEF08A" />
      <circle cx="84" cy="24" r="2.2" fill="#FACC15" />
      <circle cx="122" cy="18" r="1.8" fill="#FDE047" />
      <circle cx="24" cy="74" r="2" fill="#FACC15" />

      {/* Golden sleigh trailing behind */}
      <g transform="translate(8, 86)">
        {/* Gift sack */}
        <path d="M16 14 C14 2, 34 2, 36 16 L38 28 H14 Z" fill="#15803D" stroke="#052E16" strokeWidth="0.8" />
        <rect x="26" y="10" width="12" height="12" fill="#FACC15" />
        {/* Sleigh body */}
        <path
          d="M6 12 C12 22, 22 24, 44 22 C54 21, 58 14, 62 12 C64 26, 54 36, 40 38 H16 C8 38, 4 24, 6 12 Z"
          fill={`url(#${gradId}-sleigh)`}
          stroke="#FACC15"
          strokeWidth="1.4"
        />
        {/* Golden runners */}
        <path
          d="M4 44 H58 C65 44, 69 39, 65 35"
          fill="none"
          stroke="#FACC15"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path d="M18 38 L16 44 M44 38 L46 44" stroke="#FACC15" strokeWidth="2" />
      </g>

      {/* Golden reins connecting sleigh to reindeer */}
      <path d="M68 102 Q100 108 134 74" fill="none" stroke="#FACC15" strokeWidth="1.2" strokeDasharray="3 3" />

      {/* Prancing Reindeer with branching antlers & red/gold scarf */}
      <g transform="translate(80, 12)">
        <g fill={`url(#${gradId}-deer)`}>
          {/* Torso & Neck */}
          <path d="M24 88 C26 74, 46 72, 62 76 C70 78, 74 62, 76 52 C78 44, 86 42, 92 47 C95 50, 91 54, 85 56 C82 61, 80 78, 74 88 C68 96, 52 99, 36 96 C29 95, 22 93, 24 88 Z" />
          {/* Tail */}
          <path d="M25 86 C18 84, 16 79, 20 77 C23 79, 26 82, 26 86 Z" />
          {/* Leaping Legs */}
          <path d="M64 91 L79 114 L74 117 L59 94 Z" />
          <path d="M56 94 L59 124 L53 124 L50 94 Z" />
          <path d="M35 93 L25 122 L20 120 L30 92 Z" />
          <path d="M29 90 L12 112 L8 109 L24 87 Z" />
          {/* Ear */}
          <path d="M77 45 C72 41, 70 36, 75 37 C79 38, 80 42, 79 45 Z" />
        </g>

        {/* Bright red & gold festive scarf */}
        <path d="M71 58 C76 62, 82 61, 84 57 L81 65 C75 67, 70 64, 68 61 Z" fill="#DC2626" />
        <path d="M72 62 L61 72 L65 75 L76 64 Z" fill="#B91C1C" />
        <circle cx="77" cy="62" r="2.2" fill="#FACC15" />

        {/* Branching Antlers */}
        <g fill="none" stroke={deerHighlight} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M78 43 C75 29, 66 22, 62 13" />
          <path d="M74 31 L63 30 M70 23 L74 14" />
          <path d="M82 43 C86 28, 95 20, 99 10" />
          <path d="M86 29 L97 27 M92 20 L88 12" />
        </g>
      </g>
    </svg>
  );
}

export function CandlesAndGiftsSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 170 165" className="h-full w-full overflow-visible">
      <defs>
        <radialGradient id={`${gradId}-flame`} cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${gradId}-wax`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="65%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      {/* Pine & holly wreath base */}
      <path d="M18 136 C56 122, 114 122, 152 138" fill="none" stroke="#14532D" strokeWidth="6" strokeLinecap="round" />
      <path d="M24 134 C60 124, 110 124, 146 136" fill="none" stroke="#15803D" strokeWidth="3.5" strokeLinecap="round" />

      {/* Tall & Medium Christmas Candles */}
      <g>
        <circle cx="54" cy="40" r="18" fill={`url(#${gradId}-flame)`} className="festive-flame-pulse" />
        <path d="M54 27 C59 35, 59 42, 54 44 C49 42, 49 35, 54 27 Z" fill="#F59E0B" className="festive-flame-pulse" />
        <path d="M54 32 C56.5 37, 56.5 41, 54 42.5 C51.5 41, 51.5 37, 54 32 Z" fill="#FEF9C3" />
        <rect x="44" y="45" width="20" height="82" rx="2" fill={`url(#${gradId}-wax)`} stroke="#B45309" strokeWidth="0.8" />
        <path d="M44 49 Q49 55 54 49 Q59 54 64 49" fill="#FFFBEB" />

        <circle cx="80" cy="58" r="15" fill={`url(#${gradId}-flame)`} className="festive-flame-pulse" />
        <path d="M80 47 C84 53, 84 59, 80 61 C76 59, 76 53, 80 47 Z" fill="#F59E0B" className="festive-flame-pulse" />
        <path d="M80 51 C82 55, 82 58, 80 59.5 C78 58, 78 55, 80 51 Z" fill="#FEF9C3" />
        <rect x="71" y="62" width="18" height="65" rx="2" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.8" />
        <path d="M71 65 Q75 71 80 65 Q85 70 89 65" fill="#FCA5A5" opacity="0.65" />
      </g>

      {/* Wrapped Gift Boxes with Ribbon Bows */}
      <g transform="translate(94, 88)">
        <rect x="0" y="10" width="44" height="36" rx="2" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="0.9" />
        <rect x="-2" y="6" width="48" height="8" rx="1.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.8" />
        <rect x="19" y="6" width="6" height="40" fill="#FACC15" />
        <rect x="0" y="24" width="44" height="5" fill="#FACC15" />
        <path d="M22 6 C14 -2, 6 4, 16 7 M22 6 C30 -2, 38 4, 28 7" fill="none" stroke="#FACC15" strokeWidth="2.2" />
        <circle cx="22" cy="6" r="2.8" fill="#FEF08A" />
      </g>
      <g transform="translate(18, 102)">
        <rect x="0" y="8" width="34" height="28" rx="2" fill="#15803D" stroke="#052E16" strokeWidth="0.8" />
        <rect x="-2" y="5" width="38" height="6" rx="1" fill="#16A34A" />
        <rect x="14.5" y="5" width="5" height="31" fill="#EF4444" />
        <path d="M17 5 C11 0, 6 4, 13 6 M17 5 C23 0, 28 4, 21 6" fill="none" stroke="#EF4444" strokeWidth="1.8" />
      </g>

      {/* Glossy Holly Berries */}
      <circle cx="64" cy="130" r="4.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.7" />
      <circle cx="62.8" cy="128.6" r="1.3" fill="#FEE2E2" />
      <circle cx="72" cy="133" r="4.2" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="0.7" />
      <circle cx="88" cy="131" r="4" fill="#EF4444" />
    </svg>
  );
}

function PineHollyCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 160 160" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-pine`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#14532D" />
          <stop offset="60%" stopColor="#15803D" />
          <stop offset="100%" stopColor="#22C55E" />
        </linearGradient>
        <linearGradient id={`${gradId}-ribbon`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="55%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </linearGradient>
      </defs>

      <path d="M20 12 H148 V140" fill="none" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1.2" />

      <g strokeLinecap="round" fill="none">
        <path d="M148 14 C112 24, 80 50, 48 92" stroke="#5C3A21" strokeWidth="2.4" />
        <path
          d="M138 18 L122 8 M130 22 L110 14 M118 28 L98 22 M104 38 L84 34 M90 50 L68 48 M74 64 L54 66"
          stroke="#14532D"
          strokeWidth="3.2"
        />
        <path
          d="M140 20 L144 42 M126 26 L132 48 M112 34 L118 58 M96 44 L104 68 M80 58 L88 82 M64 74 L74 96"
          stroke={`url(#${gradId}-pine)`}
          strokeWidth="2.6"
        />
      </g>

      <path
        d="M114 22 C122 14, 134 15, 139 22 C132 28, 128 36, 120 41 C116 34, 112 30, 114 22 Z"
        fill="#166534"
        stroke="#052E16"
        strokeWidth="0.8"
      />
      <path d="M118 24 L134 23" stroke="#86EFAC" strokeWidth="0.9" opacity="0.65" />

      <path
        d="M92 48 C84 42, 74 46, 70 55 C78 58, 82 65, 90 67 C94 61, 95 54, 92 48 Z"
        fill="#15803D"
        stroke="#052E16"
        strokeWidth="0.8"
      />
      <path d="M89 52 L74 55" stroke="#86EFAC" strokeWidth="0.9" opacity="0.65" />

      <g transform="translate(116, 20)">
        <path d="M12 10 C2 0, -4 8, 6 14 Z" fill={`url(#${gradId}-ribbon)`} />
        <path d="M12 10 C22 0, 28 8, 18 14 Z" fill={`url(#${gradId}-ribbon)`} />
        <path d="M10 13 L4 29 L10 24 Z" fill="#991B1B" />
        <path d="M14 13 L20 29 L14 24 Z" fill="#B91C1C" />
        <circle cx="12" cy="11" r="3.6" fill="#DC2626" stroke="#FACC15" strokeWidth="0.9" />
      </g>

      <g>
        <circle cx="110" cy="36" r="5.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.8" />
        <circle cx="108.3" cy="34.2" r="1.5" fill="#FEE2E2" />
        <circle cx="100" cy="43" r="5" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="0.8" />
        <circle cx="98.5" cy="41.4" r="1.4" fill="#FEE2E2" />
        <circle cx="111" cy="46" r="4.6" fill="#EF4444" stroke="#991B1B" strokeWidth="0.8" />
        <circle cx="109.7" cy="44.7" r="1.2" fill="#FFFFFF" />
        <circle cx="72" cy="68" r="4.5" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.7" />
        <circle cx="70.8" cy="66.6" r="1.2" fill="#FEE2E2" />
      </g>
    </svg>
  );
}

function BellsAndBaubleCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 150 150" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="45%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <radialGradient id={`${gradId}-redball`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FCA5A5" />
          <stop offset="35%" stopColor="#DC2626" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </radialGradient>
      </defs>

      <path d="M138 14 C112 20, 88 26, 62 24" stroke="#15803D" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      <path d="M126 17 L118 6 M110 21 L100 10 M94 23 L84 14 M118 19 L114 30 M98 23 L94 34" stroke="#166534" strokeWidth="2.2" strokeLinecap="round" />

      <line x1="78" y1="24" x2="78" y2="44" stroke="#D4AF37" strokeWidth="1.2" />
      <rect x="73" y="42" width="10" height="5" rx="1" fill="#FACC15" />
      <circle cx="78" cy="64" r="18" fill={`url(#${gradId}-redball)`} stroke="#991B1B" strokeWidth="0.8" />
      <path d="M62 63 Q78 72 94 63" fill="none" stroke="#FDE047" strokeWidth="1.4" opacity="0.85" />
      <circle cx="71" cy="56" r="3" fill="#FFFFFF" opacity="0.5" />

      <g transform="translate(94, 24) rotate(-14)">
        <path
          d="M14 14 C14 4, 30 4, 30 14 L35 34 H9 L14 14 Z"
          fill={`url(#${gradId}-gold)`}
          stroke="#92400E"
          strokeWidth="0.9"
        />
        <circle cx="22" cy="36" r="3.4" fill="#B45309" />
      </g>
      <g transform="translate(108, 32) rotate(12)">
        <path
          d="M14 14 C14 4, 28 4, 28 14 L33 32 H9 L14 14 Z"
          fill={`url(#${gradId}-gold)`}
          stroke="#92400E"
          strokeWidth="0.9"
        />
        <circle cx="21" cy="34" r="3.2" fill="#B45309" />
      </g>

      <g transform="translate(104, 16)">
        <path d="M12 10 C2 0, -4 9, 6 14 Z" fill="#DC2626" />
        <path d="M12 10 C22 0, 28 9, 18 14 Z" fill="#B91C1C" />
        <circle cx="12" cy="11" r="3.5" fill="#EF4444" stroke="#FACC15" strokeWidth="0.9" />
      </g>

      <path d="M44 42 L46 48 L52 50 L46 52 L44 58 L42 52 L36 50 L42 48 Z" fill="#FACC15" />
    </svg>
  );
}

export function BotanicalEucalyptusCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-sage`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6E927C" />
          <stop offset="100%" stopColor="#3B5949" />
        </linearGradient>
      </defs>
      <path d="M168 12 Q115 48 64 114" fill="none" stroke="#4F6E5D" strokeWidth="2.2" />
      <path d="M158 10 Q112 22 44 36" fill="none" stroke="#5F806D" strokeWidth="1.8" />
      <ellipse cx="136" cy="24" rx="14" ry="8" transform="rotate(-24 136 24)" fill={`url(#${gradId}-sage)`} />
      <ellipse cx="106" cy="28" rx="13" ry="7.5" transform="rotate(-18 106 28)" fill="#84A993" />
      <ellipse cx="76" cy="34" rx="12" ry="7" transform="rotate(-12 76 34)" fill={`url(#${gradId}-sage)`} />
      <ellipse cx="132" cy="54" rx="13" ry="8" transform="rotate(-48 132 54)" fill="#527562" />
      <ellipse cx="106" cy="78" rx="12" ry="7.5" transform="rotate(-42 106 78)" fill="#7EA38D" />
      <ellipse cx="82" cy="102" rx="11" ry="6.5" transform="rotate(-38 82 102)" fill="#4D6E5B" />
      {/* Soft ivory blossoms */}
      <g transform="translate(148, 34)">
        <circle cx="0" cy="-7" r="6" fill="#FFFBF5" stroke="#E7DCCB" strokeWidth="0.7" />
        <circle cx="7" cy="0" r="6" fill="#FFFBF5" stroke="#E7DCCB" strokeWidth="0.7" />
        <circle cx="0" cy="7" r="6" fill="#FFFBF5" stroke="#E7DCCB" strokeWidth="0.7" />
        <circle cx="-7" cy="0" r="6" fill="#FFFBF5" stroke="#E7DCCB" strokeWidth="0.7" />
        <circle cx="0" cy="0" r="3.5" fill="#D4AF37" />
      </g>
      <g transform="translate(116, 48) scale(0.8)">
        <circle cx="0" cy="-7" r="6" fill="#FFFFFF" stroke="#E7DCCB" strokeWidth="0.7" />
        <circle cx="7" cy="0" r="6" fill="#FFFFFF" stroke="#E7DCCB" strokeWidth="0.7" />
        <circle cx="0" cy="7" r="6" fill="#FFFFFF" stroke="#E7DCCB" strokeWidth="0.7" />
        <circle cx="-7" cy="0" r="6" fill="#FFFFFF" stroke="#E7DCCB" strokeWidth="0.7" />
        <circle cx="0" cy="0" r="3.5" fill="#C4953B" />
      </g>
    </svg>
  );
}

export function RoyalGoldFiligreeCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-fg`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="50%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9A6F22" />
        </linearGradient>
      </defs>
      <path d="M22 14 H166 V158" fill="none" stroke={`url(#${gradId}-fg)`} strokeWidth="2.4" />
      <path d="M40 26 H154 V140" fill="none" stroke={`url(#${gradId}-fg)`} strokeWidth="1.2" opacity="0.8" />
      <path
        d="M154 26 C125 26, 118 46, 134 56 C144 62, 154 50, 146 40"
        fill="none"
        stroke={`url(#${gradId}-fg)`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M154 26 C154 56, 134 64, 124 48 C118 38, 130 28, 140 36"
        fill="none"
        stroke={`url(#${gradId}-fg)`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="154" cy="26" r="5" fill={`url(#${gradId}-fg)`} />
      <path d="M92 14 L98 20 L92 26 L86 20 Z" fill={`url(#${gradId}-fg)`} />
      <path d="M166 88 L160 94 L154 88 L160 82 Z" fill={`url(#${gradId}-fg)`} />
    </svg>
  );
}

export function FestiveBalloonsCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <radialGradient id={`${gradId}-b1`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FDA4AF" />
          <stop offset="100%" stopColor="#E11D48" />
        </radialGradient>
        <radialGradient id={`${gradId}-b2`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#2563EB" />
        </radialGradient>
        <radialGradient id={`${gradId}-b3`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
      </defs>
      <path d="M128 74 Q120 112 130 148" fill="none" stroke="#94A3B8" strokeWidth="1.2" />
      <path d="M96 62 Q92 102 108 140" fill="none" stroke="#94A3B8" strokeWidth="1.2" />
      <path d="M150 92 Q142 126 146 156" fill="none" stroke="#94A3B8" strokeWidth="1.2" />
      <ellipse cx="96" cy="40" rx="22" ry="27" fill={`url(#${gradId}-b2)`} />
      <ellipse cx="148" cy="64" rx="20" ry="25" fill={`url(#${gradId}-b3)`} />
      <ellipse cx="128" cy="48" rx="24" ry="29" fill={`url(#${gradId}-b1)`} />
      <path d="M56 26 L60 34 L68 38 L60 42 L56 50 L52 42 L44 38 L52 34 Z" fill="#FACC15" />
      <circle cx="70" cy="74" r="4" fill="#A855F7" />
    </svg>
  );
}

export function IslamicGeometricCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-ig`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      {/* 8-pointed Rub el Hizb inspired geometric star */}
      <g transform="translate(132, 46)" opacity="0.88">
        <rect x="-24" y="-24" width="48" height="48" fill="none" stroke={`url(#${gradId}-ig)`} strokeWidth="2" />
        <rect
          x="-24"
          y="-24"
          width="48"
          height="48"
          transform="rotate(45)"
          fill="none"
          stroke={`url(#${gradId}-ig)`}
          strokeWidth="2"
        />
        <circle cx="0" cy="0" r="10" fill="none" stroke="#0F4C3A" strokeWidth="1.5" />
        <circle cx="0" cy="0" r="4" fill={`url(#${gradId}-ig)`} />
      </g>
      {/* Hanging golden lantern */}
      <line x1="78" y1="0" x2="78" y2="34" stroke={`url(#${gradId}-ig)`} strokeWidth="1.5" />
      <path d="M70 34 H86 L92 48 L86 72 H70 L64 48 Z" fill={`url(#${gradId}-ig)`} stroke="#78350F" strokeWidth="1" />
      <ellipse cx="78" cy="53" rx="5" ry="9" fill="#FEF9C3" opacity="0.9" />
    </svg>
  );
}

/* ============================================================================
 * 3. TOP FAIRY LIGHTS & GOLDEN BELLS GARLAND (Responsive Mobile -> Desktop Grand)
 * ========================================================================== */

interface TopFairyLightsGarlandProps {
  ornamentStyle: OrnamentStyle;
  intensity?: OrnamentIntensity;
  compact?: boolean;
}

export function TopFairyLightsGarland({
  ornamentStyle,
  intensity = 'festive',
  compact = false,
}: TopFairyLightsGarlandProps) {
  if (intensity === 'hidden') return null;

  const uid = useId().replace(/:/g, '');

  if (ornamentStyle === 'oriental_chinoiserie') {
    return (
      <div
        aria-hidden="true"
        data-testid="top-fairy-lights"
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden ${compact ? 'h-8' : 'h-10 sm:h-14'}`}
      >
        <svg viewBox="0 0 1200 56" preserveAspectRatio="none" className="h-full w-full">
          <path d="M0 6 Q300 22 600 6 Q900 22 1200 6" fill="none" stroke="#C9972C" strokeWidth="1.6" strokeOpacity="0.65" />
          {[160, 600, 1040].map((cx) => (
            <g key={cx} transform={`translate(${cx}, 10)`}>
              <ellipse cx="0" cy="18" rx="11" ry="12" fill="#9E1B1B" stroke="#FACC15" strokeWidth="1" />
              <rect x="-5" y="4" width="10" height="3" fill="#C9972C" />
              <rect x="-5" y="29" width="10" height="3" fill="#C9972C" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (ornamentStyle === 'moroccan_arabesque') {
    return (
      <div
        aria-hidden="true"
        data-testid="top-fairy-lights"
        className={`pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden ${compact ? 'h-8' : 'h-10 sm:h-14'}`}
      >
        <svg viewBox="0 0 1200 56" preserveAspectRatio="none" className="h-full w-full">
          <path d="M0 8 Q150 24 300 8 Q450 24 600 8 Q750 24 900 8 Q1050 24 1200 8" fill="none" stroke="#DEC074" strokeWidth="1.4" strokeOpacity="0.6" />
          {[150, 450, 750, 1050].map((cx) => (
            <g key={cx} transform={`translate(${cx}, 14)`}>
              <path d="M-6 8 L0 2 L6 8 L7 22 L0 28 L-7 22 Z" fill="#0D4A3E" stroke="#DEC074" strokeWidth="1" />
              <circle cx="0" cy="15" r="2.5" fill="#FEF08A" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (ornamentStyle !== 'fairy_lights' && ornamentStyle !== 'complete') return null;

  const glowWarmId = `bulbWarm-${uid}`;
  const glowColorId = `bulbColor-${uid}`;
  const bellGradId = `bellGold-${uid}`;

  const isSuper = intensity === 'super_festive' || ornamentStyle === 'complete';

  const bulbs = [
    { cx: 70, cy: 20, color: '#FEF08A' },
    { cx: 145, cy: 31, color: isSuper ? '#FB7185' : '#FACC15' },
    { cx: 230, cy: 26, color: '#FDBA74' },
    { cx: 320, cy: 16, color: isSuper ? '#4ADE80' : '#FEF08A' },
    { cx: 410, cy: 28, color: '#FACC15' },
    { cx: 500, cy: 31, color: isSuper ? '#7DD3FC' : '#FDE047' },
    { cx: 590, cy: 19, color: '#FDBA74' },
    { cx: 680, cy: 26, color: isSuper ? '#FB7185' : '#FEF08A' },
    { cx: 770, cy: 31, color: '#FACC15' },
    { cx: 860, cy: 23, color: isSuper ? '#4ADE80' : '#FDE047' },
    { cx: 950, cy: 16, color: '#FEF08A' },
    { cx: 1040, cy: 28, color: isSuper ? '#7DD3FC' : '#FDBA74' },
    { cx: 1130, cy: 22, color: '#FACC15' },
  ];

  const heightClasses = compact
    ? 'h-8'
    : intensity === 'super_festive'
      ? 'h-8 sm:h-12 md:h-16 lg:h-20'
      : intensity === 'festive'
        ? 'h-8 sm:h-11 md:h-14 lg:h-16'
        : 'h-8 sm:h-10 md:h-12';

  return (
    <div
      aria-hidden="true"
      data-testid="top-fairy-lights"
      className={`pointer-events-none absolute inset-x-0 top-0 z-10 overflow-hidden ${heightClasses}`}
    >
      <svg viewBox="0 0 1200 64" preserveAspectRatio="none" className="h-full w-full">
        <defs>
          <radialGradient id={glowWarmId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.98" />
            <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={glowColorId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#FACC15" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={bellGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>

        {/* Draped garland cord + subtle pine tinsel */}
        <path
          d="M0 6 Q150 44 320 13 Q490 44 640 15 Q810 44 960 13 Q1090 38 1200 8"
          fill="none"
          stroke="#785A28"
          strokeOpacity="0.7"
          strokeWidth="1.8"
        />

        {bulbs.map((b, i) => (
          <g key={i} className={i % 2 === 0 ? 'festive-twinkle-svg' : undefined}>
            <circle cx={b.cx} cy={b.cy} r={isSuper ? 16 : 13} fill={`url(#${i % 3 === 1 && isSuper ? glowColorId : glowWarmId})`} />
            <rect x={b.cx - 2.2} y={b.cy - 7} width="4.4" height="4" rx="0.8" fill="#57534E" />
            <ellipse cx={b.cx} cy={b.cy} rx="3.8" ry="5.2" fill={b.color} />
            <circle cx={b.cx - 1.1} cy={b.cy - 1.7} r="1.2" fill="#FFFFFF" opacity="0.9" />
          </g>
        ))}

        {/* Golden hanging bells tucked cleanly at left/right margins */}
        <g transform="translate(24, 8)">
          <path d="M8 9 C8 2, 20 2, 20 9 L24 23 H4 L8 9 Z" fill={`url(#${bellGradId})`} stroke="#92400E" strokeWidth="0.9" />
          <circle cx="14" cy="25" r="2.5" fill="#D97706" />
          <path d="M9 4 C5 1, 4 7, 11 6 C17 7, 22 1, 18 4" fill="#DC2626" />
        </g>
        <g transform="translate(1148, 8)">
          <path d="M8 9 C8 2, 20 2, 20 9 L24 23 H4 L8 9 Z" fill={`url(#${bellGradId})`} stroke="#92400E" strokeWidth="0.9" />
          <circle cx="14" cy="25" r="2.5" fill="#D97706" />
          <path d="M9 4 C5 1, 4 7, 11 6 C17 7, 22 1, 18 4" fill="#DC2626" />
        </g>
      </svg>
    </div>
  );
}

/* ============================================================================
 * 4. CORNER ORNAMENTS (Mobile Compact, Tablet/Desktop Grand)
 * ========================================================================== */

interface CornerOrnamentsProps {
  ornamentStyle: OrnamentStyle;
  intensity?: OrnamentIntensity;
  isDarkBackground?: boolean;
  compact?: boolean;
}

function renderCulturalOrClassicCorner(
  ornamentStyle: OrnamentStyle,
  gradId: string,
  isDarkBackground: boolean
) {
  switch (ornamentStyle) {
    case 'pine_berry':
      return <PineHollyCornerSvg gradId={gradId} />;
    case 'reindeer_pine':
      return <ReindeerSleighSvg isDarkBackground={isDarkBackground} gradId={gradId} />;
    case 'botanical_eucalyptus':
      return <BotanicalEucalyptusCornerSvg gradId={gradId} />;
    case 'royal_gold_filigree':
      return <RoyalGoldFiligreeCornerSvg gradId={gradId} />;
    case 'festive_balloons':
      return <FestiveBalloonsCornerSvg gradId={gradId} />;
    case 'islamic_geometric':
      return <IslamicGeometricCornerSvg gradId={gradId} />;
    case 'jawa_batik_gebyok':
      return <JawaBatikGebyokCornerSvg gradId={gradId} />;
    case 'sunda_priangan':
      return <SundaPrianganCornerSvg gradId={gradId} />;
    case 'bali_ukiran_poleng':
      return <BaliUkiranPolengCornerSvg gradId={gradId} />;
    case 'batak_ulos_gorga':
      return <BatakUlosGorgaCornerSvg gradId={gradId} />;
    case 'minang_rumah_gadang':
      return <MinangRumahGadangCornerSvg gradId={gradId} />;
    case 'bugis_lontara':
      return <BugisLontaraCornerSvg gradId={gradId} />;
    case 'oriental_chinoiserie':
      return <OrientalChinoiserieCornerSvg gradId={gradId} />;
    case 'indian_paisley_lotus':
      return <IndianPaisleyLotusCornerSvg gradId={gradId} />;
    case 'moroccan_arabesque':
      return <MoroccanArabesqueCornerSvg gradId={gradId} />;
    case 'japan_sakura_washi':
      return <JapanSakuraWashiCornerSvg gradId={gradId} />;
    case 'editorial_monochrome':
      return <EditorialMonochromeCornerSvg gradId={gradId} />;
    case 'boho_pampas_arch':
      return <BohoPampasArchCornerSvg gradId={gradId} />;
    case 'retro_disco_starburst':
      return <RetroDiscoStarburstCornerSvg gradId={gradId} />;
    case 'kids_safari_story':
      return <KidsSafariStoryCornerSvg gradId={gradId} />;
    default:
      return <BellsAndBaubleCornerSvg gradId={gradId} />;
  }
}

export function CornerOrnaments({
  ornamentStyle,
  intensity = 'festive',
  isDarkBackground = false,
  compact = false,
}: CornerOrnamentsProps) {
  const uid = useId().replace(/:/g, '');
  if (ornamentStyle === 'none' || intensity === 'hidden') return null;

  // Keep mobile <640px identical & subtle; progressively enlarge md:, lg:, xl: while staying outside text columns
  const topRightSize = compact
    ? 'h-20 w-20 opacity-80'
    : intensity === 'super_festive'
      ? 'h-16 w-16 opacity-38 sm:h-28 sm:w-28 sm:opacity-75 md:h-36 md:w-36 lg:h-48 lg:w-48 xl:h-52 xl:w-52 md:opacity-92'
      : intensity === 'festive'
        ? 'h-16 w-16 opacity-38 sm:h-24 sm:w-24 sm:opacity-70 md:h-32 md:w-32 lg:h-40 lg:w-40 xl:h-48 xl:w-48 md:opacity-85'
        : 'h-16 w-16 opacity-38 sm:h-20 sm:w-20 sm:opacity-60 md:h-28 md:w-28 lg:h-32 lg:w-32 md:opacity-70';

  const bottomLeftSize = compact
    ? 'h-16 w-16 opacity-70'
    : intensity === 'super_festive'
      ? 'h-14 w-14 opacity-28 sm:h-24 sm:w-24 sm:opacity-65 md:h-28 md:w-28 lg:h-36 lg:w-36 xl:h-44 xl:w-44 md:opacity-85'
      : intensity === 'festive'
        ? 'h-14 w-14 opacity-28 sm:h-20 sm:w-20 sm:opacity-60 md:h-24 md:w-24 lg:h-32 lg:w-32 xl:h-40 xl:w-40 md:opacity-78'
        : 'h-14 w-14 opacity-28 sm:h-18 sm:w-18 sm:opacity-50 md:h-24 md:w-24 lg:h-28 lg:w-28 md:opacity-65';

  const renderBottomLeft = () => {
    if (ornamentStyle === 'reindeer_pine') {
      return <DecoratedTreeSvg gradId={`${uid}-bl-tree`} />;
    }
    if (ornamentStyle === 'fairy_lights') {
      return <CandlesAndGiftsSvg gradId={`${uid}-bl-candles`} />;
    }
    if (ornamentStyle === 'complete') {
      return <ReindeerSleighSvg isDarkBackground={isDarkBackground} gradId={`${uid}-bl-comp`} />;
    }
    if (ornamentStyle === 'festive_balloons') {
      return <FestiveBalloonsCornerSvg gradId={`${uid}-bl-bal`} />;
    }
    if (ornamentStyle === 'islamic_geometric') {
      return (
        <div className="h-full w-full -scale-x-100">
          <IslamicGeometricCornerSvg gradId={`${uid}-bl-isl`} />
        </div>
      );
    }
    return (
      <div className="h-full w-full rotate-180">
        {renderCulturalOrClassicCorner(ornamentStyle, `${uid}-bl`, isDarkBackground)}
      </div>
    );
  };

  return (
    <div
      aria-hidden="true"
      data-testid="corner-ornaments"
      data-ornament-style={ornamentStyle}
      data-intensity={intensity}
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Top-right multi-color SVG ornament */}
      <div className={`absolute top-0 right-0 ${topRightSize}`}>
        {renderCulturalOrClassicCorner(ornamentStyle, `${uid}-tr`, isDarkBackground)}
      </div>

      {/* Bottom-left counter-balance multi-color SVG ornament */}
      <div className={`absolute bottom-0 left-0 ${bottomLeftSize}`}>
        {renderBottomLeft()}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. DESKTOP OUTER-MARGIN SIDE ORNAMENTS (Outside max-w-6xl Content Column)
 * ========================================================================== */

export type SideOrnamentPlacement =
  | 'gate'
  | 'hero'
  | 'greeting'
  | 'details'
  | 'gallery'
  | 'rundown'
  | 'rsvp';

interface DesktopSideOrnamentsProps {
  ornamentStyle: OrnamentStyle;
  intensity?: OrnamentIntensity;
  isDarkBackground?: boolean;
  placement: SideOrnamentPlacement;
}

/**
 * Renders festive SVG motifs strictly inside the outer left/right desktop gutters (xl:+ >= 1280px)
 * so main centered text (max-w-6xl) remains 100% unobstructed and mobile (< 1280px) stays clean.
 */
export function DesktopSideOrnaments({
  ornamentStyle,
  intensity = 'festive',
  isDarkBackground = false,
  placement,
}: DesktopSideOrnamentsProps) {
  const uid = useId().replace(/:/g, '');

  if (ornamentStyle === 'none' || intensity === 'minimal' || intensity === 'hidden') return null;
  if (intensity === 'festive' && (placement === 'rundown' || placement === 'rsvp')) {
    return null;
  }

  const sideSize =
    intensity === 'super_festive'
      ? 'w-20 min-[1380px]:w-28 2xl:w-34 opacity-90'
      : 'w-16 min-[1380px]:w-24 2xl:w-30 opacity-75';

  // Sections that also display CornerOrnaments place the left gutter ornament in the upper-mid gutter
  // so it never overlaps the bottom-left corner ornament.
  const leftVerticalPos =
    placement === 'hero' || placement === 'gate' ? 'top-28 lg:top-32' : 'bottom-6';

  const isChristmasClassicStyle =
    ornamentStyle === 'pine_berry' ||
    ornamentStyle === 'reindeer_pine' ||
    ornamentStyle === 'fairy_lights' ||
    ornamentStyle === 'complete';

  const renderLeft = () => {
    if (!isChristmasClassicStyle) {
      if (ornamentStyle === 'festive_balloons' || ornamentStyle === 'islamic_geometric') {
        return renderCulturalOrClassicCorner(ornamentStyle, `${uid}-ls`, isDarkBackground);
      }
      return (
        <div className="rotate-180">
          {renderCulturalOrClassicCorner(ornamentStyle, `${uid}-ls`, isDarkBackground)}
        </div>
      );
    }
    if (placement === 'gate' || placement === 'hero') {
      return ornamentStyle === 'pine_berry' ? (
        <CandlesAndGiftsSvg gradId={`${uid}-ls-cg`} />
      ) : (
        <DecoratedTreeSvg gradId={`${uid}-ls-tree`} />
      );
    }
    if (placement === 'greeting' || placement === 'gallery') {
      return <CandlesAndGiftsSvg gradId={`${uid}-ls-greet`} />;
    }
    if (placement === 'details') {
      return <DecoratedTreeSvg gradId={`${uid}-ls-det`} />;
    }
    return <ReindeerSleighSvg isDarkBackground={isDarkBackground} gradId={`${uid}-ls-rsvp`} />;
  };

  const renderRight = () => {
    if (!isChristmasClassicStyle) {
      return renderCulturalOrClassicCorner(ornamentStyle, `${uid}-rs`, isDarkBackground);
    }
    if (placement === 'gate' || placement === 'hero') {
      return ornamentStyle === 'fairy_lights' || ornamentStyle === 'complete' ? (
        <CandlesAndGiftsSvg gradId={`${uid}-rs-hero`} />
      ) : (
        <ReindeerSleighSvg isDarkBackground={isDarkBackground} gradId={`${uid}-rs-deer`} />
      );
    }
    if (placement === 'details' || placement === 'gallery') {
      return <CandlesAndGiftsSvg gradId={`${uid}-rs-det`} />;
    }
    if (placement === 'rundown' || placement === 'rsvp') {
      return <DecoratedTreeSvg gradId={`${uid}-rs-run`} />;
    }
    return null;
  };

  const rightNode = renderRight();

  return (
    <div
      aria-hidden="true"
      data-testid={`desktop-side-ornaments-${placement}`}
      className="pointer-events-none absolute inset-0 hidden overflow-hidden xl:block"
    >
      <div className={`absolute left-2 min-[1380px]:left-4 ${leftVerticalPos} ${sideSize}`}>
        {renderLeft()}
      </div>
      {rightNode ? (
        <div className={`absolute right-2 bottom-6 min-[1380px]:right-4 ${sideSize}`}>
          {rightNode}
        </div>
      ) : null}
    </div>
  );
}

/* ============================================================================
 * 6. SECTION ORNAMENT DIVIDER (Scaled up on Desktop, Crisp on Mobile)
 * ========================================================================== */

interface SectionOrnamentDividerProps {
  ornamentStyle: OrnamentStyle;
  accentColor: string;
  intensity?: OrnamentIntensity;
  isDarkBackground?: boolean;
}

export function SectionOrnamentDivider({
  ornamentStyle,
  accentColor,
  intensity = 'festive',
  isDarkBackground = false,
}: SectionOrnamentDividerProps) {
  const uid = useId().replace(/:/g, '');
  if (ornamentStyle === 'none' || intensity === 'hidden') {
    return null;
  }

  const isCulturalOrNewDivider =
    ornamentStyle === 'jawa_batik_gebyok' ||
    ornamentStyle === 'sunda_priangan' ||
    ornamentStyle === 'bali_ukiran_poleng' ||
    ornamentStyle === 'batak_ulos_gorga' ||
    ornamentStyle === 'minang_rumah_gadang' ||
    ornamentStyle === 'bugis_lontara' ||
    ornamentStyle === 'oriental_chinoiserie' ||
    ornamentStyle === 'indian_paisley_lotus' ||
    ornamentStyle === 'moroccan_arabesque' ||
    ornamentStyle === 'japan_sakura_washi' ||
    ornamentStyle === 'editorial_monochrome' ||
    ornamentStyle === 'boho_pampas_arch' ||
    ornamentStyle === 'retro_disco_starburst' ||
    ornamentStyle === 'kids_safari_story';

  const desktopScale =
    intensity === 'super_festive'
      ? 'sm:scale-125 lg:scale-150'
      : intensity === 'festive'
        ? 'sm:scale-110 lg:scale-125'
        : '';

  return (
    <div
      aria-hidden="true"
      className={`mx-auto flex w-full max-w-sm items-center gap-3 py-2 transition-transform ${desktopScale}`}
    >
      <span className="h-px flex-1 opacity-45" style={{ backgroundColor: accentColor }} />

      {isCulturalOrNewDivider ? (
        <CulturalSectionDividerSvg ornamentStyle={ornamentStyle} accentColor={accentColor} />
      ) : ornamentStyle === 'reindeer_pine' ? (
        <svg viewBox="0 0 64 28" className="h-7 w-16 shrink-0 overflow-visible">
          <polygon points="10,6 17,22 3,22" fill="#15803D" />
          <polygon points="54,6 61,22 47,22" fill="#166534" />
          <path
            d="M25 18 C26 14, 32 14, 36 15 C38 15, 39 10, 40 8 C41 6, 44 6, 45 8 C43 10, 41 16, 39 19 L41 25 L39 25 L37 20 L31 20 L29 25 L27 25 L29 19 L25 24 L23 23 Z"
            fill={isDarkBackground ? '#E5CA8D' : '#854D0E'}
          />
          <path d="M40 7 L37 3 M41 7 L44 3" stroke="#FACC15" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      ) : ornamentStyle === 'botanical_eucalyptus' ? (
        <svg viewBox="0 0 56 26" className="h-6 w-14 shrink-0 overflow-visible">
          <ellipse cx="14" cy="13" rx="8" ry="4" transform="rotate(-20 14 13)" fill="#6E927C" />
          <ellipse cx="42" cy="13" rx="8" ry="4" transform="rotate(20 42 13)" fill="#527562" />
          <circle cx="28" cy="13" r="5" fill="#FFFBF5" stroke={accentColor} strokeWidth="1.2" />
          <circle cx="28" cy="13" r="2" fill={accentColor} />
        </svg>
      ) : ornamentStyle === 'royal_gold_filigree' || ornamentStyle === 'islamic_geometric' ? (
        <svg viewBox="0 0 48 28" className="h-7 w-12 shrink-0 overflow-visible">
          <rect x="17" y="7" width="14" height="14" fill="none" stroke={accentColor} strokeWidth="1.5" />
          <rect
            x="17"
            y="7"
            width="14"
            height="14"
            transform="rotate(45 24 14)"
            fill="none"
            stroke={accentColor}
            strokeWidth="1.5"
          />
          <circle cx="24" cy="14" r="2.6" fill={accentColor} />
        </svg>
      ) : ornamentStyle === 'festive_balloons' ? (
        <svg viewBox="0 0 48 28" className="h-7 w-12 shrink-0 overflow-visible">
          <circle cx="15" cy="13" r="5.5" fill="#E11D48" />
          <circle cx="24" cy="11" r="6" fill="#2563EB" />
          <circle cx="33" cy="13" r="5.5" fill="#F59E0B" />
        </svg>
      ) : ornamentStyle === 'fairy_lights' ? (
        <svg viewBox="0 0 48 28" className="h-7 w-12 shrink-0 overflow-visible">
          <g transform="translate(8, 5) rotate(-12)">
            <path d="M6 6 C6 1, 14 1, 14 6 L17 16 H3 L6 6 Z" fill="#FACC15" stroke="#B45309" strokeWidth="0.7" />
            <circle cx="10" cy="17.5" r="1.6" fill="#B45309" />
          </g>
          <g transform="translate(22, 7) rotate(12)">
            <path d="M6 6 C6 1, 14 1, 14 6 L17 16 H3 L6 6 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="0.7" />
            <circle cx="10" cy="17.5" r="1.6" fill="#B45309" />
          </g>
          <path d="M24 3 C19 0, 17 5, 22 6 C26 5, 29 0, 24 3 Z" fill="#DC2626" />
          <circle cx="24" cy="5.5" r="1.8" fill="#EF4444" />
        </svg>
      ) : ornamentStyle === 'complete' ? (
        <svg viewBox="0 0 56 28" className="h-7 w-14 shrink-0 overflow-visible">
          <defs>
            <linearGradient id={`div-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path d="M18 18 C11 16, 6 11, 5 6 C12 7, 17 11, 22 16 Z" fill="#15803D" />
          <path d="M38 18 C45 16, 50 11, 51 6 C44 7, 39 11, 34 16 Z" fill="#166534" />
          <path d="M23 9 C23 4, 33 4, 33 9 L36 20 H20 L23 9 Z" fill={`url(#div-${uid})`} stroke="#92400E" strokeWidth="0.7" />
          <circle cx="28" cy="21.5" r="1.8" fill="#B45309" />
          <circle cx="20" cy="16" r="2.8" fill="#DC2626" />
          <circle cx="36" cy="16" r="2.8" fill="#DC2626" />
          <circle cx="28" cy="7" r="2.2" fill="#EF4444" />
        </svg>
      ) : (
        <svg viewBox="0 0 48 26" className="h-6 w-12 shrink-0 overflow-visible">
          <path d="M20 14 C13 15, 7 12, 4 7 C11 7, 16 10, 21 14 Z" fill="#15803D" />
          <path d="M28 14 C35 15, 41 12, 44 7 C37 7, 32 10, 27 14 Z" fill="#166534" />
          <circle cx="24" cy="11" r="3" fill="#DC2626" stroke="#7F1D1D" strokeWidth="0.6" />
          <circle cx="20.5" cy="15.5" r="2.6" fill="#B91C1C" />
          <circle cx="27.5" cy="15.5" r="2.6" fill="#EF4444" />
          <circle cx="23.2" cy="9.8" r="0.9" fill="#FEE2E2" />
        </svg>
      )}

      <span className="h-px flex-1 opacity-45" style={{ backgroundColor: accentColor }} />
    </div>
  );
}

/* ============================================================================
 * 7. FOOTER SILHOUETTE & ORNAMENT VIGNETTE
 * ========================================================================== */

interface FooterOrnamentProps {
  ornamentStyle: OrnamentStyle;
  intensity?: OrnamentIntensity;
  isDarkBackground?: boolean;
}

export function FooterOrnament({
  ornamentStyle,
  intensity = 'festive',
  isDarkBackground = true,
}: FooterOrnamentProps) {
  const uid = useId().replace(/:/g, '');
  if (ornamentStyle === 'none' || intensity === 'hidden') return null;

  const sizeClass =
    intensity === 'super_festive'
      ? 'h-20 w-32 opacity-45 sm:h-28 sm:w-48 lg:h-36 lg:w-60 sm:opacity-70'
      : intensity === 'festive'
        ? 'h-20 w-32 opacity-45 sm:h-24 sm:w-44 lg:h-32 lg:w-52 sm:opacity-60'
        : 'h-20 w-32 opacity-40 sm:h-24 sm:w-40 sm:opacity-50';

  const isFlipY =
    ornamentStyle !== 'fairy_lights' &&
    ornamentStyle !== 'reindeer_pine' &&
    ornamentStyle !== 'complete' &&
    ornamentStyle !== 'festive_balloons' &&
    ornamentStyle !== 'retro_disco_starburst' &&
    ornamentStyle !== 'kids_safari_story';

  return (
    <div
      aria-hidden="true"
      data-testid="footer-ornament"
      className={`pointer-events-none absolute right-2 bottom-0 sm:right-6 ${sizeClass}`}
    >
      {isFlipY ? (
        <div className="h-full w-full -scale-y-100">
          {renderCulturalOrClassicCorner(ornamentStyle, `${uid}-ft`, isDarkBackground)}
        </div>
      ) : ornamentStyle === 'fairy_lights' ||
        ornamentStyle === 'festive_balloons' ||
        ornamentStyle === 'retro_disco_starburst' ||
        ornamentStyle === 'kids_safari_story' ? (
        renderCulturalOrClassicCorner(ornamentStyle, `${uid}-ft`, isDarkBackground)
      ) : (
        <ReindeerSleighSvg isDarkBackground={isDarkBackground} gradId={`${uid}-ft-deer`} />
      )}
    </div>
  );
}
