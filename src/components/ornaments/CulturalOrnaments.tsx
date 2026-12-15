import type { OrnamentStyle } from '../../types/event';

/* ============================================================================
 * 14 NEW CULTURAL, ETHNIC, EDITORIAL & CELEBRATION INLINE SVG ORNAMENTS
 * ========================================================================== */

export function JawaBatikGebyokCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-jw`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E6C27A" />
          <stop offset="55%" stopColor="#B88A36" />
          <stop offset="100%" stopColor="#7B4B2A" />
        </linearGradient>
      </defs>
      {/* Carved Gebyok architectural double frame */}
      <path d="M22 14 H166 V158" fill="none" stroke={`url(#${gradId}-jw)`} strokeWidth="2.4" />
      <path d="M40 26 H154 V140" fill="none" stroke="#5A341B" strokeOpacity="0.65" strokeWidth="1.4" />
      {/* Kawung batik 4-petal medallion */}
      <g transform="translate(134, 46)">
        <circle cx="0" cy="0" r="24" fill="none" stroke={`url(#${gradId}-jw)`} strokeWidth="1.4" />
        <ellipse cx="0" cy="-11" rx="6" ry="10" fill="#7B4B2A" fillOpacity="0.22" stroke={`url(#${gradId}-jw)`} strokeWidth="1.3" />
        <ellipse cx="0" cy="11" rx="6" ry="10" fill="#7B4B2A" fillOpacity="0.22" stroke={`url(#${gradId}-jw)`} strokeWidth="1.3" />
        <ellipse cx="-11" cy="0" rx="10" ry="6" fill="#7B4B2A" fillOpacity="0.22" stroke={`url(#${gradId}-jw)`} strokeWidth="1.3" />
        <ellipse cx="11" cy="0" rx="10" ry="6" fill="#7B4B2A" fillOpacity="0.22" stroke={`url(#${gradId}-jw)`} strokeWidth="1.3" />
        <circle cx="0" cy="0" r="3.5" fill="#B88A36" />
      </g>
      {/* Parang wave scroll */}
      <path d="M58 14 Q74 28 90 14 Q102 26 116 14" fill="none" stroke={`url(#${gradId}-jw)`} strokeWidth="1.6" />
      <path d="M166 86 Q152 102 166 118" fill="none" stroke={`url(#${gradId}-jw)`} strokeWidth="1.6" />
    </svg>
  );
}

export function SundaPrianganCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-sd`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6B9B7B" />
          <stop offset="100%" stopColor="#2A523B" />
        </linearGradient>
      </defs>
      {/* Delicate bamboo nodes */}
      <path d="M36 16 H164 V144" fill="none" stroke="#C29B47" strokeWidth="1.8" strokeOpacity="0.75" />
      <circle cx="88" cy="16" r="2.5" fill="#C29B47" />
      <circle cx="164" cy="92" r="2.5" fill="#C29B47" />
      {/* Priangan tropical leaves */}
      <path d="M162 18 Q112 30 72 64" fill="none" stroke="#2A523B" strokeWidth="1.8" />
      <ellipse cx="122" cy="28" rx="14" ry="6.5" transform="rotate(-18 122 28)" fill={`url(#${gradId}-sd)`} />
      <ellipse cx="92" cy="44" rx="13" ry="6" transform="rotate(-30 92 44)" fill="#4B775B" />
      <ellipse cx="144" cy="56" rx="13" ry="6" transform="rotate(-65 144 56)" fill={`url(#${gradId}-sd)`} />
      {/* Jasmine (Melati) blossom */}
      <g transform="translate(144, 34)">
        <circle cx="0" cy="-8" r="5" fill="#FFFDF7" stroke="#C29B47" strokeWidth="0.9" />
        <circle cx="8" cy="0" r="5" fill="#FFFDF7" stroke="#C29B47" strokeWidth="0.9" />
        <circle cx="0" cy="8" r="5" fill="#FFFDF7" stroke="#C29B47" strokeWidth="0.9" />
        <circle cx="-8" cy="0" r="5" fill="#FFFDF7" stroke="#C29B47" strokeWidth="0.9" />
        <circle cx="0" cy="0" r="3" fill="#C29B47" />
      </g>
    </svg>
  );
}

