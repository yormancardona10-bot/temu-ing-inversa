# Especificación Visual y Funcional — 10 Vistas (`Veloza Lab`)

> Documento sanitizado de referencia para workers de implementación y `docs/ai-studio-pack/`.
> Marca temporal: **`Veloza Lab`**. Moneda: enteros **`COP`** (`$70.787`). Imágenes: **SVGs inline propios**.

---

## 1. Sistema Visual Global, Paleta y Header Dual

Las capturas base corresponden a escritorio ancho (`~1920×1080`, usuario no autenticado, contenido centrado con márgenes laterales `~10–12%`).

### 1.1. Tokens Semánticos (`tokens.css`)
- **`data-theme="temu-lab"`:**
  - `--color-accent-primary`: `#fb7701` (CTAs: `Continuar`, `Siguiente`, `Pagar`, `Iniciar sesión/Registrarse`, logo)
  - `--color-promo-top-green`: `#0c5c30` (top-bar oscura exclusiva de Home)
  - `--color-promo-top-dark`: `#000000` (top-bar negra de canales y carrito)
  - `--color-header-green`: `#0aa450` (navbar principal exclusiva de Home)
  - `--color-trust-green`: `#0f873d` (fila superior de confianza, textos `"Todos los datos están protegidos"`, candados)
  - `--color-promo-lime`: `#9ef08a` (destaque `"Envío gratis >"` en barra superior)
  - `--color-flash-red`: `#e02e24` (banner Ofertas relámpago y badges `"Oferta de temporada"`)
  - `--color-seller-star`: `#6f3bc7` (badge púrpura `"Vendedor estrella"`)
  - `--color-urgency`: `#e85a0c` (precios en promo, `"Solo hay X"`, `"Quedan X"`, rankings `"ARTÍCULO MÁS VENDIDO"` / `"MEJOR CALIFICADO"`)
  - `--color-peach-banner`: `#fff4e8` (banner suave de aviso en Carrito)
  - `--color-surface`: `#ffffff` · `--color-surface-muted`: `#f5f5f5` · `--color-border-subtle`: `#e0e0e0` · `--color-price-muted`: `#9a9a9a` · `--color-text-primary`: `#1a1a1a` · `--color-text-secondary`: `#666666`
  - Overlays: modales `rgba(0,0,0,0.60)`, desplegables/buscador `rgba(0,0,0,0.50)`

- **`data-theme="veloza-arena"`:**
  - Fondo editorial arena `#F5F1E8`, superficies `#FAF7F1` / `#FFFFFF`, bordes finos `1px` `#D8D0C0`, texto `#1C1B18`, reutilizando exactamente las mismas variables semánticas.

### 1.2. Tres Variantes de Header (`layoutVariant`)
1. **`hero-green` (Home raíz):**
   - Top promo bar verde oscuro (`#0c5c30`) con 3 slots separados por líneas verticales finas:
     - Izquierda: icono camión + **`Envío gratis >`** (`#9ef08a`) / `"Especial para ti"`.
     - Centro (rotativo dinámico): alterna entre `"Devoluciones gratis / Hasta 90 días*"`, `"Entrega garantizada / Reembolso por cualquier problema"`, `"Importe mínimo por pedido / Haz clic aquí para obtener más información"`, `"Ajuste de precios / En un plazo de 30 días"`.
     - Derecha: icono móvil + `"Descarga la app de Veloza Lab"`.
   - Navbar verde (`#0aa450`): logo cuadrado naranja redondeado (`Veloza Lab`) + links blancos (`Artículos más vendidos`, `5 estrellas`, `Lo nuevo`, `Categorías ⌄`) + buscador blanco tipo pill (`placeholder` dinámico ej. `"juguetes infantiles"` + botón circular oscuro con lupa blanca) + bloque derecho (`Iniciar sesión/Registrarse` / `Pedidos y cuenta`, `Ayuda`, bandera + `Español`, icono carrito).
2. **`channel-light` (páginas de canal y navegación):**
   - Top promo bar negra (`#000000`) con los mismos 3 slots rotativos.
   - Navbar blanca con borde inferior `1px`, textos/iconos oscuros y buscador pill con borde oscuro `1px`.
3. **`checkout-minimal` (Carrito):**
   - Top promo bar negra (`#000000`).
   - Navbar blanca simplificada: izquierda logo + candado verde + `"Todos los datos están protegidos"`; derecha únicamente `"Iniciar sesión/Registrarse"`.

