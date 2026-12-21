interface ProductIllustrationSvgProps {
  svg_id: string;
  class_name?: string;
}

export function ProductIllustrationSvg({
  svg_id,
  class_name = 'w-24 h-24 sm:w-28 sm:h-28',
}: ProductIllustrationSvgProps) {
  const base_svg_props = {
    viewBox: '0 0 120 120',
    fill: 'none',
    'aria-hidden': true as const,
    className: `${class_name} select-none`,
  };

  switch (svg_id) {
    case 'smartwatch':
      return (
        <svg {...base_svg_props}>
          <rect x="44" y="12" width="32" height="22" rx="6" fill="var(--color-border-subtle)" />
          <rect x="44" y="86" width="32" height="22" rx="6" fill="var(--color-border-subtle)" />
          <rect x="33" y="28" width="54" height="64" rx="14" fill="var(--color-text-primary)" />
          <rect x="39" y="34" width="42" height="52" rx="9" fill="var(--color-surface)" />
          <circle cx="60" cy="60" r="13" stroke="var(--color-accent-primary)" strokeWidth="3.5" />
          <path d="M60 52V60L66 64" stroke="var(--color-text-primary)" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="87" y="48" width="4" height="12" rx="2" fill="var(--color-text-secondary)" />
        </svg>
      );

    case 'pants':
      return (
        <svg {...base_svg_props}>
          <path
            d="M36 20H84L90 100H68L60 56L52 100H30L36 20Z"
            fill="var(--color-text-secondary)"
            fillOpacity="0.22"
            stroke="var(--color-text-primary)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M36 29H84" stroke="var(--color-text-primary)" strokeWidth="2.5" />
          <circle cx="60" cy="24.5" r="2" fill="var(--color-accent-primary)" />
          <path d="M40 35C44 40 44 45 39 48M80 35C76 40 76 45 81 48" stroke="var(--color-text-secondary)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'dental_kit':
      return (
        <svg {...base_svg_props}>
          <rect x="28" y="30" width="16" height="68" rx="8" fill="var(--color-surface)" stroke="var(--color-text-primary)" strokeWidth="2.5" />
          <rect x="30" y="18" width="12" height="16" rx="4" fill="var(--color-trust-green)" />
          <path d="M56 26H68L66 96H58L56 26Z" fill="var(--color-surface)" stroke="var(--color-text-primary)" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="55" y="18" width="14" height="10" rx="3" fill="var(--color-accent-primary)" />
          <path d="M80 28C86 28 90 36 88 52L82 96H76L80 28Z" fill="var(--color-surface-muted)" stroke="var(--color-text-primary)" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );

    case 'facial_gel':
      return (
        <svg {...base_svg_props}>
          <rect x="34" y="42" width="52" height="58" rx="12" fill="var(--color-peach-banner)" stroke="var(--color-text-primary)" strokeWidth="2.5" />
          <rect x="44" y="24" width="32" height="18" rx="4" fill="var(--color-text-primary)" />
          <rect x="54" y="15" width="12" height="9" rx="2" fill="var(--color-text-secondary)" />
          <circle cx="60" cy="70" r="14" fill="var(--color-surface)" stroke="var(--color-trust-green)" strokeWidth="2.5" />
          <path d="M60 61C63 66 65 69 65 72A5 5 0 0 1 55 72C55 69 57 66 60 61Z" fill="var(--color-trust-green)" />
        </svg>
      );

    case 'glasses':
      return (
        <svg {...base_svg_props}>
          <rect x="16" y="46" width="36" height="28" rx="10" fill="var(--color-text-primary)" fillOpacity="0.14" stroke="var(--color-text-primary)" strokeWidth="3" />
          <rect x="68" y="46" width="36" height="28" rx="10" fill="var(--color-text-primary)" fillOpacity="0.14" stroke="var(--color-text-primary)" strokeWidth="3" />
          <path d="M52 57C56 53 64 53 68 57" stroke="var(--color-text-primary)" strokeWidth="3" strokeLinecap="round" />
          <path d="M24 54L32 66M76 54L84 66" stroke="var(--color-accent-primary)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'sneakers':
      return (
        <svg {...base_svg_props}>
          <path
            d="M18 74C18 64 26 52 38 46L50 34L66 48C76 56 88 58 100 62C104 64 106 70 104 76H18V74Z"
            fill="var(--color-surface)"
            stroke="var(--color-text-primary)"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <rect x="16" y="76" width="90" height="10" rx="5" fill="var(--color-text-primary)" />
          <path d="M46 46L54 54M54 42L62 50" stroke="var(--color-accent-primary)" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'flashlight':
      return (
        <svg {...base_svg_props}>
          <path d="M22 48H68L82 36H94V84H82L68 72H22V48Z" fill="var(--color-text-primary)" />
          <rect x="28" y="53" width="24" height="14" rx="4" fill="var(--color-text-secondary)" />
          <circle cx="58" cy="60" r="4" fill="var(--color-accent-primary)" />
          <path d="M98 46L108 40M98 60H110M98 74L108 80" stroke="var(--color-accent-primary)" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'toy_car':
      return (
        <svg {...base_svg_props}>
          <path d="M22 68L30 46H74L88 60L100 64V76H22V68Z" fill="var(--color-flash-red)" stroke="var(--color-text-primary)" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M36 50H68L78 60H32L36 50Z" fill="var(--color-surface)" />
          <circle cx="38" cy="78" r="10" fill="var(--color-text-primary)" />
          <circle cx="38" cy="78" r="4" fill="var(--color-surface)" />
          <circle cx="84" cy="78" r="10" fill="var(--color-text-primary)" />
          <circle cx="84" cy="78" r="4" fill="var(--color-surface)" />
        </svg>
      );

    case 'necklace':
      return (
        <svg {...base_svg_props}>
          <path d="M30 28C30 62 45 78 60 78C75 78 90 62 90 28" stroke="var(--color-text-primary)" strokeWidth="2.5" strokeDasharray="3 3" strokeLinecap="round" />
          <circle cx="60" cy="84" r="11" fill="var(--color-peach-banner)" stroke="var(--color-accent-primary)" strokeWidth="2.5" />
          <path d="M60 77L64 84L60 91L56 84L60 77Z" fill="var(--color-accent-primary)" />
        </svg>
      );

    case 'backpack':
      return (
        <svg {...base_svg_props}>
          <path d="M46 28C46 20 74 20 74 28" stroke="var(--color-text-primary)" strokeWidth="3" strokeLinecap="round" />
          <rect x="30" y="28" width="60" height="72" rx="16" fill="var(--color-text-secondary)" fillOpacity="0.22" stroke="var(--color-text-primary)" strokeWidth="2.5" />
          <rect x="39" y="58" width="42" height="32" rx="8" fill="var(--color-surface)" stroke="var(--color-text-primary)" strokeWidth="2" />
          <path d="M46 46H74" stroke="var(--color-accent-primary)" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'power_bank':
      return (
        <svg {...base_svg_props}>
          <rect x="36" y="18" width="48" height="84" rx="10" fill="var(--color-text-primary)" />
          <rect x="44" y="28" width="32" height="16" rx="4" fill="var(--color-surface)" />
          <path d="M62 56L54 68H61L58 80L67 66H60L62 56Z" fill="var(--color-promo-lime)" />
          <circle cx="52" cy="36" r="2.5" fill="var(--color-trust-green)" />
          <circle cx="60" cy="36" r="2.5" fill="var(--color-trust-green)" />
          <circle cx="68" cy="36" r="2.5" fill="var(--color-trust-green)" />
        </svg>
      );

    case 'moto_headset':
      return (
        <svg {...base_svg_props}>
          <path d="M28 60C28 38 42 24 60 24C78 24 92 38 92 60" stroke="var(--color-text-primary)" strokeWidth="5" strokeLinecap="round" />
          <rect x="20" y="54" width="16" height="30" rx="7" fill="var(--color-accent-primary)" stroke="var(--color-text-primary)" strokeWidth="2.5" />
          <rect x="84" y="54" width="16" height="30" rx="7" fill="var(--color-accent-primary)" stroke="var(--color-text-primary)" strokeWidth="2.5" />
          <path d="M32 82C38 92 48 94 58 92" stroke="var(--color-text-primary)" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="60" cy="92" r="4" fill="var(--color-text-primary)" />
        </svg>
      );

    case 'sport_set':
      return (
        <svg {...base_svg_props}>
          <path d="M36 22L48 18L60 24L72 18L84 22L92 38L80 44L76 34V58H44V34L40 44L28 38L36 22Z" fill="var(--color-trust-green)" fillOpacity="0.22" stroke="var(--color-text-primary)" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M44 64H76L82 100H65L60 78L55 100H38L44 64Z" fill="var(--color-text-primary)" fillOpacity="0.16" stroke="var(--color-text-primary)" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );

    case 'knives':
      return (
        <svg {...base_svg_props}>
          <path d="M26 24C44 24 52 44 52 70H38V24H26Z" fill="var(--color-surface-muted)" stroke="var(--color-text-primary)" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="38" y="70" width="12" height="28" rx="4" fill="var(--color-text-primary)" />
          <path d="M64 28C78 28 86 46 86 70H74V28H64Z" fill="var(--color-surface-muted)" stroke="var(--color-text-primary)" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="74" y="70" width="12" height="28" rx="4" fill="var(--color-accent-primary)" />
        </svg>
      );

    case 'drill':
      return (
        <svg {...base_svg_props}>
          <rect x="26" y="34" width="54" height="26" rx="6" fill="var(--color-accent-primary)" stroke="var(--color-text-primary)" strokeWidth="2.5" />
          <path d="M80 41H94V53H80V41Z" fill="var(--color-text-secondary)" stroke="var(--color-text-primary)" strokeWidth="2" />
          <path d="M94 47H108" stroke="var(--color-text-primary)" strokeWidth="3" strokeLinecap="round" />
          <path d="M40 60H56L52 92H36L40 60Z" fill="var(--color-text-primary)" />
          <rect x="30" y="90" width="32" height="12" rx="4" fill="var(--color-text-secondary)" />
        </svg>
      );

    case 'towels':
    default:
      return (
        <svg {...base_svg_props}>
          <rect x="26" y="28" width="68" height="22" rx="8" fill="var(--color-peach-banner)" stroke="var(--color-text-primary)" strokeWidth="2.5" />
          <rect x="26" y="50" width="68" height="22" rx="8" fill="var(--color-surface)" stroke="var(--color-text-primary)" strokeWidth="2.5" />
          <rect x="26" y="72" width="68" height="22" rx="8" fill="var(--color-surface-muted)" stroke="var(--color-text-primary)" strokeWidth="2.5" />
          <path d="M36 39H84M36 61H84M36 83H84" stroke="var(--color-text-secondary)" strokeWidth="2" strokeDasharray="4 3" strokeLinecap="round" />
        </svg>
      );
  }
}
