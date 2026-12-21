import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Globe,
  HelpCircle,
  Lock,
  Menu,
  Moon,
  Search,
  ShoppingCart,
  Sun,
  User,
  X,
} from 'lucide-react';
import type {
  AuthSession,
  BootstrapPayload,
  CategoryNode,
  CategorySubItem,
  ChannelKey,
  HelpMenuItem,
  LayoutVariant,
  ThemeMode,
  TopPromoSlot,
} from '../../contracts/types';
import { CategoryMegaMenu } from './CategoryMegaMenu';
import { HelpDropdown } from './HelpDropdown';
import { SearchSuggestPopover } from './SearchSuggestPopover';
import { TopPromoRotator } from './TopPromoRotator';
import { VelozaLogo } from './VelozaIcons';

export interface AppHeaderProps {
  layout_variant: LayoutVariant;
  theme_mode: ThemeMode;
  active_channel: ChannelKey;
  bootstrap: BootstrapPayload;
  cart_count: number;
  session: AuthSession | null;
  search_query: string;
  active_category_slug?: string;
  on_change_channel: (channel: ChannelKey) => void;
  on_toggle_theme: () => void;
  on_search_change: (query: string) => void;
  on_search_submit: (query: string) => void;
  on_select_category: (category: CategoryNode) => void;
  on_select_subcategory: (
    category: CategoryNode,
    sub_item: CategorySubItem,
  ) => void;
  on_select_help_item: (item: HelpMenuItem) => void;
  on_promo_click: (slot: TopPromoSlot) => void;
  on_auth_click: () => void;
  on_cart_click: () => void;
  on_language_click?: () => void;
  on_logo_click?: () => void;
}

type ActiveOverlay = 'none' | 'mega_menu' | 'search_suggest' | 'help_menu';

const CHANNEL_LINKS: Array<{ key: ChannelKey; label: string }> = [
  { key: 'best_sellers', label: 'Artículos más vendidos' },
  { key: 'top_rated', label: '5 estrellas' },
  { key: 'new_in', label: 'Lo nuevo' },
];

