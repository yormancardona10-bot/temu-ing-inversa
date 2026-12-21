import { Flame, Search, Tag, X } from 'lucide-react';
import type { CategoryNode, SearchTrend } from '../../contracts/types';

interface SearchSuggestPopoverProps {
  popover_id?: string;
  is_open: boolean;
  query: string;
  trends: SearchTrend[];
  categories: CategoryNode[];
  on_close: () => void;
  on_select_query: (query: string) => void;
  on_select_category: (category: CategoryNode) => void;
}

export function SearchSuggestPopover({
  popover_id = 'veloza-search-popover',
  is_open,
  query,
  trends,
  categories,
  on_close,
  on_select_query,
  on_select_category,
}: SearchSuggestPopoverProps) {
  if (!is_open) return null;

  const normalized = query.trim().toLowerCase();

  const filtered_trends = normalized
    ? trends.filter((trend) => trend.query.toLowerCase().includes(normalized))
    : trends;

  const filtered_categories = normalized
    ? categories
        .filter(
          (cat) =>
            cat.label.toLowerCase().includes(normalized) ||
            cat.children.some((sub) =>
              sub.label.toLowerCase().includes(normalized),
            ),
        )
        .slice(0, 4)
    : [];

  return (
    <>
      {/* Backdrop semántico debajo del header */}
      <div
        aria-hidden="true"
        onClick={on_close}
        className="fixed inset-x-0 bottom-0 top-[104px] md:top-[100px] bg-overlay-menu z-30"
      />

      <div
        id={popover_id}
        role="dialog"
        aria-label="Sugerencias de búsqueda"
        className="absolute left-0 right-0 md:right-auto md:w-[460px] top-full mt-2 rounded-2xl bg-surface text-text-primary border border-border-subtle shadow-xl p-4 z-50"
      >
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-border-subtle">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-accent-primary shrink-0" aria-hidden="true" />
            <span className="text-sm font-bold text-text-primary">
              {normalized ? 'Resultados sugeridos' : 'Popular ahora'}
            </span>
          </div>
          <button
            type="button"
            onClick={on_close}
            aria-label="Cerrar sugerencias"
            className="w-8 h-8 inline-flex items-center justify-center rounded-full text-text-secondary hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {normalized ? (
          <button
            type="button"
            onClick={() => {
              on_select_query(query.trim());
              on_close();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 mb-3 rounded-xl bg-peach-banner text-text-primary hover:opacity-90 transition-opacity text-sm font-semibold cursor-pointer text-left"
          >
            <Search className="w-4 h-4 text-accent-primary shrink-0" aria-hidden="true" />
            <span className="truncate">Buscar «{query.trim()}» en todo el catálogo</span>
          </button>
        ) : null}

        {filtered_trends.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {filtered_trends.map((trend) => (
              <button
                key={trend.id}
                type="button"
                onClick={() => {
                  on_select_query(trend.query);
                  on_close();
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-full bg-surface-muted hover:border-accent-primary border border-transparent text-left text-xs sm:text-sm font-medium text-text-primary transition-colors cursor-pointer min-h-[40px]"
              >
                <span aria-hidden="true" className="text-base leading-none shrink-0">
                  {trend.emoji}
                </span>
                <span className="truncate">{trend.query}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-text-secondary py-2">
            No encontramos tendencias exactas para «{query.trim()}». Presiona Enter para buscar igual.
          </p>
        )}

        {filtered_categories.length > 0 ? (
          <div className="mt-4 pt-3 border-t border-border-subtle">
            <p className="text-xs font-semibold text-text-secondary mb-2">
              Categorías relacionadas
            </p>
            <div className="flex flex-wrap gap-2">
              {filtered_categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    on_select_category(cat);
                    on_close();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border-subtle bg-surface hover:bg-surface-muted text-xs font-medium text-text-primary transition-colors cursor-pointer"
                >
                  <Tag className="w-3.5 h-3.5 text-text-secondary" aria-hidden="true" />
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}
