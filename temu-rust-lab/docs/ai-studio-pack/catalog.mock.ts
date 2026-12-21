import type {
  AuthSession,
  BootstrapPayload,
  InterestChip,
  ProductSummary,
  SortOption,
  StepUpChallenge,
} from "./types";

export const MOCK_BOOTSTRAP: BootstrapPayload = {
  brand_name: "Veloza Lab",
  search_placeholder: "Busca en Veloza Lab: hogar, tecnología, moda y más",
  top_promo_slots: [
    {
      id: "promo-01",
      position: "top-bar-left",
      title: "Envíos Veloza",
      subtitle: "Entrega local desde $6.900",
      icon_name: "truck",
      highlight_color: "#0aa450",
      rotating_messages: [
        "Envío local gratis desde $120.000",
        "Seguimiento dentro de la app Veloza Lab",
      ],
    },
    {
      id: "promo-02",
      position: "top-bar-center",
      title: "Cupones Veloza Lab",
      subtitle: "Ahorra hasta 25% en tu carrito",
      icon_name: "ticket",
      highlight_color: "#fb7701",
      rotating_messages: [
        "Cupón VELOZA10 activo para tu primera compra",
        "Combina cupones con ofertas flash seleccionadas",
      ],
    },
    {
      id: "promo-03",
      position: "top-bar-right",
      title: "Pago protegido",
      subtitle: "Tu dinero se libera al confirmar la entrega",
      icon_name: "shield",
      highlight_color: "#6f3bc7",
      rotating_messages: [
        "Custodia escrow con PIN de 6 dígitos",
        "Soporte Veloza Lab disponible dentro de la app",
      ],
    },
  ],
  trust_alert: {
    headline: "Compra protegida en Veloza Lab",
    badges: [
      "Pago retenido en custodia",
      "Devolución guiada sin fricción",
      "Soporte oficial dentro de la app",
    ],
    phishing_warning:
      "Veloza Lab nunca te pedirá claves ni pagos por enlaces externos. Desconfía de mensajes que suplanten a una empresa de mensajería y verifica siempre tu pedido dentro de la app.",
    cta_label: "Revisar cómo cuidamos tu compra",
  },
  categories: [
    {
      id: "cat-01",
      slug: "moda-mujer",
      name: "Moda Mujer",
      is_hot: true,
      thumb_svg_id: "cat-thumb-moda-mujer",
      subcategories: [
        {
          id: "sub-01",
          slug: "vestidos",
          name: "Vestidos",
          is_hot: true,
          thumb_svg_id: "sub-thumb-vestidos",
        },
        {
          id: "sub-02",
          slug: "blusas",
          name: "Blusas",
          is_hot: false,
          thumb_svg_id: "sub-thumb-blusas",
        },
      ],
    },
    {
      id: "cat-02",
      slug: "moda-hombre",
      name: "Moda Hombre",
      is_hot: true,
      thumb_svg_id: "cat-thumb-moda-hombre",
      subcategories: [
        {
          id: "sub-03",
          slug: "camisetas",
          name: "Camisetas",
          is_hot: true,
          thumb_svg_id: "sub-thumb-camisetas",
        },
        {
          id: "sub-04",
          slug: "pantalones",
          name: "Pantalones",
          is_hot: false,
          thumb_svg_id: "sub-thumb-pantalones",
        },
      ],
    },
    {
      id: "cat-03",
      slug: "calzado",
      name: "Calzado",
      is_hot: true,
      thumb_svg_id: "cat-thumb-calzado",
      subcategories: [
        {
          id: "sub-05",
          slug: "tenis",
          name: "Tenis",
          is_hot: true,
          thumb_svg_id: "sub-thumb-tenis",
        },
        {
          id: "sub-06",
          slug: "sandalias",
          name: "Sandalias",
          is_hot: false,
          thumb_svg_id: "sub-thumb-sandalias",
        },
      ],
    },
    {
      id: "cat-04",
      slug: "accesorios",
      name: "Accesorios",
      is_hot: true,
      thumb_svg_id: "cat-thumb-accesorios",
      subcategories: [
        {
          id: "sub-07",
          slug: "bolsos",
          name: "Bolsos",
          is_hot: true,
          thumb_svg_id: "sub-thumb-bolsos",
        },
        {
          id: "sub-08",
          slug: "relojes",
          name: "Relojes",
          is_hot: false,
          thumb_svg_id: "sub-thumb-relojes",
        },
      ],
    },
    {
      id: "cat-05",
      slug: "hogar",
      name: "Hogar",
      is_hot: true,
      thumb_svg_id: "cat-thumb-hogar",
      subcategories: [
        {
          id: "sub-09",
          slug: "cocina",
          name: "Cocina",
          is_hot: true,
          thumb_svg_id: "sub-thumb-cocina",
        },
        {
          id: "sub-10",
          slug: "organizacion",
          name: "Organización",
          is_hot: false,
          thumb_svg_id: "sub-thumb-organizacion",
        },
      ],
    },
    {
      id: "cat-06",
      slug: "cocina",
      name: "Cocina",
      is_hot: true,
      thumb_svg_id: "cat-thumb-cocina",
      subcategories: [
        {
          id: "sub-11",
          slug: "ollas",
          name: "Ollas",
          is_hot: true,
          thumb_svg_id: "sub-thumb-ollas",
        },
        {
          id: "sub-12",
          slug: "utensilios",
          name: "Utensilios",
          is_hot: false,
          thumb_svg_id: "sub-thumb-utensilios",
        },
      ],
    },
    {
      id: "cat-07",
      slug: "electronica",
      name: "Electrónica",
      is_hot: true,
      thumb_svg_id: "cat-thumb-electronica",
      subcategories: [
        {
          id: "sub-13",
          slug: "audifonos",
          name: "Audífonos",
          is_hot: true,
          thumb_svg_id: "sub-thumb-audifonos",
        },
        {
          id: "sub-14",
          slug: "cargadores",
          name: "Cargadores",
          is_hot: true,
          thumb_svg_id: "sub-thumb-cargadores",
        },
      ],
    },
    {
      id: "cat-08",
      slug: "celulares",
      name: "Celulares",
      is_hot: true,
      thumb_svg_id: "cat-thumb-celulares",
      subcategories: [
        {
          id: "sub-15",
          slug: "fundas",
          name: "Fundas",
          is_hot: true,
          thumb_svg_id: "sub-thumb-fundas",
        },
      ],
    },
    {
      id: "cat-09",
      slug: "computo",
      name: "Cómputo",
      is_hot: false,
      thumb_svg_id: "cat-thumb-computo",
      subcategories: [
        {
          id: "sub-16",
          slug: "perifericos",
          name: "Periféricos",
          is_hot: true,
          thumb_svg_id: "sub-thumb-perifericos",
        },
      ],
    },
    {
      id: "cat-10",
      slug: "belleza",
      name: "Belleza",
      is_hot: true,
      thumb_svg_id: "cat-thumb-belleza",
      subcategories: [
        {
          id: "sub-17",
          slug: "cuidado-facial",
          name: "Cuidado Facial",
          is_hot: true,
          thumb_svg_id: "sub-thumb-cuidado-facial",
        },
      ],
    },
    {
      id: "cat-11",
      slug: "cuidado-personal",
      name: "Cuidado Personal",
      is_hot: false,
      thumb_svg_id: "cat-thumb-cuidado-personal",
      subcategories: [
        {
          id: "sub-18",
          slug: "aseo-diario",
          name: "Aseo Diario",
          is_hot: false,
          thumb_svg_id: "sub-thumb-aseo-diario",
        },
      ],
    },
    {
      id: "cat-12",
      slug: "bebes",
      name: "Bebés",
      is_hot: false,
      thumb_svg_id: "cat-thumb-bebes",
      subcategories: [
        {
          id: "sub-19",
          slug: "ropa-bebe",
          name: "Ropa Bebé",
          is_hot: true,
          thumb_svg_id: "sub-thumb-ropa-bebe",
        },
      ],
    },
    {
      id: "cat-13",
      slug: "juguetes",
      name: "Juguetes",
      is_hot: true,
      thumb_svg_id: "cat-thumb-juguetes",
      subcategories: [
        {
          id: "sub-20",
          slug: "didacticos",
          name: "Didácticos",
          is_hot: true,
          thumb_svg_id: "sub-thumb-didacticos",
        },
      ],
    },
    {
      id: "cat-14",
      slug: "deportes",
      name: "Deportes",
      is_hot: true,
      thumb_svg_id: "cat-thumb-deportes",
      subcategories: [],
    },
    {
      id: "cat-15",
      slug: "herramientas",
      name: "Herramientas",
      is_hot: false,
      thumb_svg_id: "cat-thumb-herramientas",
      subcategories: [],
    },
    {
      id: "cat-16",
      slug: "mascotas",
      name: "Mascotas",
      is_hot: true,
      thumb_svg_id: "cat-thumb-mascotas",
      subcategories: [],
    },
    {
      id: "cat-17",
      slug: "oficina",
      name: "Oficina",
      is_hot: false,
      thumb_svg_id: "cat-thumb-oficina",
      subcategories: [],
    },
    {
      id: "cat-18",
      slug: "jardin",
      name: "Jardín",
      is_hot: false,
      thumb_svg_id: "cat-thumb-jardin",
      subcategories: [],
    },
    {
      id: "cat-19",
      slug: "auto-moto",
      name: "Auto y Moto",
      is_hot: false,
      thumb_svg_id: "cat-thumb-auto-moto",
      subcategories: [],
    },
    {
      id: "cat-20",
      slug: "arte-manualidades",
      name: "Arte y Manualidades",
      is_hot: false,
      thumb_svg_id: "cat-thumb-arte-manualidades",
      subcategories: [],
    },
    {
      id: "cat-21",
      slug: "viaje",
      name: "Viaje",
      is_hot: true,
      thumb_svg_id: "cat-thumb-viaje",
      subcategories: [],
    },
  ],
  search_trends: [
    { id: "trend-01", label: "audífonos Veloza Tech", is_hot: true },
    { id: "trend-02", label: "ollas Veloza Hogar", is_hot: true },
    { id: "trend-03", label: "bolso tote Veloza Basics", is_hot: true },
    { id: "trend-04", label: "organizadores plegables", is_hot: false },
    { id: "trend-05", label: "tenis urbanos", is_hot: true },
    { id: "trend-06", label: "crema facial hidratante", is_hot: false },
    { id: "trend-07", label: "teclado mecánico compacto", is_hot: false },
    { id: "trend-08", label: "ropa bebé algodón", is_hot: false },
    { id: "trend-09", label: "morral deportivo", is_hot: true },
    { id: "trend-10", label: "juguetes didácticos", is_hot: false },
  ],
  help_items: [
    {
      id: "help-01",
      title: "Envíos y entregas",
      description: "Consulta tiempos, costos y seguimiento local o estándar.",
      action_route: "/ayuda/envios",
    },
    {
      id: "help-02",
      title: "Devoluciones",
      description: "Inicia una devolución guiada desde tu pedido protegido.",
      action_route: "/ayuda/devoluciones",
    },
    {
      id: "help-03",
      title: "Pagos y custodia",
      description: "Entiende cómo funciona el pago retenido con PIN.",
      action_route: "/ayuda/pagos",
    },
    {
      id: "help-04",
      title: "Mis pedidos",
      description: "Revisa el estado de tus compras y liberaciones de pago.",
      action_route: "/ayuda/pedidos",
    },
    {
      id: "help-05",
      title: "Seguridad y phishing",
      description: "Aprende a detectar mensajes falsos de mensajería.",
      action_route: "/ayuda/seguridad",
    },
    {
      id: "help-06",
      title: "Cuenta y acceso",
      description: "Gestiona tu perfil, sesiones y verificación step-up.",
      action_route: "/ayuda/cuenta",
    },
  ],
  auth_benefits: [
    {
      id: "benefit-01",
      title: "Pago en custodia",
      subtitle: "Tu dinero se libera solo cuando confirmas la entrega.",
      icon_name: "shield",
    },
    {
      id: "benefit-02",
      title: "Ofertas exclusivas",
      subtitle: "Cupones y precios flash para compradores registrados.",
      icon_name: "ticket",
    },
    {
      id: "benefit-03",
      title: "Seguimiento en tiempo real",
      subtitle: "Notificaciones claras dentro de la app Veloza Lab.",
      icon_name: "truck",
    },
    {
      id: "benefit-04",
      title: "Soporte sin fricción",
      subtitle: "Ayuda guiada ante dudas, devoluciones o disputas.",
      icon_name: "chat",
    },
  ],
};

