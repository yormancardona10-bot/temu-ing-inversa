import { useEffect, useRef } from 'react';
import {
  FileText,
  Headphones,
  Lock,
  MessageSquare,
  Shield,
  ShieldCheck,
} from 'lucide-react';
import type { HelpMenuItem } from '../../contracts/types';

interface HelpDropdownProps {
  is_open: boolean;
  items: HelpMenuItem[];
  on_close: () => void;
  on_select_item: (item: HelpMenuItem) => void;
}

function HelpIcon({ kind }: { kind: HelpMenuItem['icon_kind'] }) {
  const cls = 'w-4 h-4 shrink-0 text-text-secondary';
  switch (kind) {
    case 'headset':
      return <Headphones className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'shield':
      return <Shield className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'chat':
      return <MessageSquare className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'check_shield':
      return <ShieldCheck className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'lock':
      return <Lock className={cls} strokeWidth={1.85} aria-hidden="true" />;
    case 'doc':
    default:
      return <FileText className={cls} strokeWidth={1.85} aria-hidden="true" />;
  }
}

export function HelpDropdown({
  is_open,
  items,
  on_close,
  on_select_item,
}: HelpDropdownProps) {
  const panel_ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!is_open) return;

    const handle_key_down = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        on_close();
      }
    };

    const handle_pointer_down = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        panel_ref.current &&
        target &&
        !panel_ref.current.contains(target) &&
        !target.closest('[data-help-trigger="true"]')
      ) {
        on_close();
      }
    };

    window.addEventListener('keydown', handle_key_down);
    document.addEventListener('mousedown', handle_pointer_down);
    return () => {
      window.removeEventListener('keydown', handle_key_down);
      document.removeEventListener('mousedown', handle_pointer_down);
    };
  }, [is_open, on_close]);

  if (!is_open) return null;

  return (
    <div
      ref={panel_ref}
      id="veloza-help-menu"
      role="menu"
      aria-label="Opciones de ayuda de Veloza Lab"
      className="absolute right-0 top-full mt-2 w-[270px] rounded-xl bg-surface text-text-primary border border-border-subtle shadow-lg py-2 z-50"
    >
      <div className="px-4 py-1.5 border-b border-border-subtle mb-1">
        <p className="text-xs font-semibold text-text-secondary">
          Soporte y custodia Escrow
        </p>
      </div>
      <ul className="flex flex-col">
        {items.map((item) => (
          <li key={item.id} role="none">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                on_select_item(item);
                on_close();
              }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm text-text-primary hover:bg-surface-muted transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-primary cursor-pointer"
            >
              <HelpIcon kind={item.icon_kind} />
              <span className="leading-snug font-medium">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