### 1.3. Rail Lateral Derecho (`StickyUtilityRail`)
- Tarjeta/pill vertical blanca flotante con sombra sutil en borde inferior derecho con 2 botones apilados: **`Mensajes`** y **`Comentarios`** (visible en Home y canales).

---

## 2. Inventario de las 10 Vistas

### Vista 1 — Home Principal (`home`, `layoutVariant="hero-green"`)
1. **Caja de confianza + anti-phishing (`TrustAlertStrip`, 2 filas en contenedor con borde `1px`):**
   - Fila 1 (fondo `#0f873d`, texto blanco): izq `"¿Por qué elegir Veloza Lab?"`; der `"Privacidad segura | Pagos seguros | Entrega garantizada >"`.
   - Fila 2 (fondo blanco): izq campana/alerta verde + `"Cuidado con mensajes que simulan ser de una empresa de mensajería y te piden pagos adicionales."`; der `"Ver >"`.
2. **Banner de Ofertas Relámpago (`FlashDealsCarousel`):**
   - Barra roja redondeada (`#e02e24`) con rayo + **`Ofertas relámpago`** + `"Ofertas por tiempo limitado >"`.
   - Carrusel horizontal de 5 tarjetas visibles + botón circular blanco `>` derecho.
   - Tarjeta de carrusel (sin título visible ni botón `[🛒+]`): imagen `1:1` (tag opcional `"Anuncio"`), precio actual naranja + precio tachado gris + ventas (`2,7K+ ventas`), barra de progreso/tiempo o micro-texto (`-43% últimos 3 días`), 5 estrellas + conteo opcional.
3. **Sección temporal + exploración por intereses:**
   - Título centrado **`OFERTAS DE TEMPORADA`** + subtítulo **`EXPLORA TUS INTERESES`**.
   - Fila de 10 chips redondeados + flecha `>`: `Recomendado` (activo), `Ropa de playa`, `Lencería y pijamas de mujer`, `Calzado de niños`, `Hogar inteligente`, `Calzado de mujer`, `Belleza y cuidado personal`, `Calzado de hombre`, `Tecnología`, `Electrodomésticos`.
   - Grid inferior de 5 columnas.

### Vista 2 — Canal `"Artículos más vendidos"` (`best_sellers`, `layoutVariant="channel-light"`)
- Cabecera: izq `"Artículos más vendidos"`; der `"Filtrar por categoría"` + select `"Recomendado ⌄"` (`recommended | sales_desc | price_asc | rating_desc`).
- Grid de 5 columnas con paginación por cursor.
- **Anatomía completa de `ProductCard` de canal:**
  - Imagen `1:1` con tag opcional `"Anuncio"` y micro-badge `pack_badge` (`"2pcs"`, `"1 pza."`).
  - Hover en escritorio: marco elevado + pill **`Vista rápida`** en borde inferior de la imagen.
  - Fila 1: título 1 línea con ellipsis + badge inline rojo oscuro opcional (`"Oferta de temporada"`).
  - Fila 2: precio actual bold (naranja si tiene promo temporal) + precio tachado + llama naranja + prueba social + botón pill derecho `[🛒+]`.
  - Fila 3 (condicional): ranking en mayúsculas naranja (`"ARTÍCULO MÁS VENDIDO en ..."` / `"MEJOR CALIFICADO en ..."`) o urgencia (`"Solo hay 80"`, `"Quedan 4"`).
  - Fila 4: 5 estrellas + conteo de reseñas.
  - Fila 5 (condicional): `"Tienda con clientes frecuentes"` o badge púrpura `#6f3bc7` **`Vendedor estrella`**.

### Vista 3 — Canal `"5 estrellas"` (`top_rated`, `layoutVariant="channel-light"`)
- Chips horizontales con flecha `>`: `Recomendado` (activo), `Hogar y cocina`, `Ropa de mujer`, `Calzado de mujer`, `Joyería y accesorios`, `Ropa de hombre`, `Mujer curvy`, `Deporte y aire libre`, `Calzado de hombre`, `Teléfonos móviles y más`.
- Grid 5 columnas con variaciones de origen `Local`, `"Último día"`, `"Solo hay X"` / `"Quedan 1"`, `"Oferta de temporada"` y `"Tienda con clientes frecuentes"`.

