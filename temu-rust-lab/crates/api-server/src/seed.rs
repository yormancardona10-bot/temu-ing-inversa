use core_domain::{
    AuthBenefit, BootstrapPayload, CategoryNode, FlashDealInfo, HelpMenuItem, ProductSummary,
    RankingBadge, RankingKind, SearchTrend, SellerTier, ShippingOrigin, SocialProofKind,
    SubCategoryNode, TopPromoSlot, TrustAlert,
};

fn make_svg(id: &str, bg: &str, fg: &str, label: &str) -> String {
    format!(
        r##"<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" role="img" aria-label="{label}"><rect width="240" height="240" rx="16" fill="{bg}"/><circle cx="120" cy="102" r="48" fill="{fg}" opacity="0.18"/><rect x="78" y="68" width="84" height="68" rx="12" fill="{fg}" opacity="0.88"/><text x="120" y="182" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="{fg}">{id}</text></svg>"##
    )
}

pub fn build_bootstrap_payload() -> BootstrapPayload {
    let top_promo_slots = vec![
        TopPromoSlot {
            id: "slot-left".into(),
            position: "left".into(),
            title: "Envío gratis >".into(),
            subtitle: "Especial para ti".into(),
            icon_name: "truck".into(),
            highlight_color: Some("#9ef08a".into()),
            rotating_messages: vec!["Envío gratis > Especial para ti".into()],
        },
        TopPromoSlot {
            id: "slot-center".into(),
            position: "center".into(),
            title: "Devoluciones gratis".into(),
            subtitle: "Hasta 90 días*".into(),
            icon_name: "shield-check".into(),
            highlight_color: None,
            rotating_messages: vec![
                "Devoluciones gratis / Hasta 90 días*".into(),
                "Entrega garantizada / Reembolso por cualquier problema".into(),
                "Importe mínimo por pedido / Haz clic aquí para obtener más información".into(),
                "Ajuste de precios / En un plazo de 30 días".into(),
            ],
        },
        TopPromoSlot {
            id: "slot-right".into(),
            position: "right".into(),
            title: "Descarga la app de Veloza Lab".into(),
            subtitle: "Compras con custodia Escrow".into(),
            icon_name: "smartphone".into(),
            highlight_color: None,
            rotating_messages: vec!["Descarga la app de Veloza Lab".into()],
        },
    ];

    let trust_alert = TrustAlert {
        headline: "¿Por qué elegir Veloza Lab?".into(),
        badges: vec![
            "Privacidad segura".into(),
            "Pagos seguros".into(),
            "Entrega garantizada >".into(),
        ],
        phishing_warning: "Cuidado con mensajes que simulan ser de una empresa de mensajería y te piden pagos adicionales.".into(),
        cta_label: "Ver >".into(),
    };

    let parent_defs: [(&str, &str, bool); 21] = [
        ("hogar-y-cocina", "Hogar y cocina", true),
        ("ropa-de-mujer", "Ropa de mujer", true),
        ("ropa-de-hombre", "Ropa de hombre", false),
        ("calzado-de-mujer", "Calzado de mujer", true),
        ("calzado-de-hombre", "Calzado de hombre", false),
        ("tecnologia", "Tecnología", true),
        ("telefonos-moviles-y-mas", "Teléfonos móviles y más", true),
        ("belleza-y-cuidado-personal", "Belleza y cuidado personal", true),
        ("joyeria-y-accesorios", "Joyería y accesorios", false),
        ("deporte-y-aire-libre", "Deporte y aire libre", false),
        ("juguetes-y-juegos", "Juguetes y juegos", true),
        ("automotriz", "Automotriz", false),
        ("electrodomesticos", "Electrodomésticos", false),
        ("bolsos-y-equipaje", "Bolsos y equipaje", true),
        ("mascotas", "Mascotas", false),
        ("oficina-y-papeleria", "Oficina y papelería", false),
        ("herramientas-y-mejoras", "Herramientas y mejoras", false),
        ("bebe-y-maternidad", "Bebé y maternidad", false),
        ("salud-y-bienestar", "Salud y bienestar", false),
        ("jardin-y-exteriores", "Jardín y exteriores", false),
        ("instrumentos-musicales", "Instrumentos musicales", false),
    ];

    let sub_defs: [(&str, &str, &str, bool); 20] = [
        ("hogar-inteligente", "Hogar inteligente", "hogar-y-cocina", true),
        ("organizadores-cocina", "Organizadores de cocina", "hogar-y-cocina", true),
        ("lenceria-y-pijamas", "Lencería y pijamas de mujer", "ropa-de-mujer", true),
        ("ropa-de-playa", "Ropa de playa", "ropa-de-mujer", false),
        ("mujer-curvy", "Mujer curvy", "ropa-de-mujer", false),
        ("camisetas-basicas", "Camisetas básicas", "ropa-de-hombre", false),
        ("tenis-urbanos", "Tenis urbanos", "calzado-de-mujer", true),
        ("calzado-de-ninos", "Calzado de niños", "calzado-de-hombre", false),
        ("auriculares-inalambricos", "Auriculares inalámbricos", "tecnologia", true),
        ("iluminacion-led", "Iluminación LED", "tecnologia", true),
        ("fundas-y-soportes", "Fundas y soportes", "telefonos-moviles-y-mas", false),
        ("cuidado-facial", "Cuidado facial", "belleza-y-cuidado-personal", true),
        ("brochas-y-espejos", "Brochas y espejos", "belleza-y-cuidado-personal", false),
        ("relojes-minimalistas", "Relojes minimalistas", "joyeria-y-accesorios", false),
        ("fitness-en-casa", "Fitness en casa", "deporte-y-aire-libre", true),
        ("didacticos-infantiles", "Didácticos infantiles", "juguetes-y-juegos", true),
        ("accesorios-cabina", "Accesorios de cabina", "automotriz", false),
        ("cafeteras-portatiles", "Cafeteras portátiles", "electrodomesticos", true),
        ("mochilas-antirrobo", "Mochilas antirrobo", "bolsos-y-equipaje", true),
        ("juguetes-mascotas", "Juguetes para mascotas", "mascotas", false),
    ];

    let categories = parent_defs
        .iter()
        .enumerate()
        .map(|(idx, (slug, name, is_hot))| {
            let subcategories = sub_defs
                .iter()
                .enumerate()
                .filter(|(_, (_, _, parent_slug, _))| parent_slug == slug)
                .map(|(sidx, (sslug, sname, _, shot))| SubCategoryNode {
                    id: format!("subcat-{}", sidx + 1),
                    slug: (*sslug).into(),
                    name: (*sname).into(),
                    is_hot: *shot,
                    thumb_svg_id: format!("svg-subcat-{}", sidx + 1),
                })
                .collect();

            CategoryNode {
                id: format!("cat-{}", idx + 1),
                slug: (*slug).into(),
                name: (*name).into(),
                is_hot: *is_hot,
                thumb_svg_id: format!("svg-cat-{}", idx + 1),
                subcategories,
            }
        })
        .collect();

    let search_trends = [
        ("audífonos bluetooth", true),
        ("organizador de cocina", true),
        ("mochila impermeable", true),
        ("lámpara led recargable", false),
        ("set de brochas", false),
        ("botella térmica 1L", true),
        ("soporte celular escritorio", false),
        ("tenis deportivos", false),
        ("cafetera portátil", true),
        ("juguetes didácticos", false),
    ]
    .iter()
    .enumerate()
    .map(|(i, (label, is_hot))| SearchTrend {
        id: format!("trend-{}", i + 1),
        label: (*label).into(),
        is_hot: *is_hot,
    })
    .collect();

    let help_items = vec![
        HelpMenuItem {
            id: "help-1".into(),
            title: "Centro de ayuda".into(),
            description: "Guías de compra, seguimiento y preguntas frecuentes".into(),
            action_route: "/help/center".into(),
        },
        HelpMenuItem {
            id: "help-2".into(),
            title: "Estado de pedido y envío".into(),
            description: "Consulta tiempos estimados y cobertura nacional".into(),
            action_route: "/help/orders".into(),
        },
        HelpMenuItem {
            id: "help-3".into(),
            title: "Devoluciones y reembolsos".into(),
            description: "Ventana de devolución gratuita de hasta 90 días".into(),
            action_route: "/help/returns".into(),
        },
        HelpMenuItem {
            id: "help-4".into(),
            title: "Protección Escrow Veloza Lab".into(),
            description: "Tu dinero permanece en custodia hasta confirmar entrega con PIN".into(),
            action_route: "/help/escrow".into(),
        },
        HelpMenuItem {
            id: "help-5".into(),
            title: "Reportar mensaje sospechoso".into(),
            description: "Aprende a identificar suplantaciones de una empresa de mensajería".into(),
            action_route: "/help/anti-phishing".into(),
        },
        HelpMenuItem {
            id: "help-6".into(),
            title: "Seguridad de cuenta".into(),
            description: "Verificación adicional y buenas prácticas de acceso".into(),
            action_route: "/help/security".into(),
        },
    ];

    let auth_benefits = vec![
        AuthBenefit {
            id: "ben-1".into(),
            title: "Envío gratis".into(),
            subtitle: "En pedidos desde $99.900 COP".into(),
            icon_name: "truck".into(),
        },
        AuthBenefit {
            id: "ben-2".into(),
            title: "Devoluciones 90 días".into(),
            subtitle: "Sin complicaciones en tu primera devolución".into(),
            icon_name: "rotate-ccw".into(),
        },
        AuthBenefit {
            id: "ben-3".into(),
            title: "Custodia Escrow con PIN".into(),
            subtitle: "Liberación segura al recibir tu paquete".into(),
            icon_name: "lock".into(),
        },
        AuthBenefit {
            id: "ben-4".into(),
            title: "Ajuste de precios".into(),
            subtitle: "Reembolso de diferencia dentro de 30 días".into(),
            icon_name: "badge-percent".into(),
        },
    ];

    BootstrapPayload {
        brand_name: "Veloza Lab".into(),
        top_promo_slots,
        trust_alert,
        categories,
        search_trends,
        help_items,
        auth_benefits,
        search_placeholder: "juguetes infantiles".into(),
    }
}

