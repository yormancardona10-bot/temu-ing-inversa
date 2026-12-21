import { useEffect, useState } from 'react';
import {
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Tag,
  Truck,
} from 'lucide-react';
import type { LayoutVariant, TopPromoSlot } from '../../contracts/types';

interface TopPromoRotatorProps {
  layout_variant: LayoutVariant;
  left_slot: TopPromoSlot;
  center_slots: TopPromoSlot[];
  right_slot: TopPromoSlot;
  on_slot_click: (slot: TopPromoSlot) => void;
}

function PromoIcon({
  kind,
  accent,
}: {
  kind: TopPromoSlot['icon_kind'];
  accent?: boolean;
}) {
  const cls = `w-4 h-4 shrink-0 ${accent ? 'text-promo-lime' : 'text-on-dark'}`;
  switch (kind) {
    case 'truck':
      return <Truck className={cls} strokeWidth={2} aria-hidden="true" />;
    case 'return':
      return <RotateCcw className={cls} strokeWidth={2} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={cls} strokeWidth={2} aria-hidden="true" />;
    case 'phone':
      return <Smartphone className={cls} strokeWidth={2} aria-hidden="true" />;
    case 'tag':
    default:
      return <Tag className={cls} strokeWidth={2} aria-hidden="true" />;
  }
}

export function TopPromoRotator({
  layout_variant,
  left_slot,
  center_slots,
  right_slot,
  on_slot_click,
}: TopPromoRotatorProps) {
  const [active_index, set_active_index] = useState(0);
  const [is_paused, set_is_paused] = useState(false);

  useEffect(() => {
    if (center_slots.length <= 1 || is_paused) return;

    const prefers_reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefers_reduced) return;

    const interval_id = window.setInterval(() => {
      set_active_index((prev) => (prev + 1) % center_slots.length);
    }, 5000);

    return () => window.clearInterval(interval_id);
  }, [center_slots.length, is_paused]);

  const current_center = center_slots[active_index] ?? center_slots[0];
  const bar_bg =
    layout_variant === 'hero-green' ? 'bg-promo-top-green' : 'bg-promo-top-dark';

  return (
    <div
      className={`${bar_bg} text-on-dark border-b border-border-on-dark transition-colors duration-200`}
      onMouseEnter={() => set_is_paused(true)}
      onMouseLeave={() => set_is_paused(false)}
      onFocus={() => set_is_paused(true)}
      onBlur={() => set_is_paused(false)}
    >
      <div className="max-w-[1280px] mx-auto px-3 md:px-6 h-9 flex items-center justify-between text-xs">
        {/* Slot izquierdo (visible en tablet/desktop) */}
        <div className="hidden md:flex flex-1 min-w-0 justify-start pr-4 border-r border-border-on-dark">
          <button
            type="button"
            onClick={() => on_slot_click(left_slot)}
            className="inline-flex items-center gap-2 py-1 text-left hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-promo-lime rounded cursor-pointer whitespace-nowrap truncate"
          >
            <PromoIcon kind={left_slot.icon_kind} accent />
            <span className="font-semibold text-promo-lime">{left_slot.title}</span>
            {left_slot.subtitle ? (
              <span className="text-on-dark/85 truncate">{left_slot.subtitle}</span>
            ) : null}
          </button>
        </div>

        {/* Slot central rotativo */}
        <div className="flex-1 md:flex-[1.35] min-w-0 flex justify-center px-2 md:px-4 md:border-r md:border-border-on-dark">
          {current_center ? (
            <button
              key={current_center.id}
              type="button"
              onClick={() => on_slot_click(current_center)}
              aria-live="polite"
              className="inline-flex items-center gap-2 py-1 text-center hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-promo-lime rounded cursor-pointer min-w-0 max-w-full"
            >
              <PromoIcon
                kind={current_center.icon_kind}
                accent={current_center.is_accent}
              />
              <span
                className={`font-semibold whitespace-nowrap ${
                  current_center.is_accent ? 'text-promo-lime' : 'text-on-dark'
                }`}
              >
                {current_center.title}
              </span>
              {current_center.subtitle ? (
                <span className="text-on-dark/85 truncate">
                  · {current_center.subtitle}
                </span>
              ) : null}
            </button>
          ) : null}
        </div>

        {/* Slot derecho (visible en tablet/desktop) */}
        <div className="hidden md:flex flex-1 min-w-0 justify-end pl-4">
          <button
            type="button"
            onClick={() => on_slot_click(right_slot)}
            className="inline-flex items-center gap-2 py-1 text-right hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-promo-lime rounded cursor-pointer whitespace-nowrap truncate"
          >
            <PromoIcon kind={right_slot.icon_kind} />
            <span className="font-semibold text-on-dark">{right_slot.title}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