export const MOCK_PRODUCTS: ProductSummary[] = [
  {
    id: "prod-001",
    slug: "bolso-tote-veloza-basics",
    title: "Bolso Tote Veloza Basics",
    short_description: `Tela resistente de algodón reciclado.
Compartimento principal amplio para uso diario.
Bolsillo interno con cierre para objetos pequeños.
Asas reforzadas de 60 centímetros.
Color neutro combinable con outfits casuales.
Fabricado por Veloza Basics en lotes pequeños.`,
    price_cop: 70787,
    original_price_cop: 89900,
    discount_pct: 21,
    social_proof_count: 1840,
    social_proof_kind: "sales",
    rating_x10: 47,
    reviews_count: 312,
    stock_remaining: 18,
    stock_urgency_label: "Últimas 18 unidades",
    is_ad: false,
    brand_name: "Veloza Basics",
    pack_badge: "Pack x2",
    promo_tag: "Cupón VELOZA10",
    ranking_badge: {
      kind: "best_seller",
      category_label: "Accesorios",
    },
    seller_tier: "star_seller",
    shipping_origin: "local",
    flash_deal: {
      ends_at_unix: 1800003600,
      discount_label: "-21%",
      progress_pct: 68,
    },
    category_slug: "accesorios",
    image_svg_id: "svg-bolso-tote",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Bolso tote Veloza Basics"><rect width="64" height="64" rx="12" fill="#fff4e8"/><path d="M19 24h26l-3 26H22z" fill="#e85a0c"/><path d="M25 24a7 7 0 0 1 14 0" fill="none" stroke="#0c5c30" stroke-width="2"/><circle cx="32" cy="37" r="4" fill="#faF7f1"/></svg>',
  },
  {
    id: "prod-002",
    slug: "audifonos-inhalambricos-veloza-tech",
    title: "Audífonos Inalámbricos Veloza Tech",
    short_description: `Sonido equilibrado con graves suaves.
Bluetooth estable para llamadas y música.
Hasta 24 horas de autonomía con estuche.
Almohadillas ligeras para uso prolongado.
Emparejamiento rápido con cualquier celular.
Incluye cable USB-C y guía de uso Veloza Tech.`,
    price_cop: 129900,
    original_price_cop: 169900,
    discount_pct: 24,
    social_proof_count: 9200,
    social_proof_kind: "views",
    rating_x10: 46,
    reviews_count: 1204,
    stock_remaining: 9,
    stock_urgency_label: "Quedan 9 unidades",
    is_ad: true,
    brand_name: "Veloza Tech",
    pack_badge: null,
    promo_tag: "Envío local",
    ranking_badge: {
      kind: "top_rated",
      category_label: "Electrónica",
    },
    seller_tier: "repeat_customers",
    shipping_origin: "local",
    flash_deal: null,
    category_slug: "electronica",
    image_svg_id: "svg-audifonos-inalambricos",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Audífonos inalámbricos Veloza Tech"><rect width="64" height="64" rx="12" fill="#eef7f1"/><path d="M18 35a14 14 0 0 1 28 0" fill="none" stroke="#0c5c30" stroke-width="4"/><rect x="13" y="33" width="8" height="14" rx="4" fill="#0aa450"/><rect x="43" y="33" width="8" height="14" rx="4" fill="#0aa450"/></svg>',
  },
  {
    id: "prod-003",
    slug: "juego-de-ollas-veloza-hogar",
    title: "Juego de Ollas Veloza Hogar",
    short_description: `Set de cinco piezas con tapas de vidrio.
Base gruesa para cocción uniforme.
Interior antiadherente libre de PFOA.
Mangos térmicos con agarre seguro.
Apto para cocina a gas y vitrocerámica.
Diseño apilable para ahorrar espacio en Veloza Hogar.`,
    price_cop: 189900,
    original_price_cop: 249900,
    discount_pct: 24,
    social_proof_count: 653,
    social_proof_kind: "sales",
    rating_x10: 48,
    reviews_count: 287,
    stock_remaining: 6,
    stock_urgency_label: "Solo 6 sets disponibles",
    is_ad: false,
    brand_name: "Veloza Hogar",
    pack_badge: "Set x5",
    promo_tag: "Flash Veloza",
    ranking_badge: null,
    seller_tier: "star_seller",
    shipping_origin: "standard",
    flash_deal: {
      ends_at_unix: 1800007200,
      discount_label: "-24%",
      progress_pct: 82,
    },
    category_slug: "cocina",
    image_svg_id: "svg-juego-ollas",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Juego de ollas Veloza Hogar"><rect width="64" height="64" rx="12" fill="#fff4e8"/><rect x="16" y="28" width="32" height="20" rx="5" fill="#6f3bc7"/><rect x="14" y="25" width="36" height="5" rx="2" fill="#0c5c30"/><path d="M50 34h6" stroke="#0c5c30" stroke-width="3" stroke-linecap="round"/><path d="M22 22c0-4 4-4 4-8" fill="none" stroke="#fb7701" stroke-width="2"/></svg>',
  },
  {
    id: "prod-004",
    slug: "camiseta-algodon-veloza-basics",
    title: "Camiseta Algodón Veloza Basics",
    short_description: `Algodón peinado suave al tacto.
Corte relajado para uso diario.
Costuras reforzadas en cuello y hombros.
Colores firmes que resisten lavados.
Disponible en tallas de la S a la XXL.
Incluye guía de cuidado Veloza Basics.`,
    price_cop: 34900,
    original_price_cop: 44900,
    discount_pct: 22,
    social_proof_count: 12400,
    social_proof_kind: "sales",
    rating_x10: 45,
    reviews_count: 890,
    stock_remaining: null,
    stock_urgency_label: null,
    is_ad: true,
    brand_name: "Veloza Basics",
    pack_badge: "Pack x3",
    promo_tag: "Nuevo ingreso",
    ranking_badge: {
      kind: "best_seller",
      category_label: "Moda Hombre",
    },
    seller_tier: "new_seller",
    shipping_origin: "local",
    flash_deal: null,
    category_slug: "moda-hombre",
    image_svg_id: "svg-camiseta-algodon",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Camiseta de algodón Veloza Basics"><rect width="64" height="64" rx="12" fill="#eef7f1"/><path d="M24 16l8 4 8-4 10 7-5 7-4-3v21H23V27l-4 3-5-7z" fill="#0aa450"/><path d="M27 20a5 5 0 0 0 10 0" fill="none" stroke="#0c5c30" stroke-width="2"/></svg>',
  },
  {
    id: "prod-005",
    slug: "vestido-midi-veloza-basics",
    title: "Vestido Midi Veloza Basics",
    short_description: `Corte midi fluido con caída ligera.
Tirantes ajustables y espalda cómoda.
Cintura marcada con lazo removible.
Ideal para paseos, oficina y reuniones.
Tela opaca que no se transparenta.
Confeccionado en tallas de la XS a la XL.`,
    price_cop: 89900,
    original_price_cop: null,
    discount_pct: null,
    social_proof_count: 740,
    social_proof_kind: "sales",
    rating_x10: 47,
    reviews_count: 156,
    stock_remaining: 12,
    stock_urgency_label: "12 disponibles",
    is_ad: false,
    brand_name: "Veloza Basics",
    pack_badge: null,
    promo_tag: "Tendencia",
    ranking_badge: {
      kind: "top_rated",
      category_label: "Moda Mujer",
    },
    seller_tier: "repeat_customers",
    shipping_origin: "standard",
    flash_deal: null,
    category_slug: "moda-mujer",
    image_svg_id: "svg-vestido-midi",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Vestido midi Veloza Basics"><rect width="64" height="64" rx="12" fill="#fff4e8"/><path d="M25 14h14l2 9-4 3 8 24H24l3-24-4-3z" fill="#e85a0c"/><path d="M27 15l5 7 5-7" fill="none" stroke="#fff4e8" stroke-width="2"/><path d="M25 30h14" stroke="#0c5c30" stroke-width="2"/></svg>',
  },
  {
    id: "prod-006",
    slug: "tenis-urbanos-veloza-basics",
    title: "Tenis Urbanos Veloza Basics",
    short_description: `Diseño urbano liviano para el día a día.
Suela flexible de agarre suave.
Plantilla acolchada con soporte en el arco.
Capellada transpirable de fácil limpieza.
Disponibles en tallas del 34 al 44.
Combinan con jeans, faldas y ropa deportiva.`,
    price_cop: 159900,
    original_price_cop: 199900,
    discount_pct: 20,
    social_proof_count: 3310,
    social_proof_kind: "sales",
    rating_x10: 44,
    reviews_count: 512,
    stock_remaining: 5,
    stock_urgency_label: "Últimas 5 tallas",
    is_ad: false,
    brand_name: "Veloza Basics",
    pack_badge: null,
    promo_tag: "Cupón CALZADO15",
    ranking_badge: null,
    seller_tier: "star_seller",
    shipping_origin: "local",
    flash_deal: {
      ends_at_unix: 1800010800,
      discount_label: "-20%",
      progress_pct: 54,
    },
    category_slug: "calzado",
    image_svg_id: "svg-tenis-urbanos",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Tenis urbanos Veloza Basics"><rect width="64" height="64" rx="12" fill="#eef7f1"/><path d="M14 38c8-1 12-6 16-12l7 7c5 1 10 3 13 6v7H14z" fill="#0aa450"/><path d="M14 42h36" stroke="#0c5c30" stroke-width="3"/><path d="M31 28l4 5M35 26l4 5" stroke="#fff4e8" stroke-width="2"/></svg>',
  },
  {
    id: "prod-007",
    slug: "sarten-antiadherente-veloza-hogar",
    title: "Sartén Antiadherente Veloza Hogar",
    short_description: `Sartén de 28 centímetros para uso diario.
Recubrimiento antiadherente de fácil limpieza.
Base difusora para calor parejo.
Mango ergonómico resistente al calor.
Compatible con cocina a gas y eléctrica.
Incluye espátula de silicona Veloza Hogar.`,
    price_cop: 79900,
    original_price_cop: 99900,
    discount_pct: 20,
    social_proof_count: 2150,
    social_proof_kind: "sales",
    rating_x10: 47,
    reviews_count: 430,
    stock_remaining: 14,
    stock_urgency_label: "14 unidades disponibles",
    is_ad: false,
    brand_name: "Veloza Hogar",
    pack_badge: "Pack x2",
    promo_tag: null,
    ranking_badge: {
      kind: "best_seller",
      category_label: "Cocina",
    },
    seller_tier: "repeat_customers",
    shipping_origin: "standard",
    flash_deal: null,
    category_slug: "cocina",
    image_svg_id: "svg-sarten-antiadherente",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Sartén antiadherente Veloza Hogar"><rect width="64" height="64" rx="12" fill="#fff4e8"/><circle cx="28" cy="34" r="15" fill="#0c5c30"/><circle cx="28" cy="34" r="10" fill="#e85a0c"/><path d="M42 32h13" stroke="#0c5c30" stroke-width="4" stroke-linecap="round"/></svg>',
  },
  {
    id: "prod-008",
    slug: "organizador-plegable-veloza-hogar",
    title: "Organizador Plegable Veloza Hogar",
    short_description: `Cuatro cajas plegables de tela resistente.
Ideal para armarios, juguetes y escritorios.
Ventanas transparentes para identificar contenido.
Se pliegan al ras cuando no se usan.
Asas laterales reforzadas para transportar.
Tonos neutros que combinan con cualquier espacio.`,
    price_cop: 45900,
    original_price_cop: 59900,
    discount_pct: 23,
    social_proof_count: 1890,
    social_proof_kind: "sales",
    rating_x10: 46,
    reviews_count: 275,
    stock_remaining: null,
    stock_urgency_label: null,
    is_ad: false,
    brand_name: "Veloza Hogar",
    pack_badge: "Pack x4",
    promo_tag: "Ahorra espacio",
    ranking_badge: null,
    seller_tier: "new_seller",
    shipping_origin: "local",
    flash_deal: {
      ends_at_unix: 1800007200,
      discount_label: "-23%",
      progress_pct: 33,
    },
    category_slug: "hogar",
    image_svg_id: "svg-organizador-plegable",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Organizador plegable Veloza Hogar"><rect width="64" height="64" rx="12" fill="#eef7f1"/><rect x="12" y="18" width="17" height="14" rx="2" fill="#6f3bc7"/><rect x="35" y="18" width="17" height="14" rx="2" fill="#e85a0c"/><rect x="12" y="36" width="17" height="14" rx="2" fill="#e85a0c"/><rect x="35" y="36" width="17" height="14" rx="2" fill="#6f3bc7"/></svg>',
  },
  {
    id: "prod-009",
    slug: "cargador-rapido-veloza-tech",
    title: "Cargador Rápido Veloza Tech",
    short_description: `Carga rápida de 30 vatios con doble puerto.
Compatible con cables USB-C y USB-A.
Protección contra sobrecarga y cortocircuito.
Carcasa compacta ideal para viaje.
Cable trenzado de un metro incluido.
Certificación de seguridad Veloza Tech.`,
    price_cop: 59900,
    original_price_cop: 79900,
    discount_pct: 25,
    social_proof_count: 15600,
    social_proof_kind: "views",
    rating_x10: 45,
    reviews_count: 640,
    stock_remaining: 22,
    stock_urgency_label: "22 disponibles",
    is_ad: true,
    brand_name: "Veloza Tech",
    pack_badge: null,
    promo_tag: "Envío gratis",
    ranking_badge: {
      kind: "top_rated",
      category_label: "Tecnología",
    },
    seller_tier: "star_seller",
    shipping_origin: "local",
    flash_deal: {
      ends_at_unix: 1800010800,
      discount_label: "-25%",
      progress_pct: 75,
    },
    category_slug: "electronica",
    image_svg_id: "svg-cargador-rapido",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Cargador rápido Veloza Tech"><rect width="64" height="64" rx="12" fill="#fff4e8"/><rect x="20" y="16" width="24" height="32" rx="6" fill="#0c5c30"/><rect x="26" y="22" width="4" height="7" rx="1" fill="#fff4e8"/><rect x="34" y="22" width="4" height="7" rx="1" fill="#fff4e8"/><path d="M32 32l-4 6h5l-1 5 5-7h-5z" fill="#fb7701"/></svg>',
  },
  {
    id: "prod-010",
    slug: "funda-protectora-veloza-tech",
    title: "Funda Protectora Veloza Tech",
    short_description: `Funda flexible con bordes reforzados.
Protege contra golpes y rayones diarios.
Interior suave que no marca el equipo.
Acceso preciso a cámaras y botones.
Incluye lámina protectora de pantalla.
Disponible en colores Veloza Lab.`,
    price_cop: 29900,
    original_price_cop: 39900,
    discount_pct: 25,
    social_proof_count: 8900,
    social_proof_kind: "views",
    rating_x10: 43,
    reviews_count: 198,
    stock_remaining: 40,
    stock_urgency_label: "40 disponibles",
    is_ad: false,
    brand_name: "Veloza Tech",
    pack_badge: "Pack x2",
    promo_tag: null,
    ranking_badge: null,
    seller_tier: "new_seller",
    shipping_origin: "local",
    flash_deal: null,
    category_slug: "celulares",
    image_svg_id: "svg-funda-protectora",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Funda protectora Veloza Tech"><rect width="64" height="64" rx="12" fill="#eef7f1"/><rect x="20" y="10" width="24" height="44" rx="6" fill="#0aa450"/><rect x="24" y="16" width="16" height="26" rx="3" fill="#fff4e8"/><circle cx="32" cy="47" r="2" fill="#0c5c30"/></svg>',
  },
  {
    id: "prod-011",
    slug: "teclado-mecanico-compacto-veloza-tech",
    title: "Teclado Mecánico Compacto Veloza Tech",
    short_description: `Formato compacto de 68 teclas.
Interruptores táctiles con respuesta precisa.
Retroiluminación ajustable en tres niveles.
Conexión USB-C desmontable incluida.
Estructura robusta con patas antideslizantes.
Ideal para estudio, oficina y gaming casual.`,
    price_cop: 219900,
    original_price_cop: 279900,
    discount_pct: 21,
    social_proof_count: 4300,
    social_proof_kind: "views",
    rating_x10: 48,
    reviews_count: 184,
    stock_remaining: 7,
    stock_urgency_label: "Quedan 7 unidades",
    is_ad: false,
    brand_name: "Veloza Tech",
    pack_badge: null,
    promo_tag: "Cupón TECH20",
    ranking_badge: {
      kind: "best_seller",
      category_label: "Cómputo",
    },
    seller_tier: "repeat_customers",
    shipping_origin: "standard",
    flash_deal: null,
    category_slug: "computo",
    image_svg_id: "svg-teclado-mecanico",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Teclado mecánico compacto Veloza Tech"><rect width="64" height="64" rx="12" fill="#fff4e8"/><rect x="8" y="21" width="48" height="22" rx="4" fill="#0c5c30"/><g fill="#fff4e8"><rect x="13" y="26" width="6" height="5" rx="1"/><rect x="21" y="26" width="6" height="5" rx="1"/><rect x="29" y="26" width="6" height="5" rx="1"/><rect x="37" y="26" width="6" height="5" rx="1"/><rect x="45" y="26" width="6" height="5" rx="1"/><rect x="21" y="33" width="22" height="5" rx="1"/></g></svg>',
  },
  {
    id: "prod-012",
    slug: "crema-facial-hidratante-veloza-basics",
    title: "Crema Facial Hidratante Veloza Basics",
    short_description: `Hidratación ligera de rápida absorción.
Textura no grasa para uso diario.
Ayuda a suavizar zonas secas del rostro.
Sin fragancia añadida ni colorantes.
Apta para rutina de mañana y noche.
Frasco de 50 mililitros con dosificador.`,
    price_cop: 42900,
    original_price_cop: null,
    discount_pct: null,
    social_proof_count: 3210,
    social_proof_kind: "views",
    rating_x10: 47,
    reviews_count: 214,
    stock_remaining: null,
    stock_urgency_label: null,
    is_ad: false,
    brand_name: "Veloza Basics",
    pack_badge: null,
    promo_tag: "Dermocuidado",
    ranking_badge: {
      kind: "top_rated",
      category_label: "Belleza",
    },
    seller_tier: "star_seller",
    shipping_origin: "standard",
    flash_deal: null,
    category_slug: "belleza",
    image_svg_id: "svg-crema-facial",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Crema facial hidratante Veloza Basics"><rect width="64" height="64" rx="12" fill="#eef7f1"/><rect x="20" y="24" width="24" height="26" rx="6" fill="#fb7701"/><rect x="24" y="17" width="16" height="7" rx="3" fill="#0c5c30"/><circle cx="32" cy="37" r="6" fill="#fff4e8"/><path d="M32 33v8M28 37h8" stroke="#0aa450" stroke-width="2"/></svg>',
  },
  {
    id: "prod-013",
    slug: "kit-aseo-personal-veloza-basics",
    title: "Kit de Aseo Personal Veloza Basics",
    short_description: `Cuatro esenciales para tu rutina diaria.
Incluye jabón líquido, shampoo y crema de manos.
Fórmulas suaves para uso frecuente.
Envases prácticos con tapa de seguridad.
Presentación compacta para viaje o casa.
Elaborado con ingredientes de origen local.`,
    price_cop: 38900,
    original_price_cop: 49900,
    discount_pct: 22,
    social_proof_count: 970,
    social_proof_kind: "sales",
    rating_x10: 45,
    reviews_count: 132,
    stock_remaining: 16,
    stock_urgency_label: "16 kits disponibles",
    is_ad: false,
    brand_name: "Veloza Basics",
    pack_badge: "Kit x4",
    promo_tag: null,
    ranking_badge: null,
    seller_tier: "new_seller",
    shipping_origin: "standard",
    flash_deal: null,
    category_slug: "cuidado-personal",
    image_svg_id: "svg-kit-aseo",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Kit de aseo personal Veloza Basics"><rect width="64" height="64" rx="12" fill="#fff4e8"/><rect x="13" y="24" width="11" height="26" rx="3" fill="#0aa450"/><rect x="16" y="18" width="5" height="6" rx="2" fill="#0c5c30"/><rect x="27" y="20" width="11" height="30" rx="3" fill="#e85a0c"/><rect x="30" y="15" width="5" height="5" rx="2" fill="#0c5c30"/><rect x="41" y="28" width="11" height="22" rx="3" fill="#6f3bc7"/><rect x="44" y="23" width="5" height="5" rx="2" fill="#0c5c30"/></svg>',
  },
  {
    id: "prod-014",
    slug: "body-bebe-algodon-veloza-basics",
    title: "Body Bebé Algodón Veloza Basics",
    short_description: `Algodón orgánico ultrasuave para bebé.
Broches laterales que facilitan el cambio.
Costuras planas que cuidan la piel.
Estampado discreto con tonos Veloza Lab.
Disponible en tallas de 0 a 24 meses.
Pack de cinco unidades listas para regalo.`,
    price_cop: 32900,
    original_price_cop: 41900,
    discount_pct: 21,
    social_proof_count: 610,
    social_proof_kind: "sales",
    rating_x10: 49,
    reviews_count: 98,
    stock_remaining: 10,
    stock_urgency_label: "10 disponibles",
    is_ad: false,
    brand_name: "Veloza Basics",
    pack_badge: "Pack x5",
    promo_tag: "Suave bebé",
    ranking_badge: null,
    seller_tier: "repeat_customers",
    shipping_origin: "standard",
    flash_deal: null,
    category_slug: "bebes",
    image_svg_id: "svg-body-bebe",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Body bebé de algodón Veloza Basics"><rect width="64" height="64" rx="12" fill="#eef7f1"/><path d="M24 16l8 4 8-4 6 8-4 5-2-2v21H24V27l-2 2-4-5z" fill="#fb7701"/><circle cx="32" cy="34" r="4" fill="#fff4e8"/><path d="M28 44h8" stroke="#0c5c30" stroke-width="2"/></svg>',
  },
  {
    id: "prod-015",
    slug: "set-didactico-bloques-veloza-hogar",
    title: "Set Didáctico de Bloques Veloza Hogar",
    short_description: `Treinta y seis bloques de colores suaves.
Piezas grandes de bordes redondeados.
Estimula coordinación y creatividad temprana.
Incluye bolsa de tela para guardar.
Guía con ideas de construcción sencillas.
Fabricado con materiales libres de tóxicos.`,
    price_cop: 74900,
    original_price_cop: 94900,
    discount_pct: 21,
    social_proof_count: 520,
    social_proof_kind: "sales",
    rating_x10: 46,
    reviews_count: 143,
    stock_remaining: 8,
    stock_urgency_label: "8 sets disponibles",
    is_ad: false,
    brand_name: "Veloza Hogar",
    pack_badge: "Set x36",
    promo_tag: null,
    ranking_badge: {
      kind: "best_seller",
      category_label: "Juguetes",
    },
    seller_tier: "star_seller",
    shipping_origin: "local",
    flash_deal: {
      ends_at_unix: 1800014400,
      discount_label: "-21%",
      progress_pct: 61,
    },
    category_slug: "juguetes",
    image_svg_id: "svg-bloques-didacticos",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Set didáctico de bloques Veloza Hogar"><rect width="64" height="64" rx="12" fill="#fff4e8"/><rect x="12" y="34" width="18" height="18" rx="3" fill="#e85a0c"/><rect x="34" y="34" width="18" height="18" rx="3" fill="#0aa450"/><rect x="23" y="14" width="18" height="18" rx="3" fill="#6f3bc7"/><circle cx="32" cy="23" r="4" fill="#fff4e8"/></svg>',
  },
  {
    id: "prod-016",
    slug: "morral-deportivo-veloza-basics",
    title: "Morral Deportivo Veloza Basics",
    short_description: `Morral ligero de 22 litros de capacidad.
Compartimento acolchado para portátil de 15 pulgadas.
Bolsillo lateral para botella o termo.
Espalda ventilada y tirantes ajustables.
Tela repelente que facilita la limpieza.
Apto para gimnasio, estudio y viajes cortos.`,
    price_cop: 67900,
    original_price_cop: 84900,
    discount_pct: 20,
    social_proof_count: 6700,
    social_proof_kind: "views",
    rating_x10: 44,
    reviews_count: 221,
    stock_remaining: null,
    stock_urgency_label: null,
    is_ad: true,
    brand_name: "Veloza Basics",
    pack_badge: null,
    promo_tag: "Nuevo ingreso",
    ranking_badge: null,
    seller_tier: null,
    shipping_origin: "local",
    flash_deal: null,
    category_slug: "deportes",
    image_svg_id: "svg-morral-deportivo",
    inline_svg:
      '<svg viewBox="0 0 64 64" role="img" aria-label="Morral deportivo Veloza Basics"><rect width="64" height="64" rx="12" fill="#eef7f1"/><path d="M24 18a8 8 0 0 1 16 0" fill="none" stroke="#0c5c30" stroke-width="3"/><rect x="18" y="20" width="28" height="32" rx="8" fill="#0aa450"/><rect x="24" y="32" width="16" height="12" rx="3" fill="#fff4e8"/><path d="M24 27h16" stroke="#0c5c30" stroke-width="2"/></svg>',
  },
];

