import { ChevronRight, LockKeyhole, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { TrustAlert } from '../../contracts/types';

interface TrustAlertStripProps {
  trust_alert: TrustAlert;
  on_open_pillars: () => void;
  on_open_alert_details: () => void;
}

export function TrustAlertStrip({
  trust_alert,
  on_open_pillars,
  on_open_alert_details,
}: TrustAlertStripProps) {
  return (
    <section
      aria-label="Garantías y alerta de seguridad de Veloza Lab"
      className="rounded-xl border border-border-subtle overflow-hidden bg-surface shadow-xs"
    >
      {/* Fila superior verde de confianza */}
      <button
        type="button"
        onClick={on_open_pillars}
        className="w-full bg-trust-green text-on-dark px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-left hover:opacity-95 transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-promo-lime"
      >
        <div className="flex items-center gap-2 shrink-0">
          <ShieldCheck className="w-4 h-4 text-promo-lime shrink-0" aria-hidden="true" />
          <span className="text-sm font-bold tracking-tight">
            {trust_alert.headline}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-on-dark/95">
          {trust_alert.pillars.map((pillar, idx) => (
            <span key={pillar} className="inline-flex items-center gap-2.5">
              {idx > 0 ? (
                <span aria-hidden="true" className="opacity-45">
                  |
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <LockKeyhole className="w-3 h-3 text-promo-lime" aria-hidden="true" />
                {pillar}
              </span>
            </span>
          ))}
          <ChevronRight className="w-4 h-4 shrink-0 text-promo-lime" aria-hidden="true" />
        </div>
      </button>

      {/* Fila inferior blanca anti-phishing genérica */}
      <div className="bg-surface px-4 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <ShieldAlert
            className="w-4 h-4 text-urgency shrink-0 mt-0.5 sm:mt-0"
            aria-hidden="true"
          />
          <p className="text-xs sm:text-[13px] text-text-primary leading-snug">
            {trust_alert.phishing_warning}
          </p>
        </div>

        <button
          type="button"
          onClick={on_open_alert_details}
          className="self-start sm:self-center shrink-0 inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-full border border-border-subtle bg-surface-muted hover:bg-peach-banner text-xs font-semibold text-text-primary transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>{trust_alert.cta_label}</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
