import type {
  AuthBenefit,
  AuthSession,
  BootstrapPayload,
  CartItem,
  CatalogQuery,
  CategoryNode,
  ProductSummary,
} from './types';

export interface BootstrapRepository {
  get_bootstrap(): Promise<BootstrapPayload>;
}

export interface CatalogRepository {
  list_products(query: CatalogQuery): Promise<ProductSummary[]>;
  list_categories(): Promise<CategoryNode[]>;
  get_product_by_slug(slug: string): Promise<ProductSummary | null>;
}

export interface CartRepository {
  get_items(): Promise<CartItem[]>;
  add_item(product_id: string, quantity: number): Promise<CartItem[]>;
  update_quantity(product_id: string, quantity: number): Promise<CartItem[]>;
  remove_item(product_id: string): Promise<CartItem[]>;
}

export interface AuthRepository {
  get_session(): Promise<AuthSession | null>;
  get_benefits(): Promise<AuthBenefit[]>;
  sign_in(email: string): Promise<AuthSession>;
  sign_out(): Promise<void>;
}
