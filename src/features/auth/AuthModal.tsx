import { useEffect, useRef, useState } from 'react';
import {
  Lock,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import type { AuthBenefit, AuthProviderKey } from '../../contracts/types';

export interface AuthModalProps {
  is_open: boolean;
  is_blocked_by_step_up?: boolean;
  benefits: AuthBenefit[];
  on_close: () => void;
  on_submit_identifier: (identifier: string) => void;
  on_oauth_click: (provider: AuthProviderKey) => void;
  on_help_click?: () => void;
  on_legal_click?: (doc: 'terms' | 'privacy') => void;
}

function BenefitIcon({ kind }: { kind: string }) {
  const cls = 'w-4 h-4 text-trust-green shrink-0';
  switch (kind) {
    case 'return':
      return <RotateCcw className={cls} aria-hidden="true" />;
    case 'tag':
      return <Tag className={cls} aria-hidden="true" />;
    case 'chat':
      return <MessageSquare className={cls} aria-hidden="true" />;
    case 'shield':
    default:
      return <ShieldCheck className={cls} aria-hidden="true" />;
  }
}

function ProviderGlyph({ provider }: { provider: AuthProviderKey }) {
  if (provider === 'google') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.2" />
        <path
          d="M12 12H20.5C20.5 16.5 16.8 20.5 12 20.5"
          stroke="var(--color-accent-primary)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (provider === 'facebook') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
        <path
          d="M13.5 18V12.5H15.5L15.8 10.2H13.5V8.8C13.5 8.1 13.8 7.6 14.7 7.6H16V5.6C15.5 5.5 14.8 5.5 14.1 5.5C12.3 5.5 11.2 6.6 11.2 8.5V10.2H9.3V12.5H11.2V18H13.5Z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M16.2 12.6C16.2 10.2 18.1 9 18.2 8.9C17.1 7.3 15.4 7.1 14.8 7C13.4 6.9 12 7.8 11.3 7.8C10.5 7.8 9.4 7 8.2 7C6.6 7 5.2 7.9 4.4 9.4C2.7 12.3 4 16.6 5.6 19C6.4 20.1 7.3 21.4 8.6 21.3C9.8 21.3 10.3 20.5 11.7 20.5C13.1 20.5 13.5 21.3 14.8 21.3C16.1 21.3 16.9 20.1 17.7 19C18.6 17.7 19 16.4 19 16.3C18.9 16.3 16.2 15.2 16.2 12.6Z"
        fill="currentColor"
      />
      <path
        d="M13.9 5.5C14.5 4.7 15 3.7 14.8 2.6C13.9 2.6 12.8 3.2 12.2 4C11.6 4.7 11.1 5.7 11.3 6.8C12.3 6.9 13.3 6.3 13.9 5.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function validate_identifier(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return 'Ingresa tu correo electrónico o número de teléfono.';
  }
  const looks_like_email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
  const digits_only = trimmed.replace(/\D/g, '');
  const looks_like_phone = digits_only.length >= 7 && /^[+\d\s()-]+$/.test(trimmed);

  if (!looks_like_email && !looks_like_phone) {
    return 'Ingresa un correo válido o un teléfono de al menos 7 dígitos.';
  }
  return null;
}