pub fn generate_seed_products() -> Vec<ProductSummary> {
    let templates: [(&str, &str, &str, i64, &str, &str); 20] = [
        ("Organizador modular apilable de cocina", "hogar-y-cocina", "Veloza Hogar", 34_900, "#fff4e8", "#e85a0c"),
        ("Mochila urbana antirrobo impermeable 20L", "bolsos-y-equipaje", "Veloza Basics", 70_787, "#eef6f0", "#0f873d"),
        ("Auriculares inalámbricos TWS cancelación pasiva", "tecnologia", "Veloza Tech", 58_400, "#f2efff", "#6f3bc7"),
        ("Lámpara LED de escritorio recargable táctil", "hogar-y-cocina", "Veloza Hogar", 42_500, "#fff8eb", "#fb7701"),
        ("Set de 12 brochas profesionales con estuche", "belleza-y-cuidado-personal", "Veloza Basics", 28_900, "#fdf2f4", "#e02e24"),
        ("Camiseta oversize algodón peinado 240g", "ropa-de-hombre", "Veloza Basics", 39_900, "#f5f5f5", "#1a1a1a"),
        ("Pijama satinada de dos piezas manga corta", "ropa-de-mujer", "Veloza Basics", 54_200, "#faf3ff", "#6f3bc7"),
        ("Tenis deportivos ligeros suela EVA", "calzado-de-mujer", "Veloza Basics", 89_500, "#eef6f0", "#0aa450"),
        ("Soporte metálico plegable para celular y tablet", "telefonos-moviles-y-mas", "Veloza Tech", 19_900, "#f5f5f5", "#333333"),
        ("Botella térmica acero inoxidable 1000 ml", "deporte-y-aire-libre", "Veloza Hogar", 46_800, "#fff4e8", "#fb7701"),
        ("Set bloques magnéticos didácticos 48 piezas", "juguetes-y-juegos", "Veloza Basics", 64_900, "#fff0f0", "#e02e24"),
        ("Aspiradora portátil inalámbrica para cabina", "automotriz", "Veloza Tech", 79_900, "#f0f4ff", "#1a1a1a"),
        ("Cafetera portátil de presión manual USB-C", "electrodomesticos", "Veloza Hogar", 112_000, "#faf7f1", "#6b4c35"),
        ("Collar minimalista acero inoxidable baño dorado", "joyeria-y-accesorios", "Veloza Basics", 24_500, "#fff9ec", "#b47b00"),
        ("Banda elástica de resistencia 5 niveles", "deporte-y-aire-libre", "Veloza Basics", 31_400, "#eef6f0", "#0f873d"),
        ("Juguete mordedor interactivo para perro", "mascotas", "Veloza Hogar", 18_700, "#fff4e8", "#e85a0c"),
        ("Cuaderno punteado pasta dura A5 160 hojas", "oficina-y-papeleria", "Veloza Basics", 22_900, "#f5f5f5", "#1a1a1a"),
        ("Juego de destornilladores precisión 24 en 1", "herramientas-y-mejoras", "Veloza Tech", 36_500, "#f0f4f8", "#0c5c30"),
        ("Mochila pañalera térmica multi-compartimento", "bebe-y-maternidad", "Veloza Hogar", 94_000, "#fdf6f0", "#e85a0c"),
        ("Regadera de acero cuello largo 1.2L", "jardin-y-exteriores", "Veloza Hogar", 49_900, "#eef6f0", "#0aa450"),
    ];

    let mut out = Vec::with_capacity(200);
    for i in 0..200usize {
        let (base_title, cat_slug, brand, base_price, bg, fg) = templates[i % templates.len()];
        let variant_num = (i / templates.len()) + 1;
        let price_cop = base_price + ((i as i64 % 7) * 1_500);
        let has_discount = i % 3 != 0;
        let discount_pct = if has_discount { Some(((i % 5) as u8 * 8) + 15) } else { None };
        let original_price_cop = discount_pct.map(|d| (price_cop * 100) / (100 - i64::from(d)));

        let is_new_channel = i % 4 == 3;
        let social_proof_kind = if is_new_channel && i % 8 == 7 {
            SocialProofKind::Views
        } else {
            SocialProofKind::Sales
        };
        let social_proof_count = if social_proof_kind == SocialProofKind::Views {
            ((i % 25) + 1) as u64
        } else {
            ((i * 137) % 18_500 + 12) as u64
        };

        let seller_tier = match i % 5 {
            0 => Some(SellerTier::StarSeller),
            1 | 2 => Some(SellerTier::RepeatCustomers),
            3 if is_new_channel => Some(SellerTier::NewSeller),
            _ => None,
        };

        let shipping_origin = if i % 4 == 0 {
            ShippingOrigin::Local
        } else {
            ShippingOrigin::Standard
        };

        let ranking_badge = if i % 9 == 0 {
            Some(RankingBadge {
                kind: RankingKind::BestSeller,
                category_label: cat_slug.replace('-', " "),
            })
        } else if i % 9 == 4 {
            Some(RankingBadge {
                kind: RankingKind::TopRated,
                category_label: cat_slug.replace('-', " "),
            })
        } else {
            None
        };

        let flash_deal = if i % 10 == 0 {
            Some(FlashDealInfo {
                ends_at_unix: 1_767_225_600,
                discount_label: format!("-{}% últimos 2 días", discount_pct.unwrap_or(35)),
                progress_pct: 65 + ((i % 30) as u8),
            })
        } else {
            None
        };

        let stock_remaining = Some(((i * 7) % 75 + 2) as u32);
        let stock_urgency_label = stock_remaining.and_then(|s| {
            if s <= 5 {
                Some(format!("Quedan {s}"))
            } else if s <= 20 {
                Some(format!("Solo hay {s}"))
            } else {
                None
            }
        });

        let id = format!("prod-{:03}", i + 1);
        let slug = format!("{}-{:03}", cat_slug, i + 1);
        let title = format!("{base_title} · Edición {variant_num}");
        let short_description = format!(
            "Material resistente de uso diario seleccionado para {brand}.\n\
             Diseño ergonómico con acabado limpio y empaque protegido.\n\
             Apto para uso continuo en hogar, oficina o desplazamiento.\n\
             Fácil limpieza con paño húmedo; evitar abrasivos fuertes.\n\
             Despacho verificado bajo custodia Escrow Veloza Lab.\n\
             Incluye garantía de devolución gratuita de hasta 90 días."
        );
        let image_svg_id = format!("svg-{id}");
        let inline_svg = Some(make_svg(&id, bg, fg, &title));

        out.push(ProductSummary {
            id,
            slug,
            title,
            short_description,
            price_cop,
            original_price_cop,
            discount_pct,
            social_proof_count,
            social_proof_kind,
            rating_x10: Some(43 + (i % 8) as u8),
            reviews_count: ((i * 29) % 2_400 + 3) as u32,
            stock_remaining,
            stock_urgency_label,
            is_ad: i % 11 == 0,
            brand_name: Some(brand.into()),
            pack_badge: if i % 6 == 0 { Some("2pcs".into()) } else { None },
            promo_tag: if i % 5 == 0 { Some("Oferta de temporada".into()) } else { None },
            ranking_badge,
            seller_tier,
            shipping_origin,
            flash_deal,
            category_slug: cat_slug.into(),
            image_svg_id,
            inline_svg,
        });
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn seed_has_exact_counts() {
        let bootstrap = build_bootstrap_payload();
        assert_eq!(bootstrap.categories.len(), 21);
        let sub_count: usize = bootstrap.categories.iter().map(|c| c.subcategories.len()).sum();
        assert_eq!(sub_count, 20);
        assert_eq!(bootstrap.search_trends.len(), 10);
        assert_eq!(bootstrap.help_items.len(), 6);
        assert_eq!(bootstrap.auth_benefits.len(), 4);

        let products = generate_seed_products();
        assert_eq!(products.len(), 200);
        assert!(products.iter().all(|p| p.price_cop > 0));
    }
}
