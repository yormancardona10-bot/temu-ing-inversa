import { CheckCircle2, Layers } from 'lucide-react';
import type {
  BundleTier,
  CalculateBundleUnitPriceFn,
} from '../../contracts/types';
import { format_cop } from '../../utils/format';

export interface BundleTierSelectorProps {
  base_price_cop: number;
  tiers: BundleTier[];
  selected_tier_id: string;
  on_select_tier: (tier: BundleTier) => void;
  calculate_bundle_unit_price?: CalculateBundleUnitPriceFn;
}

const DEFAULT_DISCOUNT_BY_QTY: Record<number, number> = {
  1: 0,
  2: 8,
  3: 15,
};

export function BundleTierSelector({
  base_price_cop,
  tiers,
  selected_tier_id,
  on_select_tier,
  calculate_bundle_unit_price,
}: BundleTierSelectorProps) {
  if (tiers.length === 0) return null;

  return (
    <section aria-label="Selecciona cantidad o kit ahorro" className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-text-primary">
          <Layers className="w-4 h-4 text-accent-primary shrink-0" aria-hidden="true" />
          <span>Elige presentación / Kit ahorro</span>
        </div>
        <span className="text-[11px] font-medium text-trust-green">
          Menor precio por unidad
        </span>
      </div>

      <div
        role="radiogroup"
        aria-label="Opciones de pack y precio unitario"
        className="grid grid-cols-1 gap-2"
      >
        {tiers.map((tier) => {
          const computed = calculate_bundle_unit_price
            ? calculate_bundle_unit_price(
                base_price_cop,
                tier.quantity,
                DEFAULT_DISCOUNT_BY_QTY[tier.quantity] ?? 0,
              )
            : {
                unit_price_cop: tier.unit_price_cop,
                total_price_cop: tier.total_price_cop,
                savings_cop: tier.savings_cop,
              };

          const resolved_tier: BundleTier = {
            ...tier,
            unit_price_cop: computed.unit_price_cop,
            total_price_cop: computed.total_price_cop,
            savings_cop: computed.savings_cop,
          };
          const is_selected = tier.id === selected_tier_id;

          return (
            <button
              key={tier.id}
              type="button"
              role="radio"
              aria-checked={is_selected}
              onClick={() => on_select_tier(resolved_tier)}
              className={`w-full min-h-[60px] px-3.5 py-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-accent-primary ${
                is_selected
                  ? 'border-accent-primary bg-peach-banner ring-2 ring-accent-primary/25'
                  : 'border-border-subtle bg-surface hover:border-text-secondary/60'
              }`}
            >
              <div className="min-w-0 flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                    is_selected
                      ? 'border-accent-primary bg-accent-primary text-on-accent'
                      : 'border-border-subtle bg-surface'
                  }`}
                >
                  {is_selected ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : null}
                </span>

                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs sm:text-sm font-bold text-text-primary">
                      {resolved_tier.label}
                    </span>
                    {resolved_tier.badge_label ? (
                      <span className="px-2 py-0.5 rounded bg-badge-local-bg text-badge-local-fg text-[10px] font-bold leading-none whitespace-nowrap">
                        {resolved_tier.badge_label}
                      </span>
                    ) : null}
                  </div>

                  <p className="text-[11px] sm:text-xs text-text-secondary tabular-nums whitespace-nowrap">
                    Precio unitario:{' '}
                    <strong className="text-text-primary font-semibold">
                      {format_cop(resolved_tier.unit_price_cop)}
                    </strong>{' '}
                    / u
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0 space-y-0.5 tabular-nums">
                <p
                  className={`text-sm sm:text-base font-extrabold whitespace-nowrap ${
                    is_selected ? 'text-urgency' : 'text-text-primary'
                  }`}
                >
                  {format_cop(resolved_tier.total_price_cop)}
                </p>
                {resolved_tier.savings_cop > 0 ? (
                  <p className="text-[11px] font-bold text-trust-green whitespace-nowrap">
                    Ahorras {format_cop(resolved_tier.savings_cop)}
                  </p>
                ) : (
                  <p className="text-[11px] text-text-secondary whitespace-nowrap">
                    Precio base
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
