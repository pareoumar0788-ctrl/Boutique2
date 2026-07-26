export type ProductType = "PHYSIQUE" | "NUMERIQUE";

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  type: ProductType;
  category: string;
  stock: number | null;
  image_url: string | null;
  pdf_path: string | null;
  active: boolean;
  created_at: string;
}

export type OrderStatus =
  | "EN_ATTENTE_PAIEMENT"
  | "PAYEE"
  | "EN_PREPARATION"
  | "EXPEDIEE"
  | "LIVREE"
  | "ANNULEE";

export interface Order {
  id: number;
  customer_name: string;
  phone: string;
  email: string | null;
  has_physical: boolean;
  delivery_address: string | null;
  delivery_city: string | null;
  payment_method: string;
  payment_operator: string | null;
  status: OrderStatus;
  total_amount: number;
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  product_type: ProductType;
  unit_price: number;
  quantity: number;
  download_token: string | null;
}

export interface CartItem {
  productId: number;
  name: string;
  price: number;
  type: ProductType;
  quantity: number;
  imageUrl: string | null;
}
