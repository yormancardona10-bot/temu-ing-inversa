import type { ProductVariantOption } from '../../contracts/types';

export interface VariantPickerProps {
  variants: ProductVariantOption[];
  selected_by_group: Record<string, string>;
  on_select_variant: (group_label: string, variant: ProductVariantOption) => void;
}

const SWATCH_CLASS_MAP: Record<string, string> = {
  obsidian: 'bg-swatch-obsidian',
  sand: 'bg-swatch-sand',
  forest: 'bg-swatch-forest',
  terracotta: 'bg-swatch-terracotta',
  slate: 'bg-swatch-slate',
  pearl: 'bg-swatch-pearl',
};

export function VariantPicker({
  variants,
  selected_by_group,
  on_select_variant,
}: VariantPickerProps) {
  if (variants.length === 0) return null;

  const grouped_variants = variants.reduce<
    Array<{ group_label: string; options: ProductVariantOption[] }>
  >((acc, option) => {
    const existing = acc.find(
      (entry) => entry.group_label === option.group_label,
    );
    if (existing) {
      existing.options.push(option);
    } else {
      acc.push({ group_label: option.group_label, options: [option] });
    }
    return acc;
  }, []);

  return (
    <section aria-label="Selector de variantes" className="space-y-3.5">
      {grouped_variants.map(({ group_label, options }) => {
        const selected_id = selected_by_group[group_label];
        const selected_option =
          options.find((opt) => opt.id === selected_id) ?? null;

        return (
          <div key={group_label} className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-semibold text-text-secondary">
                {group_label}:{' '}
                <strong className="text-text-primary font-bold">
                  {selected_option ? selected_option.value_label : 'Seleccionar'}
                </strong>
              </span>

              {selected_option &&
              selected_option.in_stock &&
              selected_option.stock_remaining <= 10 ? (
                <span className="text-[11px] font-semibold text-urgency tabular-nums">
                  Solo {selected_option.stock_remaining} disponibles
                </span>
              ) : null}
            </div>

            <div
              role="radiogroup"
              aria-label={`Opciones de ${group_label}`}
              className="flex flex-wrap gap-2"
            >
              {options.map((option) => {
                const is_selected = option.id === selected_id;
                const is_disabled = !option.in_stock || option.stock_remaining <= 0;
                const swatch_class = option.swatch_token
                  ? SWATCH_CLASS_MAP[option.swatch_token]
                  : undefined;

                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={is_selected}
                    aria-disabled={is_disabled}
                    disabled={is_disabled}
                    onClick={() => on_select_variant(group_label, option)}
                    className={`relative min-h-[40px] px-3 py-1.5 rounded-xl border text-xs sm:text-[13px] font-semibold inline-flex items-center gap-2 transition-all overflow-hidden focus-visible:outline-2 focus-visible:outline-accent-primary ${
                      is_disabled
                        ? 'border-border-subtle bg-surface-muted/70 text-price-muted opacity-65 cursor-not-allowed'
                        : is_selected
                          ? 'border-accent-primary bg-peach-banner text-text-primary ring-2 ring-accent-primary/25 cursor-pointer'
                          : 'border-border-subtle bg-surface text-text-primary hover:border-text-secondary cursor-pointer'
                    }`}
                  >
                    {swatch_class ? (
                      <span
                        aria-hidden="true"
                        className={`w-4 h-4 rounded-full border border-border-subtle shrink-0 ${swatch_class}`}
                      />
                    ) : null}

                    <span className={is_disabled ? 'line-through' : undefined}>
                      {option.value_label}
                    </span>

                    {is_disabled ? (
                      <>
                        <span className="text-[10px] font-medium text-text-secondary">
                          Agotado
                        </span>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-border-subtle -rotate-12"
                        />
                      </>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </section>
  );
}
