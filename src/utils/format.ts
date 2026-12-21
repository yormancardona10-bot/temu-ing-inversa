export function format_cop(amount: number): string {
  const safe_int = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  const abs_grouped = Math.abs(safe_int)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return safe_int < 0 ? `-$${abs_grouped}` : `$${abs_grouped}`;
}

export function format_compact_count(count: number): string {
  const safe_int = Math.max(0, Math.trunc(count));
  if (safe_int < 1000) {
    return `${safe_int}`;
  }
  const thousands = safe_int / 1000;
  const rounded_tenth = Math.floor(thousands * 10) / 10;
  if (rounded_tenth % 1 === 0) {
    return `${Math.trunc(rounded_tenth)}K+`;
  }
  return `${rounded_tenth.toFixed(1).replace('.', ',')}K+`;
}

export function format_rating_label(
  rating_x10: number | null,
  reviews_count: number,
): string {
  if (rating_x10 === null) return '';
  const score = (rating_x10 / 10).toFixed(1).replace('.', ',');
  return `${score} (${format_compact_count(reviews_count)})`;
}
