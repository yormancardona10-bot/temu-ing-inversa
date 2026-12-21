import { useEffect, useState } from 'react';
import { Info, ShieldCheck, X } from 'lucide-react';
import type { StepUpChallenge } from '../../contracts/types';

export interface StepUpVerifyModalProps {
  is_open: boolean;
  challenge: StepUpChallenge;
  on_close: () => void;
  on_verify: (challenge_id: string, selected_option_id: string) => void;
}

export function StepUpVerifyModal({
  is_open,
  challenge,
  on_close,
  on_verify,
}: StepUpVerifyModalProps) {
  const [selected_id, set_selected_id] = useState<string>('');

  useEffect(() => {
    if (is_open) {
      set_selected_id('');
    }
  }, [is_open, challenge.challenge_id]);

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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="veloza-stepup-title"
      onClick={on_close}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-overlay-modal"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-[495px] rounded-2xl bg-surface text-text-primary border border-border-subtle shadow-2xl p-6 space-y-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-trust-green shrink-0" aria-hidden="true" />
            <h2
              id="veloza-stepup-title"
              className="font-display text-lg font-bold text-text-primary leading-snug"
            >
              Responde las preguntas de seguridad
            </h2>
          </div>

          <button
            type="button"
            onClick={on_close}
            aria-label="Cerrar verificación de seguridad"
            className="w-9 h-9 shrink-0 inline-flex items-center justify-center rounded-full text-text-secondary hover:bg-surface-muted cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-sm font-medium text-text-primary leading-relaxed">
          {challenge.question}
        </p>

        <div
          role="radiogroup"
          aria-label={challenge.question}
          className="space-y-2.5"
        >
          {challenge.options.map((option) => {
            const is_selected = selected_id === option.id;
            return (
              <label
                key={option.id}
                className={`min-h-[44px] px-4 py-3 rounded-xl flex items-center gap-3 cursor-pointer transition-colors ${
                  is_selected
                    ? 'border-2 border-text-primary bg-surface-page font-semibold'
                    : 'border border-border-subtle bg-surface hover:bg-surface-muted/50'
                }`}
              >
                <input
                  type="radio"
                  name={`stepup-${challenge.challenge_id}`}
                  value={option.id}
                  checked={is_selected}
                  onChange={() => set_selected_id(option.id)}
                  className="w-4 h-4 accent-accent-primary shrink-0 cursor-pointer"
                />
                <span className="text-xs sm:text-sm text-text-primary leading-snug">
                  {option.masked_label}
                </span>
              </label>
            );
          })}
        </div>

        <div className="rounded-xl bg-surface-muted/70 border border-border-subtle px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-text-secondary">
          <Info className="w-4 h-4 text-text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-snug">
            Esta verificación protege la integridad de tu cuenta y tus fondos en custodia Escrow antes de autorizar cambios sensibles.
          </p>
        </div>

        <button
          type="button"
          disabled={!selected_id}
          onClick={() => on_verify(challenge.challenge_id, selected_id)}
          className="w-full min-h-[46px] px-6 py-2.5 rounded-full bg-accent-primary hover:bg-accent-primary-hover disabled:opacity-45 disabled:cursor-not-allowed text-on-accent text-sm font-bold transition-colors cursor-pointer"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
}
