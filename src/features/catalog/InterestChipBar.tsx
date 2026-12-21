import { useRef } from 'react';
import { ChevronRight } from 'lucide-react';
import type {
  FeedSortKey,
  InterestChip,
  SortOption,
} from '../../contracts/types';

export interface InterestChipBarProps {
  chips: InterestChip[];
  active_slug: string;
  on_select_chip: (slug: string) => void;
  show_sort_controls?: boolean;
  sort_key?: FeedSortKey;
  sort_options?: SortOption[];
  on_change_sort?: (sort: FeedSortKey) => void;
}

export function InterestChipBar({
  chips,
  active_slug,
  on_select_chip,
  show_sort_controls = false,
  sort_key = 'recommended',
  sort_options = [],
  on_change_sort,
}: InterestChipBarProps) {
  const scroll_ref = useRef<HTMLDivElement | null>(null);

  const handle_scroll_right = () => {
    scroll_ref.current?.scrollBy({ left: 260, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      {/* Fila scrollable de pills + flecha derecha en escritorio */}
      <div className="relative flex-1 min-w-0 flex items-center gap-2">
        <div
          ref={scroll_ref}
          role="tablist"
          aria-label="Filtros por categoría e interés"
          className="flex-1 flex items-center gap-2 overflow-x-auto no-scrollbar py-1 pr-2"
        >
          {chips.map((chip) => {
            const is_active = chip.slug === active_slug;
            return (
              <button
                key={chip.id}
                type="button"
                role="tab"
                aria-selected={is_active}
                onClick={() => on_select_chip(chip.slug)}
                className={`shrink-0 max-w-[160px] min-h-[40px] px-3.5 py-1.5 rounded-full text-xs leading-tight text-center transition-colors cursor-pointer ${
                  is_active
                    ? 'border-2 border-text-primary bg-surface text-text-primary font-bold shadow-xs'
                    : 'border border-border-subtle bg-surface text-text-secondary font-medium hover:border-text-secondary hover:text-text-primary'
                }`}
              >
                <span className="line-clamp-2">{chip.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handle_scroll_right}
          aria-label="Desplazar categorías a la derecha"
          className="hidden md:inline-flex w-8 h-8 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-surface text-text-primary shadow-xs hover:bg-surface-muted transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Selector de ordenamiento opcional para canales */}
      {show_sort_controls && sort_options.length > 0 && on_change_sort ? (
        <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
          <label
            htmlFor="veloza-sort-select"
            className="text-xs font-medium text-text-secondary whitespace-nowrap"
          >
            Filtrar por categoría
          </label>
          <select
            id="veloza-sort-select"
            value={sort_key}
            onChange={(event) => on_change_sort(event.target.value as FeedSortKey)}
            className="min-h-[38px] px-3 py-1.5 rounded-full border border-border-subtle bg-surface text-xs font-semibold text-text-primary focus:outline-2 focus:outline-accent-primary cursor-pointer"
          >
            {sort_options.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      ) : null}
    </div>
  );
}