export function BaliUkiranPolengCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-bl`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#C8942E" />
          <stop offset="100%" stopColor="#9A3424" />
        </linearGradient>
      </defs>
      {/* Poleng inspired sacred checkered accent */}
      <g transform="translate(142, 14)" opacity="0.88">
        <rect x="0" y="0" width="8" height="8" fill="#1F1D1C" />
        <rect x="8" y="0" width="8" height="8" fill="#FAF5EB" stroke="#1F1D1C" strokeWidth="0.4" />
        <rect x="16" y="0" width="8" height="8" fill="#1F1D1C" />
        <rect x="0" y="8" width="8" height="8" fill="#FAF5EB" stroke="#1F1D1C" strokeWidth="0.4" />
        <rect x="8" y="8" width="8" height="8" fill="#1F1D1C" />
        <rect x="16" y="8" width="8" height="8" fill="#FAF5EB" stroke="#1F1D1C" strokeWidth="0.4" />
      </g>
      {/* Patra Bali curling filigree */}
      <path
        d="M32 16 H134 C154 16 164 26 164 46 V148"
        fill="none"
        stroke={`url(#${gradId}-bl)`}
        strokeWidth="2.4"
      />
      <path
        d="M148 36 C126 34 114 48 126 62 C136 72 150 62 144 50"
        fill="none"
        stroke="#C8942E"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Balinese golden lotus */}
      <g transform="translate(132, 46)">
        <path d="M0 -14 Q7 -5 0 4 Q-7 -5 0 -14 Z" fill="#9A3424" stroke="#FDE047" strokeWidth="0.9" />
        <path d="M-12 -6 Q-2 -2 0 4 Q-10 4 -12 -6 Z" fill="#C8942E" />
        <path d="M12 -6 Q2 -2 0 4 Q10 4 12 -6 Z" fill="#C8942E" />
      </g>
    </svg>
  );
}

export function BatakUlosGorgaCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-bt`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E5B95C" />
          <stop offset="100%" stopColor="#8F1D21" />
        </linearGradient>
      </defs>
      {/* Ulos tri-color border band */}
      <path d="M24 12 H168 V156" fill="none" stroke="#1E1B1A" strokeWidth="4" />
      <path d="M28 18 H162 V150" fill="none" stroke="#8F1D21" strokeWidth="2.5" />
      <path d="M32 23 H157 V145" fill="none" stroke="#C7922B" strokeWidth="1.4" />
      {/* Gorga double spiral */}
      <path
        d="M150 32 C122 30 112 52 130 64 C144 74 156 58 144 48"
        fill="none"
        stroke={`url(#${gradId}-bt)`}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <polygon points="88,12 96,20 88,28 80,20" fill="#8F1D21" stroke="#C7922B" strokeWidth="1" />
      <polygon points="168,88 160,96 152,88 160,80" fill="#8F1D21" stroke="#C7922B" strokeWidth="1" />
    </svg>
  );
}

export function MinangRumahGadangCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-mn`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5D77F" />
          <stop offset="100%" stopColor="#CA982F" />
        </linearGradient>
      </defs>
      <path d="M24 16 H164 V156" fill="none" stroke={`url(#${gradId}-mn)`} strokeWidth="2" />
      {/* Stylized Gonjong roof spires */}
      <path
        d="M106 38 Q128 36 138 14 Q142 34 162 42 Q144 48 148 72 Q132 54 106 38 Z"
        fill="#6F1627"
        stroke={`url(#${gradId}-mn)`}
        strokeWidth="1.6"
      />
      {/* Pucuk Rebung (bamboo shoot) songket triangles */}
      <polygon points="60,16 70,32 50,32" fill="#CA982F" fillOpacity="0.8" />
      <polygon points="82,16 92,32 72,32" fill="#6F1627" stroke="#CA982F" strokeWidth="0.8" />
      <polygon points="164,92 148,102 148,82" fill="#CA982F" fillOpacity="0.8" />
    </svg>
  );
}

