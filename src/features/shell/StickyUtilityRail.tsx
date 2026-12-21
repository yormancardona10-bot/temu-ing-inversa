import { MessageSquare, MessageSquarePlus, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';

interface StickyUtilityRailProps {
  on_open_messages?: () => void;
  on_open_feedback?: () => void;
}

export function StickyUtilityRail({
  on_open_messages,
  on_open_feedback,
}: StickyUtilityRailProps) {
  const [active_panel, set_active_panel] = useState<'messages' | 'feedback' | null>(null);
  const [feedback_sent, set_feedback_sent] = useState(false);

  const toggle_panel = (panel: 'messages' | 'feedback') => {
    set_active_panel((current) => (current === panel ? null : panel));
    if (panel === 'messages') {
      on_open_messages?.();
    } else {
      set_feedback_sent(false);
      on_open_feedback?.();
    }
  };

  return (
    <div className="fixed right-3 sm:right-5 bottom-20 sm:bottom-8 z-30 flex items-end gap-2.5">
      {active_panel ? (
        <div
          role="dialog"
          aria-label={
            active_panel === 'messages'
              ? 'Centro de mensajes Escrow'
              : 'Enviar comentarios'
          }
          className="w-[268px] rounded-xl bg-surface text-text-primary border border-border-subtle shadow-xl p-3.5"
        >
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-border-subtle">
            <span className="text-xs font-bold text-text-primary">
              {active_panel === 'messages'
                ? 'Mensajes oficiales (DLP activo)'
                : 'Comentarios sobre Veloza Lab'}
            </span>
            <button
              type="button"
              onClick={() => set_active_panel(null)}
              aria-label="Cerrar panel"
              className="w-7 h-7 inline-flex items-center justify-center rounded-full text-text-secondary hover:bg-surface-muted cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {active_panel === 'messages' ? (
            <div className="space-y-2 text-xs text-text-secondary">
              <div className="flex items-start gap-2 p-2 rounded-lg bg-surface-muted">
                <ShieldCheck className="w-4 h-4 text-trust-green shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-snug text-text-primary">
                  Tu chat oficial protege enlaces y evita compartir tu PIN de custodia Escrow de 6 dígitos fuera de la plataforma.
                </p>
              </div>
              <p className="text-[11px]">No tienes conversaciones pendientes en este momento.</p>
            </div>
          ) : feedback_sent ? (
            <p className="text-xs font-medium text-trust-green py-2">
              Gracias por tus comentarios. El equipo de diseño los revisará.
            </p>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-text-secondary">
                ¿Cómo calificarías la claridad de la barra de navegación?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => set_feedback_sent(true)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-accent-primary text-on-accent text-xs font-semibold cursor-pointer hover:bg-accent-primary-hover transition-colors"
                >
                  Muy clara
                </button>
                <button
                  type="button"
                  onClick={() => set_feedback_sent(true)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg border border-border-subtle bg-surface-muted text-text-primary text-xs font-semibold cursor-pointer hover:bg-surface"
                >
                  Mejorable
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {/* Rail vertical flotante */}
      <div
        aria-label="Utilidades rápidas"
        className="flex flex-col rounded-xl border border-border-subtle bg-surface shadow-lg overflow-hidden"
      >
        <button
          type="button"
          onClick={() => toggle_panel('messages')}
          title="Mensajes oficiales"
          aria-label="Mensajes"
          aria-expanded={active_panel === 'messages'}
          className={`min-w-[48px] min-h-[48px] px-2.5 py-2 flex flex-col items-center justify-center gap-1 border-b border-border-subtle transition-colors cursor-pointer ${
            active_panel === 'messages'
              ? 'bg-peach-banner text-accent-primary'
              : 'text-text-primary hover:bg-surface-muted'
          }`}
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] font-semibold leading-none">Mensajes</span>
        </button>

        <button
          type="button"
          onClick={() => toggle_panel('feedback')}
          title="Enviar comentarios"
          aria-label="Comentarios"
          aria-expanded={active_panel === 'feedback'}
          className={`min-w-[48px] min-h-[48px] px-2.5 py-2 flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
            active_panel === 'feedback'
              ? 'bg-peach-banner text-accent-primary'
              : 'text-text-primary hover:bg-surface-muted'
          }`}
        >
          <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
          <span className="text-[10px] font-semibold leading-none">Comentarios</span>
        </button>
      </div>
    </div>
  );
}
