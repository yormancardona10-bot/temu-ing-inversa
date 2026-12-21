import {
  Armchair,
  Baby,
  Backpack,
  Car,
  Coffee,
  Dumbbell,
  Footprints,
  Gem,
  Headphones,
  Lamp,
  Paintbrush,
  Puzzle,
  Shirt,
  ShoppingBag,
  Sparkles,
  Sprout,
  Utensils,
  Watch,
  Wrench,
} from 'lucide-react';
import type { LayoutVariant } from '../../contracts/types';

interface VelozaLogoProps {
  variant: LayoutVariant;
}

export function VelozaLogo({ variant }: VelozaLogoProps) {
  const is_hero = variant === 'hero-green';

  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={is_hero ? 'text-header-green-fg' : 'text-accent-primary'}
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="8"
          fill="currentColor"
          fillOpacity={is_hero ? 0.16 : 0.12}
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M9 10.5L14.8 22H17.2L23 10.5H19.6L16 18.2L12.4 10.5H9Z"
          fill="currentColor"
        />
        <circle cx="22.5" cy="20.5" r="2" fill="currentColor" />
      </svg>
      <span className="font-display text-lg font-extrabold tracking-tight leading-none">
        Veloza <span className="font-semibold opacity-90">Lab</span>
      </span>
    </span>
  );
}

interface CategoryThumbSvgProps {
  thumb_svg_id: string;
}

export function CategoryThumbSvg({ thumb_svg_id }: CategoryThumbSvgProps) {
  const icon_class = 'w-7 h-7 text-text-primary transition-transform duration-200 group-hover:scale-105';

  switch (thumb_svg_id) {
    case 'kitchen':
      return <Utensils className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'lamp':
      return <Lamp className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'apparel':
      return <Shirt className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'shoe':
      return <Footprints className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'bag':
      return <Backpack className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'tools':
      return <Wrench className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'beauty':
      return <Sparkles className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'car':
      return <Car className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'audio':
      return <Headphones className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'bed':
      return <Armchair className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'toy':
      return <Puzzle className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'jewelry':
      return <Gem className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'bottle':
      return <Coffee className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'plant':
      return <Sprout className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'craft':
      return <Paintbrush className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'sleepwear':
      return <ShoppingBag className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'baby':
      return <Baby className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'kids':
      return <Dumbbell className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'watch':
      return <Watch className={icon_class} strokeWidth={1.75} aria-hidden="true" />;
    case 'box':
    default:
      return (
        <svg
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className={icon_class}
        >
          <path
            d="M4.5 9.5L14 4.5L23.5 9.5V18.5L14 23.5L4.5 18.5V9.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M4.5 9.5L14 14.5L23.5 9.5M14 14.5V23.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
