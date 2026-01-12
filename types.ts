
export type DiscountType = 'percentage' | 'fixed';
export type DiscountStatus = 'applied' | 'pending' | 'payment';

export interface DiscountStep {
  amount: number;
  status: DiscountStatus;
}

export interface Discount {
  id: string;
  type: DiscountType;
  status: DiscountStatus; // Estado global o del primer tramo
  amount: number; // Monto efectivo total calculado
  steps?: DiscountStep[]; // Tramos individuales con su propio estado
  isCumulative: boolean;
  description: string;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  discounts: Discount[];
}

export interface Category {
  id: string;
  name: string;
  products: Product[];
  discounts: Discount[];
}

export interface Brand {
  id: string;
  name: string;
  categories: Category[];
  products: Product[];
  discounts: Discount[];
}

export interface Company {
  id: string;
  name: string;
  brands: Brand[];
}

export type HierarchyLevel = 'company' | 'brand' | 'category' | 'product';
