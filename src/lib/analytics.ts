import type {
  AnalyticsSummary,
  CategoryStats,
  MonthlySales,
  Order,
  Product,
} from "@/types";

export function buildAnalyticsSummary(
  products: Product[],
  orders: Order[]
): AnalyticsSummary {
  const completedOrders = orders.filter((o) => o.status === "completed");
  const totalRevenue = completedOrders.reduce(
    (sum, o) => sum + o.totalAmount,
    0
  );

  return {
    totalRevenue,
    totalOrders: orders.length,
    totalProducts: products.length,
    averageOrderValue:
      completedOrders.length > 0
        ? totalRevenue / completedOrders.length
        : 0,
  };
}

export function buildMonthlySales(orders: Order[]): MonthlySales[] {
  const monthMap = new Map<string, { revenue: number; orders: number }>();

  orders
    .filter((o) => o.status === "completed")
    .forEach((order) => {
      const date = new Date(order.createdAt);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const existing = monthMap.get(key) ?? { revenue: 0, orders: 0 };
      monthMap.set(key, {
        revenue: existing.revenue + order.totalAmount,
        orders: existing.orders + 1,
      });
    });

  return Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      revenue: Math.round(data.revenue * 100) / 100,
      orders: data.orders,
    }));
}

export function buildCategoryStats(
  products: Product[],
  orders: Order[]
): CategoryStats[] {
  const productCategory = new Map(
    products.map((p) => [p.id, p.category])
  );

  const statsMap = new Map<string, { count: number; revenue: number }>();

  products.forEach((p) => {
    const existing = statsMap.get(p.category) ?? { count: 0, revenue: 0 };
    statsMap.set(p.category, { ...existing, count: existing.count + 1 });
  });

  orders
    .filter((o) => o.status === "completed")
    .forEach((order) => {
      order.items.forEach((item) => {
        const category =
          productCategory.get(item.productId) ?? "Uncategorized";
        const existing = statsMap.get(category) ?? {
          count: 0,
          revenue: 0,
        };
        statsMap.set(category, {
          count: existing.count,
          revenue:
            existing.revenue + item.unitPrice * item.quantity,
        });
      });
    });

  return Array.from(statsMap.entries()).map(([category, data]) => ({
    category,
    count: data.count,
    revenue: Math.round(data.revenue * 100) / 100,
  }));
}
