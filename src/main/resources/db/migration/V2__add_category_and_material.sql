-- =============================================
-- V2: Product Categories & Material
-- =============================================

CREATE TABLE categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

ALTER TABLE product_models
    ADD COLUMN category_id BIGINT REFERENCES categories(id),
    ADD COLUMN material VARCHAR(150);

CREATE INDEX idx_product_models_category_id ON product_models(category_id);