export function AppHeader({
  layout_variant,
  theme_mode,
  active_channel,
  bootstrap,
  cart_count,
  session,
  search_query,
  active_category_slug,
  on_change_channel,
  on_toggle_theme,
  on_search_change,
  on_search_submit,
  on_select_category,
  on_select_subcategory,
  on_select_help_item,
  on_promo_click,
  on_auth_click,
  on_cart_click,
  on_language_click,
  on_logo_click,
}: AppHeaderProps) {
  const [active_overlay, set_active_overlay] = useState<ActiveOverlay>('none');
  const [placeholder_index, set_placeholder_index] = useState(0);

  const desktop_search_ref = useRef<HTMLInputElement | null>(null);
  const mobile_search_ref = useRef<HTMLInputElement | null>(null);
  const desktop_search_container_ref = useRef<HTMLDivElement | null>(null);
  const mobile_search_container_ref = useRef<HTMLDivElement | null>(null);

  const is_hero = layout_variant === 'hero-green';
  const is_minimal = layout_variant === 'checkout-minimal';

  // Rotar placeholders del buscador cada 4.5s respetando prefers-reduced-motion
  useEffect(() => {
    if (bootstrap.search_placeholders.length <= 1) return;
    const prefers_reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefers_reduced) return;

    const timer = window.setInterval(() => {
      set_placeholder_index(
        (prev) => (prev + 1) % bootstrap.search_placeholders.length,
      );
    }, 4500);

    return () => window.clearInterval(timer);
  }, [bootstrap.search_placeholders.length]);

  const close_overlays = useCallback(() => {
    set_active_overlay('none');
  }, []);

  // Atajos de teclado globales: '/' enfoca buscador, 'Escape' cierra overlay activo
  useEffect(() => {
    const handle_key_down = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && active_overlay !== 'none') {
        event.preventDefault();
        set_active_overlay('none');
        return;
      }

      if (event.key === '/' && !is_minimal) {
        const active_el = document.activeElement as HTMLElement | null;
        const tag_name = active_el?.tagName.toLowerCase();
        const is_editable =
          tag_name === 'input' ||
          tag_name === 'textarea' ||
          tag_name === 'select' ||
          Boolean(active_el?.isContentEditable);

        if (!is_editable) {
          event.preventDefault();
          const is_desktop = window.innerWidth >= 1024;
          const target_input = is_desktop
            ? desktop_search_ref.current
            : mobile_search_ref.current;
          target_input?.focus();
          set_active_overlay('search_suggest');
        }
      }
    };

    window.addEventListener('keydown', handle_key_down);
    return () => window.removeEventListener('keydown', handle_key_down);
  }, [active_overlay, is_minimal]);

  // Cerrar buscador al hacer clic fuera
  useEffect(() => {
    if (active_overlay !== 'search_suggest') return;
    const handle_outside = (event: MouseEvent) => {
      const target = event.target as Node | null;
      const inside_desktop =
        desktop_search_container_ref.current &&
        target &&
        desktop_search_container_ref.current.contains(target);
      const inside_mobile =
        mobile_search_container_ref.current &&
        target &&
        mobile_search_container_ref.current.contains(target);

      if (!inside_desktop && !inside_mobile) {
        set_active_overlay('none');
      }
    };
    document.addEventListener('mousedown', handle_outside);
    return () => document.removeEventListener('mousedown', handle_outside);
  }, [active_overlay]);

  const current_placeholder =
    bootstrap.search_placeholders[placeholder_index] ?? 'Buscar en Veloza Lab';

  const header_surface_classes = is_hero
    ? 'bg-header-green text-header-green-fg'
    : 'bg-surface text-text-primary border-b border-border-subtle';

  const handle_form_submit = (event: React.FormEvent) => {
    event.preventDefault();
    const effective_query = search_query.trim() || current_placeholder;
    on_search_submit(effective_query);
    set_active_overlay('none');
  };

  return (
    <header className="relative md:sticky md:top-0 z-40 w-full">
      <TopPromoRotator
        layout_variant={layout_variant}
        left_slot={bootstrap.promo_slots_left}
        center_slots={bootstrap.rotating_center_slots}
        right_slot={bootstrap.promo_slot_right}
        on_slot_click={on_promo_click}
      />

      <div className={`${header_surface_classes} transition-colors duration-200`}>
        {is_minimal ? (
          /* Variante checkout-minimal (carrito) */
          <div className="max-w-[1280px] mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <button
                type="button"
                onClick={() => {
                  if (on_logo_click) {
                    on_logo_click();
                  } else {
                    on_change_channel('home');
                  }
                }}
                aria-label="Ir al inicio de Veloza Lab"
                className="cursor-pointer focus-visible:outline-2 focus-visible:outline-accent-primary rounded-lg"
              >
                <VelozaLogo variant={layout_variant} />
              </button>

              <div className="hidden sm:flex items-center gap-1.5 pl-3 border-l border-border-subtle text-xs sm:text-sm font-medium text-trust-green whitespace-nowrap">
                <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Todos los datos están protegidos</span>
              </div>
            </div>

            <button
              type="button"
              onClick={on_auth_click}
              className="min-h-[44px] px-3 py-2 inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-text-primary hover:text-accent-primary transition-colors cursor-pointer whitespace-nowrap shrink-0 rounded-lg"
            >
              <User className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {session ? session.display_name : 'Iniciar sesión/Registrarse'}
              </span>
            </button>
          </div>
        ) : (
          /* Variantes hero-green y channel-light */
          <div className="max-w-[1280px] mx-auto px-3 md:px-6">
            {/* Fila principal Desktop y Top Row Móvil */}
            <div className="h-14 lg:h-16 flex items-center justify-between gap-2 lg:gap-4">
              {/* Izquierda: hamburguesa móvil + logo + links de canal desktop */}
              <div className="flex items-center gap-2 lg:gap-5 min-w-0 shrink-0">
                <button
                  type="button"
                  aria-label="Abrir categorías"
                  aria-expanded={active_overlay === 'mega_menu'}
                  aria-controls="veloza-mega-menu-mobile"
                  onClick={() =>
                    set_active_overlay((prev) =>
                      prev === 'mega_menu' ? 'none' : 'mega_menu',
                    )
                  }
                  className={`lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg cursor-pointer ${
                    is_hero ? 'hover:bg-surface-tint-dark' : 'hover:bg-surface-muted'
                  }`}
                >
                  <Menu className="w-5 h-5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    close_overlays();
                    if (on_logo_click) {
                      on_logo_click();
                    } else {
                      on_change_channel('home');
                    }
                  }}
                  aria-label="Inicio Veloza Lab"
                  className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-primary rounded-lg"
                >
                  <VelozaLogo variant={layout_variant} />
                </button>

                {/* Navegación Desktop */}
                <nav
                  aria-label="Canales principales"
                  className="hidden lg:flex items-center gap-4 xl:gap-5 text-[13px] font-semibold"
                >
                  {CHANNEL_LINKS.map((channel) => {
                    const is_active = active_channel === channel.key;
                    return (
                      <button
                        key={channel.key}
                        type="button"
                        onClick={() => {
                          close_overlays();
                          on_change_channel(channel.key);
                        }}
                        className={`relative py-2 whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-85 ${
                          is_active ? 'opacity-100' : 'opacity-90'
                        }`}
                      >
                        <span>{channel.label}</span>
                        {is_active ? (
                          <span
                            aria-hidden="true"
                            className={`absolute left-0 right-0 bottom-0 h-0.5 rounded-full ${
                              is_hero ? 'bg-header-green-fg' : 'bg-accent-primary'
                            }`}
                          />
                        ) : null}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    aria-expanded={active_overlay === 'mega_menu'}
                    aria-controls="veloza-mega-menu-desktop"
                    onClick={() =>
                      set_active_overlay((prev) =>
                        prev === 'mega_menu' ? 'none' : 'mega_menu',
                      )
                    }
                    className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-85 ${
                      active_overlay === 'mega_menu' ? 'underline underline-offset-4' : ''
                    }`}
                  >
                    <span>Categorías</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        active_overlay === 'mega_menu' ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </nav>
              </div>

              {/* Centro: Buscador tipo pill en Desktop */}
              <div
                ref={desktop_search_container_ref}
                className="hidden lg:block relative flex-1 max-w-[440px] xl:max-w-[480px]"
              >
                <form
                  onSubmit={handle_form_submit}
                  role="search"
                  className={`flex items-center h-10 rounded-full bg-surface text-text-primary pl-4 pr-1 transition-shadow ${
                    is_hero
                      ? 'border border-transparent shadow-xs'
                      : 'border border-text-primary'
                  }`}
                >
                  <input
                    ref={desktop_search_ref}
                    type="search"
                    value={search_query}
                    onChange={(event) => {
                      on_search_change(event.target.value);
                      if (active_overlay !== 'search_suggest') {
                        set_active_overlay('search_suggest');
                      }
                    }}
                    onFocus={() => set_active_overlay('search_suggest')}
                    placeholder={current_placeholder}
                    aria-label="Buscar productos en Veloza Lab"
                    aria-expanded={active_overlay === 'search_suggest'}
                    aria-controls="veloza-search-popover-desktop"
                    className="flex-1 min-w-0 bg-transparent text-sm text-text-primary placeholder:text-text-secondary focus:outline-none"
                  />

                  {search_query ? (
                    <button
                      type="button"
                      onClick={() => {
                        on_search_change('');
                        desktop_search_ref.current?.focus();
                      }}
                      aria-label="Limpiar búsqueda"
                      className="w-7 h-7 inline-flex items-center justify-center rounded-full text-text-secondary hover:bg-surface-muted mr-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ) : null}

                  <button
                    type="submit"
                    aria-label="Buscar"
                    className="w-8 h-8 rounded-full bg-search-btn-bg text-search-btn-fg inline-flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>

                <SearchSuggestPopover
                  popover_id="veloza-search-popover-desktop"
                  is_open={active_overlay === 'search_suggest'}
                  query={search_query}
                  trends={bootstrap.search_trends}
                  categories={bootstrap.categories}
                  on_close={close_overlays}
                  on_select_query={(selected_query) => {
                    on_search_change(selected_query);
                    on_search_submit(selected_query);
                  }}
                  on_select_category={on_select_category}
                />
              </div>

              {/* Derecha: Cuenta, Ayuda, Español, Tema, Carrito */}
              <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                {/* Cuenta */}
                <button
                  type="button"
                  onClick={on_auth_click}
                  className={`min-h-[44px] px-2 sm:px-2.5 inline-flex items-center gap-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                    is_hero ? 'hover:bg-surface-tint-dark' : 'hover:bg-surface-muted'
                  }`}
                >
                  <User className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="hidden xl:flex flex-col leading-tight">
                    <span className="text-[11px] opacity-85 whitespace-nowrap">
                      {session ? `Hola, ${session.display_name}` : 'Iniciar sesión /'}
                    </span>
                    <span className="text-xs font-bold whitespace-nowrap">
                      {session ? 'Pedidos y cuenta' : 'Registrarse'}
                    </span>
                  </span>
                </button>

                {/* Ayuda */}
                <div className="relative">
                  <button
                    type="button"
                    data-help-trigger="true"
                    aria-expanded={active_overlay === 'help_menu'}
                    aria-controls="veloza-help-menu"
                    onClick={() =>
                      set_active_overlay((prev) =>
                        prev === 'help_menu' ? 'none' : 'help_menu',
                      )
                    }
                    className={`min-h-[44px] px-2 sm:px-2.5 inline-flex items-center gap-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      is_hero ? 'hover:bg-surface-tint-dark' : 'hover:bg-surface-muted'
                    }`}
                  >
                    <HelpCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span className="hidden xl:inline">Ayuda</span>
                  </button>

                  <HelpDropdown
                    is_open={active_overlay === 'help_menu'}
                    items={bootstrap.help_menu}
                    on_close={close_overlays}
                    on_select_item={on_select_help_item}
                  />
                </div>

                {/* Idioma Español */}
                <button
                  type="button"
                  onClick={() => on_language_click?.()}
                  aria-label="Idioma Español"
                  className={`hidden sm:inline-flex min-h-[44px] px-2 items-center gap-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    is_hero ? 'hover:bg-surface-tint-dark' : 'hover:bg-surface-muted'
                  }`}
                >
                  <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden xl:inline">Español</span>
                </button>

                {/* ThemeToggle discreto */}
                <button
                  type="button"
                  onClick={on_toggle_theme}
                  title={
                    theme_mode === 'temu-lab'
                      ? 'Cambiar a tema Veloza Arena'
                      : 'Cambiar a tema Temu Lab'
                  }
                  aria-label="Alternar tema visual"
                  className={`min-w-[40px] min-h-[40px] px-2 inline-flex items-center justify-center gap-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    is_hero ? 'hover:bg-surface-tint-dark' : 'hover:bg-surface-muted'
                  }`}
                >
                  {theme_mode === 'temu-lab' ? (
                    <Sun className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <Moon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                </button>

                {/* Carrito */}
                <button
                  type="button"
                  onClick={on_cart_click}
                  aria-label={`Carrito con ${cart_count} artículos`}
                  className={`relative min-w-[44px] min-h-[44px] px-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg transition-colors cursor-pointer ${
                    is_hero ? 'hover:bg-surface-tint-dark' : 'hover:bg-surface-muted'
                  }`}
                >
                  <ShoppingCart className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-accent-primary text-on-accent text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
                    {cart_count}
                  </span>
                </button>
              </div>
            </div>

            {/* Buscador móvil (390px) */}
            <div ref={mobile_search_container_ref} className="lg:hidden pb-2.5 relative">
              <form
                onSubmit={handle_form_submit}
                role="search"
                className={`flex items-center h-11 rounded-full bg-surface text-text-primary pl-4 pr-1 ${
                  is_hero ? 'border border-transparent' : 'border border-text-primary'
                }`}
              >
                <input
                  ref={mobile_search_ref}
                  type="search"
                  value={search_query}
                  onChange={(event) => {
                    on_search_change(event.target.value);
                    if (active_overlay !== 'search_suggest') {
                      set_active_overlay('search_suggest');
                    }
                  }}
                  onFocus={() => set_active_overlay('search_suggest')}
                  placeholder={current_placeholder}
                  aria-label="Buscar productos"
                  aria-expanded={active_overlay === 'search_suggest'}
                  aria-controls="veloza-search-popover-mobile"
                  className="flex-1 min-w-0 bg-transparent text-sm text-text-primary placeholder:text-text-secondary focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Buscar"
                  className="w-9 h-9 rounded-full bg-search-btn-bg text-search-btn-fg inline-flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                </button>
              </form>

              <div className="lg:hidden">
                <SearchSuggestPopover
                  popover_id="veloza-search-popover-mobile"
                  is_open={active_overlay === 'search_suggest'}
                  query={search_query}
                  trends={bootstrap.search_trends}
                  categories={bootstrap.categories}
                  on_close={close_overlays}
                  on_select_query={(selected_query) => {
                    on_search_change(selected_query);
                    on_search_submit(selected_query);
                  }}
                  on_select_category={on_select_category}
                />
              </div>
            </div>

            {/* Links de canal en móvil (scroll horizontal contenido, cero desborde de página) */}
            <nav
              aria-label="Canales móviles"
              className="lg:hidden flex items-center gap-3 pb-2.5 overflow-x-auto no-scrollbar text-xs font-semibold"
            >
              {CHANNEL_LINKS.map((channel) => {
                const is_active = active_channel === channel.key;
                return (
                  <button
                    key={channel.key}
                    type="button"
                    onClick={() => on_change_channel(channel.key)}
                    className={`min-h-[36px] px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      is_active
                        ? is_hero
                          ? 'bg-header-green-fg text-text-primary'
                          : 'bg-accent-primary text-on-accent'
                        : is_hero
                          ? 'bg-surface-tint-dark text-header-green-fg'
                          : 'bg-surface-muted text-text-primary'
                    }`}
                  >
                    {channel.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => set_active_overlay('mega_menu')}
                className={`min-h-[36px] px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer ${
                  is_hero
                    ? 'bg-surface-tint-dark text-header-green-fg'
                    : 'bg-surface-muted text-text-primary'
                }`}
              >
                <span>Categorías</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </nav>
          </div>
        )}
      </div>

      {!is_minimal ? (
        <CategoryMegaMenu
          is_open={active_overlay === 'mega_menu'}
          categories={bootstrap.categories}
          active_category_slug={active_category_slug}
          on_close={close_overlays}
          on_select_category={on_select_category}
          on_select_subcategory={on_select_subcategory}
        />
      ) : null}
    </header>
  );
}
