import { useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import type { ShippingOrigin } from '../../contracts/types';
import { ProductIllustrationSvg } from '../../mocks/product_svgs';

export interface ProductGalleryProps {
  title: string;
  gallery_svg_ids: string[];
  shipping_origin: ShippingOrigin;
  promo_tag: string | null;
  is_ad?: boolean;
  pack_badge?: string | null;
  active_index?: number;
  on_select_index?: (index: number) => void;
}

const FRAME_LABELS = [
  'Vista principal',
  'Detalle cercano',
  'Ángulo lateral',
  'Uso y kit',
];

function get_stage_scale_class(index: number, is_zoomed: boolean): string {
  if (is_zoomed) {
    return 'scale-125';
  }
  if (index === 1) {
    return 'scale-110 group-hover:scale-125';
  }
  if (index === 2) {
    return '-rotate-6 group-hover:rotate-0 group-hover:scale-110';
  }
  if (index === 3) {
    return 'scale-95 rotate-3 group-hover:rotate-0 group-hover:scale-110';
  }
  return 'scale-100 group-hover:scale-110';
}

export function ProductGallery({
  title,
  gallery_svg_ids,
  shipping_origin,
  promo_tag,
  is_ad = false,
  pack_badge = null,
  active_index: controlled_index,
  on_select_index,
}: ProductGalleryProps) {
  const [internal_index, set_internal_index] = useState(0);
  const [is_zoomed, set_is_zoomed] = useState(false);

  const safe_slides =
    gallery_svg_ids.length > 0 ? gallery_svg_ids : ['smartwatch'];
  const active_index = Math.min(
    safe_slides.length - 1,
    Math.max(0, controlled_index ?? internal_index),
  );
  const active_svg_id = safe_slides[active_index];

  const handle_select = (next_index: number) => {
    set_internal_index(next_index);
    set_is_zoomed(false);
    on_select_index?.(next_index);
  };

  return (
    <section
      aria-label={`Galería de imágenes de ${title}`}
      className="flex flex-col-reverse md:flex-row gap-3 items-stretch"
    >
      {/* Miniaturas: fila horizontal scroll-snap en móvil / columna vertical en escritorio */}
      <div
        role="tablist"
        aria-label="Vistas del producto"
        className="flex md:flex-col gap-2 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-1 md:pb-0 md:w-[76px] shrink-0"
      >
        {safe_slides.map((svg_id, idx) => {
          const is_selected = idx === active_index;
          const label = FRAME_LABELS[idx] ?? `Vista ${idx + 1}`;
          return (
            <button
              key={`${svg_id}-${idx}`}
              type="button"
              role="tab"
              aria-selected={is_selected}
              aria-label={`${label} de ${title}`}
              onClick={() => handle_select(idx)}
              className={`snap-start w-16 h-16 md:w-[74px] md:h-[74px] shrink-0 rounded-xl border bg-surface-muted/60 flex flex-col items-center justify-center p-1.5 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-accent-primary ${
                is_selected
                  ? 'border-accent-primary ring-2 ring-accent-primary/25 bg-surface'
                  : 'border-border-subtle hover:border-text-secondary/50 opacity-85 hover:opacity-100'
              }`}
            >
              <ProductIllustrationSvg
                svg_id={svg_id}
                class_name={`w-10 h-10 transition-transform ${
                  idx === 2 ? '-rotate-6' : idx === 3 ? 'rotate-3' : ''
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Escenario principal 1:1 */}
      <div className="group relative flex-1 aspect-square rounded-2xl border border-border-subtle bg-surface-muted/50 overflow-hidden flex items-center justify-center">
        <button
          type="button"
          onClick={() => set_is_zoomed((prev) => !prev)}
          aria-pressed={is_zoomed}
          aria-label={
            is_zoomed
              ? 'Restablecer acercamiento de imagen'
              : 'Ampliar vista del producto'
          }
          className={`w-full h-full flex items-center justify-center focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-accent-primary ${
            is_zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'
          }`}
        >
          <ProductIllustrationSvg
            svg_id={active_svg_id}
            class_name={`w-48 h-48 sm:w-64 sm:h-64 transition-transform duration-300 ease-out ${get_stage_scale_class(
              active_index,
              is_zoomed,
            )}`}
          />
        </button>

        {/* Badges superiores */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pointer-events-none">
          {shipping_origin === 'local' ? (
            <span className="px-2.5 py-1 rounded-md bg-badge-local-bg text-badge-local-fg text-xs font-bold leading-none shadow-xs">
              Local
            </span>
          ) : null}

          {promo_tag ? (
            <span className="px-2.5 py-1 rounded-md bg-flash-red text-on-dark text-xs font-bold leading-none shadow-xs">
              {promo_tag}
            </span>
          ) : null}
        </div>

        {is_ad ? (
          <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-surface/90 border border-border-subtle text-[11px] font-medium text-text-secondary leading-none pointer-events-none">
            Anuncio
          </span>
        ) : null}

        {/* Barra inferior discreta: indicador de vista + botón de zoom */}
        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
          <div className="flex items-center gap-1.5">
            {pack_badge ? (
              <span className="px-2.5 py-1 rounded-md bg-surface/95 border border-border-subtle text-xs font-bold text-text-primary tabular-nums">
                {pack_badge}
              </span>
            ) : null}
            <span className="px-2.5 py-1 rounded-md bg-surface/90 border border-border-subtle text-[11px] font-medium text-text-secondary">
              {FRAME_LABELS[active_index] ?? `Vista ${active_index + 1}`}
            </span>
          </div>

          <button
            type="button"
            onClick={() => set_is_zoomed((prev) => !prev)}
            aria-label={is_zoomed ? 'Alejar vista' : 'Acercar vista'}
            className="pointer-events-auto min-w-[38px] min-h-[38px] px-2.5 rounded-full bg-surface/95 border border-border-subtle text-text-primary shadow-sm hover:bg-surface inline-flex items-center justify-center gap-1 text-xs font-semibold cursor-pointer"
          >
            {is_zoomed ? (
              <ZoomOut className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ZoomIn className="w-4 h-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {is_zoomed ? '1×' : 'Zoom'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