export function BugisLontaraCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3D078" />
          <stop offset="100%" stopColor="#C8962E" />
        </linearGradient>
      </defs>
      <path d="M26 16 H164 V154" fill="none" stroke={`url(#${gradId}-bg)`} strokeWidth="2" />
      {/* Diamond silk weave lattice */}
      <g transform="translate(132, 46)">
        <polygon points="0,-24 24,0 0,24 -24,0" fill="#7A1F5C" fillOpacity="0.16" stroke={`url(#${gradId}-bg)`} strokeWidth="1.8" />
        <polygon points="0,-14 14,0 0,14 -14,0" fill="none" stroke="#7A1F5C" strokeWidth="1.2" />
        <circle cx="0" cy="0" r="5" fill="#C8962E" />
      </g>
      <path d="M64 16 L72 24 L64 32 L56 24 Z" fill="#7A1F5C" stroke="#C8962E" strokeWidth="0.9" />
      <path d="M164 94 L156 102 L148 94 L156 86 Z" fill="#7A1F5C" stroke="#C8962E" strokeWidth="0.9" />
    </svg>
  );
}

export function OrientalChinoiserieCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-ch`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#C9972C" />
        </linearGradient>
      </defs>
      {/* Fretwork corner border */}
      <path d="M36 14 H166 V144" fill="none" stroke="#9E1B1B" strokeWidth="2.2" />
      <path d="M48 24 H156 V132" fill="none" stroke={`url(#${gradId}-ch)`} strokeWidth="1.2" />
      <rect x="142" y="14" width="24" height="24" fill="none" stroke="#9E1B1B" strokeWidth="1.8" />
      {/* Auspicious Xiangyun cloud motif */}
      <path
        d="M68 28 C68 20 82 20 84 28 C92 24 102 30 96 38 C86 42 72 38 68 28 Z"
        fill="#C9972C"
        fillOpacity="0.28"
        stroke={`url(#${gradId}-ch)`}
        strokeWidth="1.5"
      />
      {/* Hanging red & gold lantern */}
      <line x1="126" y1="14" x2="126" y2="34" stroke="#C9972C" strokeWidth="1.4" />
      <rect x="119" y="34" width="14" height="4" rx="1" fill="#C9972C" />
      <ellipse cx="126" cy="52" rx="14" ry="15" fill="#9E1B1B" stroke="#FACC15" strokeWidth="1.1" />
      <path d="M126 37 V67 M117 41 Q126 52 117 63 M135 41 Q126 52 135 63" fill="none" stroke="#C9972C" strokeWidth="0.9" />
      <rect x="120" y="67" width="12" height="3.5" rx="1" fill="#C9972C" />
      <line x1="126" y1="70.5" x2="126" y2="84" stroke="#9E1B1B" strokeWidth="1.6" />
    </svg>
  );
}

export function IndianPaisleyLotusCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-in`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#8C1C3A" />
        </linearGradient>
      </defs>
      <path d="M28 16 H164 V152" fill="none" stroke="#D48B1B" strokeWidth="2" />
      {/* Royal Paisley (Buta) */}
      <path
        d="M148 28 C126 24 114 48 128 62 C142 74 162 56 152 38 C149 32 144 30 148 28 Z"
        fill="#8C1C3A"
        fillOpacity="0.18"
        stroke={`url(#${gradId}-in)`}
        strokeWidth="2"
      />
      <circle cx="138" cy="48" r="5" fill="#D48B1B" />
      {/* Marigold garland dots */}
      <circle cx="96" cy="22" r="4.5" fill="#F59E0B" />
      <circle cx="78" cy="22" r="3.5" fill="#8C1C3A" />
      <circle cx="62" cy="22" r="4.5" fill="#F59E0B" />
      <circle cx="158" cy="96" r="4.5" fill="#115E48" />
    </svg>
  );
}

