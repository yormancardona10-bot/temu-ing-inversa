import { useMemo, useState } from 'react';
import { Camera, Star, ThumbsUp } from 'lucide-react';
import type { ProductReview } from '../../contracts/types';
import { format_compact_count } from '../../utils/format';

export type ReviewFilterKey = 'all' | 'with_media' | 'five_stars' | 'critical';

export interface ReviewsSectionProps {
  rating_x10: number | null;
  reviews_count: number;
  rating_breakdown: Record<1 | 2 | 3 | 4 | 5, number>;
  reviews: ProductReview[];
  on_toggle_helpful?: (review_id: string, next_helpful: boolean) => void;
}

const FILTER_OPTIONS: Array<{ key: ReviewFilterKey; label: string }> = [
  { key: 'all', label: 'Todas' },
  { key: 'with_media', label: 'Con foto' },
  { key: 'five_stars', label: '5 estrellas' },
  { key: 'critical', label: 'Críticas' },
];

function get_bar_width_class(count: number, total: number): string {
  if (total <= 0 || count <= 0) return 'w-0';
  const pct = (count / total) * 100;
  if (pct >= 88) return 'w-11/12';
  if (pct >= 72) return 'w-4/5';
  if (pct >= 60) return 'w-2/3';
  if (pct >= 45) return 'w-1/2';
  if (pct >= 30) return 'w-1/3';
  if (pct >= 18) return 'w-1/4';
  if (pct >= 10) return 'w-1/6';
  return 'w-1/12';
}

export function ReviewsSection({
  rating_x10,
  reviews_count,
  rating_breakdown,
  reviews,
  on_toggle_helpful,
}: ReviewsSectionProps) {
  const [active_filter, set_active_filter] = useState<ReviewFilterKey>('all');
  const [helpful_votes, set_helpful_votes] = useState<Record<string, boolean>>(
    {},
  );

  const total_breakdown =
    rating_breakdown[5] +
    rating_breakdown[4] +
    rating_breakdown[3] +
    rating_breakdown[2] +
    rating_breakdown[1];

  const filtered_reviews = useMemo(() => {
    switch (active_filter) {
      case 'with_media':
        return reviews.filter((rev) => rev.has_media);
      case 'five_stars':
        return reviews.filter((rev) => rev.rating_x10 >= 48);
      case 'critical':
        return reviews.filter((rev) => rev.rating_x10 <= 35);
      case 'all':
      default:
        return reviews;
    }
  }, [active_filter, reviews]);

  const handle_helpful_click = (review_id: string) => {
    const next_state = !helpful_votes[review_id];
    set_helpful_votes((prev) => ({ ...prev, [review_id]: next_state }));
    on_toggle_helpful?.(review_id, next_state);
  };

  const avg_label = ((rating_x10 ?? 48) / 10).toFixed(1).replace('.', ',');
  const rounded_stars = Math.round((rating_x10 ?? 48) / 10);

  return (
    <section
      aria-label="Reseñas y calificaciones verificadas"
      className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-subtle">
        <div className="space-y-1">
          <h2 className="font-display text-base sm:text-lg font-extrabold text-text-primary">
            Reseñas de compradores
          </h2>
          <p className="text-xs text-text-secondary">
            Opiniones de pedidos verificados con entrega confirmada en Veloza Lab.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-display text-3xl font-extrabold text-text-primary tabular-nums">
            {avg_label}
          </span>
          <div className="space-y-0.5">
            <div className="flex items-center gap-0.5 text-accent-primary" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={`w-4 h-4 ${
                    idx < rounded_stars ? 'fill-current' : 'text-border-subtle'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-text-secondary tabular-nums">
              {format_compact_count(reviews_count)} calificaciones
            </p>
          </div>
        </div>
      </div>

      {/* Distribución 5★ -> 1★ */}
      <div className="space-y-1.5">
        {([5, 4, 3, 2, 1] as const).map((star) => {
          const count = rating_breakdown[star] ?? 0;
          const pct =
            total_breakdown > 0 ? Math.round((count / total_breakdown) * 100) : 0;

          return (
            <div
              key={star}
              className="flex items-center gap-3 text-xs tabular-nums"
            >
              <span className="w-8 font-semibold text-text-primary shrink-0">
                {star}★
              </span>
              <div
                aria-hidden="true"
                className="flex-1 h-2 rounded-full bg-surface-muted overflow-hidden"
              >
                <div
                  className={`h-full rounded-full bg-accent-primary ${get_bar_width_class(
                    count,
                    total_breakdown,
                  )}`}
                />
              </div>
              <span className="w-10 text-right text-text-secondary shrink-0">
                {pct}%
              </span>
            </div>
          );
        })}
      </div>

      {/* Chips de filtro */}
      <div
        role="group"
        aria-label="Filtrar reseñas"
        className="flex flex-wrap gap-2"
      >
        {FILTER_OPTIONS.map((filter) => {
          const is_active = active_filter === filter.key;
          return (
            <button
              key={filter.key}
              type="button"
              onClick={() => set_active_filter(filter.key)}
              aria-pressed={is_active}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                is_active
                  ? 'border-text-primary bg-text-primary text-surface'
                  : 'border-border-subtle bg-surface text-text-primary hover:bg-surface-muted'
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {/* Lista de reseñas */}
      {filtered_reviews.length === 0 ? (
        <div className="rounded-xl border border-border-subtle bg-surface-muted/40 p-5 text-center space-y-1.5">
          <p className="text-sm font-semibold text-text-primary">
            No hay reseñas en este filtro todavía
          </p>
          <button
            type="button"
            onClick={() => set_active_filter('all')}
            className="text-xs font-bold text-accent-primary hover:underline cursor-pointer"
          >
            Ver todas las reseñas
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-border-subtle">
          {filtered_reviews.map((review) => {
            const stars_filled = Math.round(review.rating_x10 / 10);
            const voted = Boolean(helpful_votes[review.id]);
            const display_helpful = review.helpful_count + (voted ? 1 : 0);

            return (
              <li key={review.id} className="py-4 first:pt-1 last:pb-1 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-surface-muted border border-border-subtle inline-flex items-center justify-center text-xs font-bold text-text-primary">
                      {review.author_alias.slice(0, 1)}
                    </span>
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-text-primary leading-none">
                        {review.author_alias}
                      </p>
                      <p className="text-[11px] text-text-secondary mt-0.5">
                        {review.variant_summary} · {review.created_label}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {review.has_media ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-muted border border-border-subtle text-[10px] font-semibold text-text-secondary">
                        <Camera className="w-3 h-3" aria-hidden="true" />
                        Con foto
                      </span>
                    ) : null}

                    <div
                      className="flex items-center gap-0.5 text-accent-primary"
                      aria-label={`${stars_filled} de 5 estrellas`}
                    >
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx < stars_filled
                              ? 'fill-current'
                              : 'text-border-subtle'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-text-primary leading-relaxed">
                  {review.body}
                </p>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handle_helpful_click(review.id)}
                    aria-pressed={voted}
                    className={`min-h-[34px] px-3 py-1 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer tabular-nums ${
                      voted
                        ? 'border-trust-green bg-badge-local-bg text-badge-local-fg'
                        : 'border-border-subtle bg-surface text-text-secondary hover:text-text-primary hover:bg-surface-muted'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Útil ({display_helpful})</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
