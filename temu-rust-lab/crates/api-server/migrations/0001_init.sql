CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    parent_id TEXT NULL REFERENCES categories(id),
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    is_hot BOOLEAN NOT NULL DEFAULT false,
    thumb_svg_id TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    short_description TEXT NOT NULL,
    price_cop BIGINT NOT NULL,
    original_price_cop BIGINT NULL,
    discount_pct SMALLINT NULL,
    social_proof_count BIGINT NOT NULL DEFAULT 0,
    social_proof_kind TEXT NOT NULL,
    rating_x10 SMALLINT NULL,
    reviews_count INT NOT NULL DEFAULT 0,
    stock_remaining INT NULL,
    stock_urgency_label TEXT NULL,
    is_ad BOOLEAN NOT NULL DEFAULT false,
    brand_name TEXT NULL,
    pack_badge TEXT NULL,
    promo_tag TEXT NULL,
    ranking_kind TEXT NULL,
    ranking_category TEXT NULL,
    seller_tier TEXT NULL,
    shipping_origin TEXT NOT NULL,
    flash_deal_ends_at BIGINT NULL,
    flash_deal_label TEXT NULL,
    flash_deal_progress SMALLINT NULL,
    category_slug TEXT NOT NULL,
    channel TEXT NOT NULL,
    image_svg_id TEXT NOT NULL,
    inline_svg TEXT NULL,
    search_tsv tsvector GENERATED ALWAYS AS (
        to_tsvector(
            'spanish',
            coalesce(title, '') || ' ' || coalesce(short_description, '') || ' ' || coalesce(category_slug, '')
        )
    ) STORED
);

CREATE INDEX IF NOT EXISTS idx_products_search_tsv ON products USING GIN (search_tsv);
CREATE INDEX IF NOT EXISTS idx_products_title_trgm ON products USING GIN (title gin_trgm_ops);

CREATE TABLE IF NOT EXISTS inventory_ledger (
    product_id TEXT PRIMARY KEY REFERENCES products(id),
    available_qty INT NOT NULL CHECK (available_qty >= 0),
    reserved_qty INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS escrow_orders (
    order_id TEXT PRIMARY KEY,
    idempotency_key TEXT UNIQUE NOT NULL,
    buyer_id TEXT NOT NULL,
    total_cop BIGINT NOT NULL,
    status TEXT NOT NULL,
    pin_hash_phc TEXT NOT NULL,
    failed_attempts SMALLINT NOT NULL DEFAULT 0,
    max_attempts SMALLINT NOT NULL DEFAULT 5,
    created_at_unix BIGINT NOT NULL,
    expires_at_unix BIGINT NOT NULL
);
