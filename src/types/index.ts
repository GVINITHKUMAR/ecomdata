export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  totalAmount: number;
  status: "pending" | "completed" | "cancelled";
  createdAt: string;
}

export interface AnalyticsSummary {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  averageOrderValue: number;
}

export interface MonthlySales {
  month: string;
  revenue: number;
  orders: number;
}

export interface CategoryStats {
  category: string;
  count: number;
  revenue: number;
}

export type ProductFormData = Omit<Product, "id" | "createdAt">;
export type OrderFormData = Omit<Order, "id" | "createdAt" | "totalAmount">;