export function MoroccanArabesqueCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-mr`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#C49A3A" />
        </linearGradient>
      </defs>
      {/* Arabesque pointed arch corner */}
      <path
        d="M24 16 H112 Q164 16 164 68 V156"
        fill="none"
        stroke={`url(#${gradId}-mr)`}
        strokeWidth="2"
      />
      <path
        d="M44 26 H108 Q154 26 154 72 V138"
        fill="none"
        stroke={`url(#${gradId}-mr)`}
        strokeWidth="1"
        strokeOpacity="0.7"
      />
      {/* 8-pointed Moroccan star */}
      <g transform="translate(132, 46)">
        <rect x="-18" y="-18" width="36" height="36" fill="none" stroke={`url(#${gradId}-mr)`} strokeWidth="1.6" />
        <rect x="-18" y="-18" width="36" height="36" transform="rotate(45)" fill="none" stroke={`url(#${gradId}-mr)`} strokeWidth="1.6" />
        <circle cx="0" cy="0" r="4.5" fill="#DEC074" />
      </g>
      {/* Hanging Moroccan lantern */}
      <line x1="76" y1="16" x2="76" y2="36" stroke="#DEC074" strokeWidth="1.3" />
      <path d="M68 36 L76 28 L84 36 L86 58 L76 68 L66 58 Z" fill="#0D4A3E" stroke="#DEC074" strokeWidth="1.3" />
      <circle cx="76" cy="48" r="4" fill="#FEF08A" />
    </svg>
  );
}

export function JapanSakuraWashiCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-jp`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBCFE8" />
          <stop offset="100%" stopColor="#C97B8A" />
        </linearGradient>
      </defs>
      {/* Subtle Seigaiha wave arc */}
      <path d="M126 16 A40 40 0 0 0 166 56" fill="none" stroke="#3B4D3B" strokeOpacity="0.28" strokeWidth="1.2" />
      <path d="M138 16 A28 28 0 0 0 166 44" fill="none" stroke="#3B4D3B" strokeOpacity="0.28" strokeWidth="1.2" />
      {/* Sumi ink branch */}
      <path d="M168 18 Q122 34 72 64" fill="none" stroke="#262A27" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M126 36 Q112 22 96 18" fill="none" stroke="#262A27" strokeWidth="1.6" strokeLinecap="round" />
      {/* Sakura 5-petal blossoms */}
      {[
        { x: 138, y: 34, s: 1 },
        { x: 102, y: 24, s: 0.8 },
        { x: 84, y: 56, s: 0.75 },
      ].map((b, idx) => (
        <g key={idx} transform={`translate(${b.x}, ${b.y}) scale(${b.s})`}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-8"
              rx="4.2"
              ry="7"
              transform={`rotate(${deg})`}
              fill={`url(#${gradId}-jp)`}
            />
          ))}
          <circle cx="0" cy="0" r="2.8" fill="#FDE047" />
        </g>
      ))}
    </svg>
  );
}

export function EditorialMonochromeCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 160 160" className="h-full w-full overflow-visible">
      <path d="M24 14 H146 V136" fill="none" stroke="#171717" strokeOpacity="0.65" strokeWidth="1.4" />
      <path d="M40 26 H134 V120" fill="none" stroke="#6E6A63" strokeOpacity="0.45" strokeWidth="0.9" />
      <polygon points="134,20 140,26 134,32 128,26" fill="none" stroke={`#171717`} strokeWidth="1.3" data-grad={gradId} />
    </svg>
  );
}

export function BohoPampasArchCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-bh`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E6B89C" />
          <stop offset="100%" stopColor="#A44A32" />
        </linearGradient>
      </defs>
      {/* Terracotta Sun & Arch */}
      <circle cx="136" cy="42" r="20" fill="#A44A32" fillOpacity="0.18" stroke="#A44A32" strokeWidth="1.4" />
      <path d="M38 16 H128 Q164 16 164 52 V142" fill="none" stroke={`url(#${gradId}-bh)`} strokeWidth="2" />
      {/* Pampas plumes */}
      <path d="M160 22 Q122 52 94 94" fill="none" stroke="#8C6239" strokeWidth="1.5" />
      <ellipse cx="114" cy="68" rx="16" ry="6" transform="rotate(-48 114 68)" fill="#E7D7C1" stroke="#C68B59" strokeWidth="0.9" />
      <ellipse cx="132" cy="48" rx="14" ry="5" transform="rotate(-42 132 48)" fill="#F3E6D3" stroke="#C68B59" strokeWidth="0.9" />
    </svg>
  );
}