### Vista 4 — Canal `"Lo nuevo"` (`new_in`, `layoutVariant="channel-light"`)
- Chips horizontales: `Todos` (activo), `Hogar y cocina`, `Joyería y accesorios`, `Ropa de hombre`, `Teléfonos móviles y más`, `Ropa de mujer`, `Deporte y aire libre`.
- **Hover enriquecido (CRÍTICO):** además de la pill **`Vista rápida`**, aparece un popover/tooltip flotante blanco con sombra sin *layout shift* mostrando **`short_description`** (6–7 líneas: material, ajuste, estilo, lavado/uso).
- **Variaciones nuevas:**
  - Prueba social dual (`social_proof_kind: Sales | Views`, ej. `"1 vistas"`, `"3 vistas"`, `"14 ventas"`).
  - Urgencia con micro-icono (`"Quedan 4"`, `"Solo hay 13"`).
  - Badge vendedor nuevo: brote verde + `"Comenzó a vender recientemente"`.
  - Línea de marca opcional: `"Marca: Veloza Basics"`.

### Vista 5 — Mega Menú `"Categorías"` (Overlay sobre navbar)
- Panel desplegable ancho sobre backdrop `rgba(0,0,0,0.50)`.
- Columna izquierda con **21 categorías padre** (ej. `Hogar y cocina`, `Ropa de mujer`, `Ropa de hombre`, `Calzado de mujer`, `Calzado de hombre`, `Tecnología`, `Teléfonos móviles y más`, `Belleza y cuidado personal`, `Joyería y accesorios`, `Deporte y aire libre`, `Juguetes y juegos`, `Automotriz`, `Electrodomésticos`, `Bolsos y equipaje`, `Mascotas`, `Oficina y papelería`, `Herramientas y mejoras`, `Bebé y maternidad`, `Salud y bienestar`, `Jardín y exteriores`, `Instrumentos musicales`).
- Área derecha con **20 subcategorías** circulares con thumbnail SVG y badge `HOT` (`is_hot: boolean`) cuando aplique.

### Vista 6 — Overlay de Buscador (`search`)
- Panel desplegable bajo la barra pill sobre backdrop `rgba(0,0,0,0.50)`.
- Sección **`Popular ahora`** con **10 chips `SearchTrend`** (incluyendo indicador de tendencia/fuego opcional).
- Autocompletado en vivo contra `GET /api/v1/search/suggest?q=` y resultados en `GET /api/v1/search?q=`.

### Vista 7 — Menú `"Ayuda"` y Protección Escrow
- Desplegable con **6 `HelpMenuItem`** (`Centro de ayuda`, `Estado de pedido y envío`, `Devoluciones y reembolsos`, `Protección Escrow Veloza Lab`, `Reportar mensaje sospechoso`, `Seguridad de cuenta`).
- Enlace directo al detalle de alerta anti-phishing genérica (sin nombres reales de transportadoras).

### Vista 8 — Carrito (`cart`, `layoutVariant="checkout-minimal"`)
- Header simplificado con candado verde `"Todos los datos están protegidos"`.
- Banner durazno `#fff4e8` con aviso de envío gratis / importe mínimo.
- Estado vacío con CTA de regreso + sección inferior `"Recomendaciones para ti"` alimentada por `GET /api/v1/cart/recommendations`.
- Estado con ítems: resumen de precios en `COP` enteros (`POST /api/v1/cart/quote`) y botón naranja `#fb7701` para iniciar checkout Escrow (`POST /api/v1/checkout/escrow` con `Idempotency-Key`).

### Vista 9 — Modal Login / Registro (`auth-modal`)
- Modal centrado sobre backdrop `rgba(0,0,0,0.60)`.
- **4 `AuthBenefit`** (ej. `Envío gratis en pedidos seleccionados`, `Devoluciones hasta 90 días`, `Custodia Escrow con PIN`, `Ajuste de precios 30 días`).
- Input de correo/teléfono sintético + botón CTA naranja `#fb7701` `"Continuar"`.

### Vista 10 — Reto Step-Up Auth (`step-up-auth`)
- Verificación adicional de seguridad alimentada por `POST /api/v1/auth/step-up/challenge` y `/verify`.
- Muestra `challenge_id` opaco, pregunta de verificación y **4 opciones enmascaradas 100% sintéticas ficticias** (ej. `"Calle Ficticia 101 # 20-30, Ciudad Alfa"`, `"Avenida Ejemplo 45 # 12-08, Sector Beta"`, `"Carrera Simulada 88 # 04-19, Zona Gamma"`, `"Transversal Prueba 14 # 33-52, Distrito Delta"`).
- Cero PII real. Respuesta neutra ante fallos y *rate limiting* por sesión/IP.
