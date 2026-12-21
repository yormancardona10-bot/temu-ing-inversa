import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronRight, X } from 'lucide-react';
import type { CategoryNode, CategorySubItem } from '../../contracts/types';
import { CategoryThumbSvg } from './VelozaIcons';

interface CategoryMegaMenuProps {
  is_open: boolean;
  categories: CategoryNode[];
  active_category_slug?: string;
  on_close: () => void;
  on_select_category: (category: CategoryNode) => void;
  on_select_subcategory: (
    category: CategoryNode,
    sub_item: CategorySubItem,
  ) => void;
}

export function CategoryMegaMenu({
  is_open,
  categories,
  active_category_slug,
  on_close,
  on_select_category,
  on_select_subcategory,
}: CategoryMegaMenuProps) {
  const [hovered_slug, set_hovered_slug] = useState<string>(
    active_category_slug ?? categories[0]?.slug ?? 'destacado',
  );
  const [mobile_view, set_mobile_view] = useState<'parents' | 'children'>('parents');

  useEffect(() => {
    if (is_open) {
      set_hovered_slug(active_category_slug ?? categories[0]?.slug ?? 'destacado');
      set_mobile_view('parents');
    }
  }, [is_open, active_category_slug, categories]);

  useEffect(() => {
    if (!is_open) return;
    const handle_key_down = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        on_close();
      }
    };
    window.addEventListener('keydown', handle_key_down);
    return () => window.removeEventListener('keydown', handle_key_down);
  }, [is_open, on_close]);

  if (!is_open) return null;

  const active_category =
    categories.find((cat) => cat.slug === hovered_slug) ?? categories[0];

  return (
    <>
      {/* Backdrop semántico */}
      <div
        aria-hidden="true"
        onClick={on_close}
        className="fixed inset-0 bg-overlay-menu z-40"
      />

      {/* Desktop MegaMenú alineado al contenedor principal */}
      <div
        id="veloza-mega-menu-desktop"
        role="dialog"
        aria-label="Explorador de categorías"
        className="hidden md:block absolute left-0 right-0 top-full z-50 px-6 pointer-events-none"
      >
        <div className="max-w-[1280px] mx-auto bg-surface text-text-primary border border-border-subtle rounded-b-2xl shadow-2xl overflow-hidden flex pointer-events-auto">
          {/* Columna izquierda: 21 categorías padre */}
          <aside
            aria-label="Categorías principales"
            className="w-[240px] shrink-0 border-r border-border-subtle bg-surface-muted/50 max-h-[500px] overflow-y-auto py-2"
          >
            <ul className="flex flex-col">
              {categories.map((category) => {
                const is_active = active_category?.id === category.id;
                return (
                  <li key={category.id}>
                    <button
                      type="button"
                      onMouseEnter={() => set_hovered_slug(category.slug)}
                      onFocus={() => set_hovered_slug(category.slug)}
                      onClick={() => {
                        on_select_category(category);
                        on_close();
                      }}
                      className={`w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left text-[13px] transition-colors cursor-pointer ${
                        is_active
                          ? 'bg-surface text-accent-primary font-bold'
                          : 'text-text-primary hover:bg-surface font-medium'
                      }`}
                    >
                      <span className="truncate">{category.label}</span>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 ${
                          is_active ? 'text-accent-primary' : 'text-text-secondary'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Columna derecha: Grid 5x4 de subcategorías circulares */}
          <div className="flex-1 min-w-0 p-6 max-h-[500px] overflow-y-auto bg-surface">
            {active_category ? (
              <>
                <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-border-subtle">
                  <div className="flex items-center gap-3 min-w-0">
                    <h2 className="font-display text-base font-bold text-text-primary truncate">
                      {active_category.label}
                    </h2>
                    <span className="text-xs text-text-secondary tabular-nums">
                      {active_category.children.length} subcategorías
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        on_select_category(active_category);
                        on_close();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-accent-primary hover:underline cursor-pointer"
                    >
                      <span>Ver todo</span>
                      <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={on_close}
                      aria-label="Cerrar menú de categorías"
                      className="w-8 h-8 inline-flex items-center justify-center rounded-full text-text-secondary hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-x-4 gap-y-5">
                  {active_category.children.slice(0, 20).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        on_select_subcategory(active_category, sub);
                        on_close();
                      }}
                      className="group relative flex flex-col items-center text-center gap-2 p-2 rounded-xl hover:bg-surface-muted/60 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-accent-primary"
                    >
                      <div className="relative w-16 h-16 rounded-full bg-surface-muted border border-border-subtle flex items-center justify-center overflow-visible">
                        <CategoryThumbSvg thumb_svg_id={sub.thumb_svg_id} />
                        {sub.is_hot ? (
                          <span className="absolute -top-1 -right-2 px-1.5 py-0.5 rounded-full bg-accent-primary text-on-accent text-[10px] font-bold leading-none tracking-wide shadow-sm">
                            HOT
                          </span>
                        ) : null}
                      </div>
                      <span className="text-xs font-medium text-text-primary leading-tight line-clamp-2">
                        {sub.label}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* Móvil (390px): Drawer deslizable */}
      <div
        id="veloza-mega-menu-mobile"
        role="dialog"
        aria-modal="true"
        aria-label="Categorías en móvil"
        className="md:hidden fixed inset-y-0 left-0 w-[88vw] max-w-[360px] bg-surface text-text-primary z-50 shadow-2xl flex flex-col border-r border-border-subtle"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle bg-surface-muted/60">
          {mobile_view === 'children' && active_category ? (
            <button
              type="button"
              onClick={() => set_mobile_view('parents')}
              className="inline-flex items-center gap-2 min-h-[44px] pr-3 text-sm font-bold text-text-primary cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[200px]">{active_category.label}</span>
            </button>
          ) : (
            <span className="font-display text-base font-bold text-text-primary">
              Todas las categorías
            </span>
          )}
          <button
            type="button"
            onClick={on_close}
            aria-label="Cerrar cajón de categorías"
            className="w-11 h-11 inline-flex items-center justify-center rounded-full text-text-secondary hover:bg-surface-muted cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {mobile_view === 'parents' ? (
            <ul className="flex flex-col divide-y divide-border-subtle">
              {categories.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() => {
                      set_hovered_slug(category.slug);
                      set_mobile_view('children');
                    }}
                    className="w-full min-h-[44px] flex items-center justify-between gap-3 px-2 py-2.5 text-left text-sm font-medium text-text-primary hover:bg-surface-muted rounded-lg cursor-pointer"
                  >
                    <span className="truncate">{category.label}</span>
                    <ChevronRight className="w-4 h-4 text-text-secondary shrink-0" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          ) : active_category ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  on_select_category(active_category);
                  on_close();
                }}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-accent-primary text-on-accent text-sm font-semibold flex items-center justify-between cursor-pointer"
              >
                <span>Explorar {active_category.label}</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="grid grid-cols-3 gap-3 pt-1">
                {active_category.children.slice(0, 20).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => {
                      on_select_subcategory(active_category, sub);
                      on_close();
                    }}
                    className="group relative flex flex-col items-center text-center gap-1.5 p-2 rounded-xl hover:bg-surface-muted cursor-pointer min-h-[44px]"
                  >
                    <div className="relative w-14 h-14 rounded-full bg-surface-muted border border-border-subtle flex items-center justify-center">
                      <CategoryThumbSvg thumb_svg_id={sub.thumb_svg_id} />
                      {sub.is_hot ? (
                        <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-accent-primary text-on-accent text-[9px] font-bold leading-none">
                          HOT
                        </span>
                      ) : null}
                    </div>
                    <span className="text-[11px] font-medium text-text-primary leading-tight line-clamp-2">
                      {sub.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