export function RetroDiscoStarburstCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <radialGradient id={`${gradId}-dc`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#38BDF8" />
        </radialGradient>
      </defs>
      <line x1="132" y1="0" x2="132" y2="28" stroke="#38BDF8" strokeWidth="1.4" />
      <circle cx="132" cy="52" r="24" fill={`url(#${gradId}-dc)`} stroke="#FFFFFF" strokeOpacity="0.6" strokeWidth="1" />
      <path d="M110 52 H154 M114 40 H150 M114 64 H150 M132 28 V76" stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="0.9" />
      {/* Starbursts */}
      <path d="M84 22 L87 32 L97 35 L87 38 L84 48 L81 38 L71 35 L81 32 Z" fill="#FACC15" />
      <path d="M158 96 L160 103 L167 105 L160 107 L158 114 L156 107 L149 105 L156 103 Z" fill="#38BDF8" />
    </svg>
  );
}

export function KidsSafariStoryCornerSvg({ gradId }: { gradId: string }) {
  return (
    <svg viewBox="0 0 180 180" className="h-full w-full overflow-visible">
      <defs>
        <linearGradient id={`${gradId}-sf`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="100%" stopColor="#2F6B3F" />
        </linearGradient>
      </defs>
      {/* Warm Story Sun */}
      <circle cx="144" cy="36" r="18" fill="#FBBF24" stroke="#E07A22" strokeWidth="1.5" />
      {/* Tropical Safari Leaves */}
      <path d="M158 18 Q112 24 72 52 Q112 56 158 18 Z" fill={`url(#${gradId}-sf)`} />
      <path d="M164 36 Q134 76 116 116 Q154 92 164 36 Z" fill="#2F6B3F" />
      <path d="M84 20 L87 27 L94 29 L87 31 L84 38 L81 31 L74 29 L81 27 Z" fill="#E07A22" />
    </svg>
  );
}

export function CulturalSectionDividerSvg({
  ornamentStyle,
  accentColor,
}: {
  ornamentStyle: OrnamentStyle;
  accentColor: string;
}) {
  if (ornamentStyle === 'jawa_batik_gebyok') {
    return (
      <svg viewBox="0 0 56 28" className="h-7 w-14 shrink-0 overflow-visible">
        <ellipse cx="28" cy="8" rx="4" ry="6" fill="none" stroke={accentColor} strokeWidth="1.4" />
        <ellipse cx="28" cy="20" rx="4" ry="6" fill="none" stroke={accentColor} strokeWidth="1.4" />
        <ellipse cx="21" cy="14" rx="6" ry="4" fill="none" stroke={accentColor} strokeWidth="1.4" />
        <ellipse cx="35" cy="14" rx="6" ry="4" fill="none" stroke={accentColor} strokeWidth="1.4" />
        <circle cx="28" cy="14" r="2.2" fill={accentColor} />
      </svg>
    );
  }
  if (ornamentStyle === 'sunda_priangan') {
    return (
      <svg viewBox="0 0 56 26" className="h-6 w-14 shrink-0 overflow-visible">
        <ellipse cx="16" cy="13" rx="8" ry="3.5" transform="rotate(-18 16 13)" fill="#4B775B" />
        <ellipse cx="40" cy="13" rx="8" ry="3.5" transform="rotate(18 40 13)" fill="#2A523B" />
        <circle cx="28" cy="13" r="4.5" fill="#FFFDF7" stroke={accentColor} strokeWidth="1.2" />
        <circle cx="28" cy="13" r="1.8" fill={accentColor} />
      </svg>
    );
  }
  if (ornamentStyle === 'bali_ukiran_poleng') {
    return (
      <svg viewBox="0 0 56 28" className="h-7 w-14 shrink-0 overflow-visible">
        <path d="M28 5 Q34 12 28 20 Q22 12 28 5 Z" fill={accentColor} />
        <path d="M16 12 Q22 14 26 20 Q16 20 16 12 Z" fill="#9A3424" />
        <path d="M40 12 Q34 14 30 20 Q40 20 40 12 Z" fill="#9A3424" />
      </svg>
    );
  }
  if (ornamentStyle === 'batak_ulos_gorga' || ornamentStyle === 'bugis_lontara') {
    return (
      <svg viewBox="0 0 56 28" className="h-7 w-14 shrink-0 overflow-visible">
        <polygon points="28,4 38,14 28,24 18,14" fill="none" stroke={accentColor} strokeWidth="1.6" />
        <polygon points="28,9 33,14 28,19 23,14" fill={accentColor} />
      </svg>
    );
  }
  if (ornamentStyle === 'minang_rumah_gadang') {
    return (
      <svg viewBox="0 0 60 28" className="h-7 w-15 shrink-0 overflow-visible">
        <path d="M8 20 Q20 18 24 6 Q28 16 30 16 Q32 16 36 6 Q40 18 52 20 Z" fill="#6F1627" stroke={accentColor} strokeWidth="1.3" />
      </svg>
    );
  }
  if (ornamentStyle === 'oriental_chinoiserie') {
    return (
      <svg viewBox="0 0 56 28" className="h-7 w-14 shrink-0 overflow-visible">
        <ellipse cx="28" cy="14" rx="9" ry="10" fill="#9E1B1B" stroke={accentColor} strokeWidth="1.2" />
        <path d="M28 4 V24" stroke={accentColor} strokeWidth="1" />
      </svg>
    );
  }
  if (ornamentStyle === 'indian_paisley_lotus') {
    return (
      <svg viewBox="0 0 56 28" className="h-7 w-14 shrink-0 overflow-visible">
        <path d="M28 5 Q34 13 28 22 Q22 13 28 5 Z" fill="#8C1C3A" stroke={accentColor} strokeWidth="1" />
        <circle cx="18" cy="14" r="3" fill="#F59E0B" />
        <circle cx="38" cy="14" r="3" fill="#F59E0B" />
      </svg>
    );
  }
  if (ornamentStyle === 'japan_sakura_washi') {
    return (
      <svg viewBox="0 0 48 28" className="h-7 w-12 shrink-0 overflow-visible">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="24"
            cy="8"
            rx="3.2"
            ry="5"
            transform={`rotate(${deg} 24 14)`}
            fill="#FBCFE8"
            stroke={accentColor}
            strokeWidth="0.7"
          />
        ))}
        <circle cx="24" cy="14" r="2.2" fill="#FACC15" />
      </svg>
    );
  }
  if (ornamentStyle === 'retro_disco_starburst') {
    return (
      <svg viewBox="0 0 48 28" className="h-7 w-12 shrink-0 overflow-visible">
        <path d="M24 3 L26.5 11.5 L35 14 L26.5 16.5 L24 25 L21.5 16.5 L13 14 L21.5 11.5 Z" fill={accentColor} />
      </svg>
    );
  }
  if (ornamentStyle === 'kids_safari_story') {
    return (
      <svg viewBox="0 0 48 28" className="h-7 w-12 shrink-0 overflow-visible">
        <circle cx="24" cy="14" r="6" fill="#FBBF24" stroke="#E07A22" strokeWidth="1.2" />
      </svg>
    );
  }
  if (ornamentStyle === 'editorial_monochrome') {
    return (
      <svg viewBox="0 0 48 24" className="h-6 w-12 shrink-0 overflow-visible">
        <polygon points="24,6 30,12 24,18 18,12" fill="none" stroke={accentColor} strokeWidth="1.2" />
      </svg>
    );
  }
  // moroccan_arabesque / boho_pampas_arch fallback
  return (
    <svg viewBox="0 0 48 28" className="h-7 w-12 shrink-0 overflow-visible">
      <rect x="17" y="7" width="14" height="14" fill="none" stroke={accentColor} strokeWidth="1.4" />
      <rect x="17" y="7" width="14" height="14" transform="rotate(45 24 14)" fill="none" stroke={accentColor} strokeWidth="1.4" />
      <circle cx="24" cy="14" r="2.4" fill={accentColor} />
    </svg>
  );
}