export const MOCK_STEP_UP_CHALLENGE: StepUpChallenge = {
  challenge_id: "chl-veloza-lab-7f3a91-opaco",
  prompt: "Selecciona la dirección sintética registrada para tu entrega de prueba.",
  options: [
    {
      option_id: "opt-sintetica-01",
      masked_label: "Calle Ejemplo #100-200, Ciudad Ficticia",
    },
    {
      option_id: "opt-sintetica-02",
      masked_label: "Carrera Inventada #45-67, Barrio Modelo",
    },
    {
      option_id: "opt-sintetica-03",
      masked_label: "Avenida Sintética #8-90, Villa Demo",
    },
    {
      option_id: "opt-sintetica-04",
      masked_label: "Diagonal Ficticia #12-34, Pueblo Muestra",
    },
  ],
  expires_at_unix: 1800000600,
};

export const MOCK_INTEREST_CHIPS: InterestChip[] = [
  {
    id: "chip-01",
    slug: "recomendado",
    label: "Recomendado",
    category_slug: "all",
    is_active: true,
  },
  {
    id: "chip-02",
    slug: "ropa-de-playa",
    label: "Ropa de playa",
    category_slug: "moda-mujer",
    is_active: false,
  },
  {
    id: "chip-03",
    slug: "lenceria-y-pijamas-de-mujer",
    label: "Lencería y pijamas de mujer",
    category_slug: "moda-mujer",
    is_active: false,
  },
  {
    id: "chip-04",
    slug: "calzado-de-ninos",
    label: "Calzado de niños",
    category_slug: "calzado",
    is_active: false,
  },
  {
    id: "chip-05",
    slug: "hogar-inteligente",
    label: "Hogar inteligente",
    category_slug: "hogar",
    is_active: false,
  },
  {
    id: "chip-06",
    slug: "calzado-de-mujer",
    label: "Calzado de mujer",
    category_slug: "calzado",
    is_active: false,
  },
  {
    id: "chip-07",
    slug: "belleza-y-cuidado-personal",
    label: "Belleza y cuidado personal",
    category_slug: "belleza",
    is_active: false,
  },
  {
    id: "chip-08",
    slug: "calzado-de-hombre",
    label: "Calzado de hombre",
    category_slug: "calzado",
    is_active: false,
  },
  {
    id: "chip-09",
    slug: "tecnologia",
    label: "Tecnología",
    category_slug: "electronica",
    is_active: false,
  },
  {
    id: "chip-10",
    slug: "electrodomesticos",
    label: "Electrodomésticos",
    category_slug: "hogar",
    is_active: false,
  },
];

export const MOCK_SORT_OPTIONS: SortOption[] = [
  { key: "recommended", label: "Recomendado" },
  { key: "sales_desc", label: "Más vendidos" },
  { key: "price_asc", label: "Precio: menor a mayor" },
  { key: "rating_desc", label: "Mejor calificados" },
];

export const MOCK_AUTH_SESSION: AuthSession = {
  session_id: "sess-veloza-lab-demo-0001",
  user_id: "user-demo-0001",
  display_name: "Comprador Demo",
  masked_contact: "c***a.demo@example.com",
  provider: "google",
  is_authenticated: false,
  step_up_verified: false,
  expires_at_unix: 1800003600,
};