export function AuthModal({
  is_open,
  is_blocked_by_step_up = false,
  benefits,
  on_close,
  on_submit_identifier,
  on_oauth_click,
  on_help_click,
  on_legal_click,
}: AuthModalProps) {
  const [identifier, set_identifier] = useState('');
  const [error_msg, set_error_msg] = useState<string | null>(null);
  const dialog_root_ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = dialog_root_ref.current as (HTMLDivElement & { inert: boolean }) | null;
    if (!el) return;
    el.inert = is_blocked_by_step_up;
  }, [is_blocked_by_step_up, is_open]);

  useEffect(() => {
    if (!is_open) return;
    const handle_key_down = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !is_blocked_by_step_up) {
        event.preventDefault();
        on_close();
      }
    };
    window.addEventListener('keydown', handle_key_down);
    return () => window.removeEventListener('keydown', handle_key_down);
  }, [is_open, is_blocked_by_step_up, on_close]);

  if (!is_open) return null;

  const handle_submit = (event: React.FormEvent) => {
    event.preventDefault();
    const validation_error = validate_identifier(identifier);
    if (validation_error) {
      set_error_msg(validation_error);
      return;
    }
    set_error_msg(null);
    on_submit_identifier(identifier.trim());
  };

  return (
    <div
      ref={dialog_root_ref}
      role="dialog"
      aria-modal="true"
      aria-hidden={is_blocked_by_step_up}
      aria-labelledby="veloza-auth-modal-title"
      onClick={() => {
        if (!is_blocked_by_step_up) on_close();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-overlay-modal"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-[920px] max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-surface text-text-primary border border-border-subtle shadow-2xl p-5 sm:p-8 space-y-6"
      >
        {/* Encabezado */}
        <div className="relative text-center space-y-1.5">
          <h2
            id="veloza-auth-modal-title"
            className="font-display text-xl sm:text-2xl font-extrabold text-text-primary"
          >
            Iniciar sesión/Registrarse
          </h2>
          <p className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold text-trust-green">
            <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Todos los datos están protegidos</span>
          </p>

          <button
            type="button"
            onClick={on_close}
            aria-label="Cerrar ventana de acceso"
            className="absolute right-0 top-0 w-10 h-10 inline-flex items-center justify-center rounded-full text-text-secondary hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Franja horizontal de 4 beneficios (2x2 en móvil) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {benefits.slice(0, 4).map((benefit) => (
            <div
              key={benefit.id}
              className="rounded-xl border border-border-subtle bg-surface-page p-3 space-y-1"
            >
              <div className="flex items-center gap-1.5">
                <BenefitIcon kind={benefit.icon_kind} />
                <p className="text-xs font-bold text-text-primary leading-tight">
                  {benefit.title}
                </p>
              </div>
              <p className="text-[11px] text-text-secondary leading-snug">
                {benefit.subtitle}
              </p>
            </div>
          ))}
        </div>

        {/* 2 columnas separadas por divisor vertical "O" */}
        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-6 items-center pt-1">
          {/* Columna izquierda: Email / teléfono */}
          <form onSubmit={handle_submit} noValidate className="space-y-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="veloza-auth-identifier"
                className="block text-xs sm:text-sm font-semibold text-text-primary"
              >
                Email o número de teléfono
              </label>
              <input
                id="veloza-auth-identifier"
                type="text"
                value={identifier}
                onChange={(event) => {
                  set_identifier(event.target.value);
                  if (error_msg) set_error_msg(null);
                }}
                placeholder="correo@ejemplo.com o +57 300 000 0000"
                aria-invalid={Boolean(error_msg)}
                className={`w-full min-h-[46px] px-4 rounded-xl bg-surface text-sm text-text-primary placeholder:text-text-secondary border focus:outline-2 focus:outline-accent-primary ${
                  error_msg ? 'border-flash-red' : 'border-border-subtle'
                }`}
              />
              {error_msg ? (
                <p role="alert" className="text-xs font-medium text-flash-red">
                  {error_msg}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] px-6 py-2.5 rounded-full bg-accent-primary hover:bg-accent-primary-hover text-on-accent text-sm font-bold transition-colors cursor-pointer"
            >
              Continuar
            </button>
          </form>

          {/* Divisor O */}
          <div className="flex md:flex-col items-center justify-center gap-2 text-xs font-semibold text-text-secondary">
            <span className="h-px w-full md:w-px md:h-16 bg-border-subtle" aria-hidden="true" />
            <span className="px-1">O</span>
            <span className="h-px w-full md:w-px md:h-16 bg-border-subtle" aria-hidden="true" />
          </div>

          {/* Columna derecha: 3 botones OAuth */}
          <div className="space-y-2.5">
            {(
              [
                { key: 'google', label: 'Continuar con Google' },
                { key: 'facebook', label: 'Continuar con Facebook' },
                { key: 'apple', label: 'Continuar con Apple' },
              ] as Array<{ key: AuthProviderKey; label: string }>
            ).map((provider) => (
              <button
                key={provider.key}
                type="button"
                onClick={() => on_oauth_click(provider.key)}
                className="w-full min-h-[44px] px-4 py-2 rounded-full border border-border-subtle bg-surface hover:bg-surface-muted text-sm font-semibold text-text-primary transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <ProviderGlyph provider={provider.key} />
                <span>{provider.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Ayuda y pie legal */}
        <div className="pt-2 border-t border-border-subtle text-center space-y-2">
          <button
            type="button"
            onClick={() => on_help_click?.()}
            className="text-xs font-semibold text-text-secondary hover:text-text-primary underline underline-offset-2 cursor-pointer"
          >
            ¿Problemas al iniciar sesión?
          </button>

          <p className="text-[11px] text-text-secondary leading-relaxed">
            Al continuar, aceptas los{' '}
            <button
              type="button"
              onClick={() => on_legal_click?.('terms')}
              className="underline text-text-primary hover:text-accent-primary cursor-pointer"
            >
              Términos de uso
            </button>{' '}
            y la{' '}
            <button
              type="button"
              onClick={() => on_legal_click?.('privacy')}
              className="underline text-text-primary hover:text-accent-primary cursor-pointer"
            >
              Política de privacidad
            </button>{' '}
            de Veloza Lab.
          </p>
        </div>
      </div>
    </div>
  );
}
