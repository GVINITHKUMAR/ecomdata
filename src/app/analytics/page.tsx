"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/analytics/StatCard";
import { MonthlySalesChart } from "@/components/analytics/MonthlySalesChart";
import { CategoryChart } from "@/components/analytics/CategoryChart";
import { Card } from "@/components/ui/Card";
import { getProducts } from "@/lib/firestore/products";
import { getOrders } from "@/lib/firestore/orders";
import {
  buildAnalyticsSummary,
  buildMonthlySales,
  buildCategoryStats,
} from "@/lib/analytics";
import type { AnalyticsSummary, CategoryStats, MonthlySales } from "@/types";

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<AnalyticsSummary>({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    averageOrderValue: 0,
  });
  const [monthlySales, setMonthlySales] = useState<MonthlySales[]>([]);
  const [categoryStats, setCategoryStats] = useState<CategoryStats[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const [products, orders] = await Promise.all([
          getProducts(),
          getOrders(),
        ]);
        setSummary(buildAnalyticsSummary(products, orders));
        setMonthlySales(buildMonthlySales(orders));
        setCategoryStats(buildCategoryStats(products, orders));
      } catch {
        console.error("Failed to load analytics");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return <p className="text-slate-500">Loading analytics...</p>;
  }

  return (
    <div>
      <PageHeader
        title="Analytics Dashboard"
        description="Revenue metrics, sales trends, and category distribution"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={`$${summary.totalRevenue.toFixed(2)}`}
          icon="💰"
        />
        <StatCard
          title="Total Orders"
          value={summary.totalOrders}
          icon="🛒"
        />
        <StatCard
          title="Products"
          value={summary.totalProducts}
          icon="📦"
        />
        <StatCard
          title="Avg Order Value"
          value={`$${summary.averageOrderValue.toFixed(2)}`}
          icon="📊"
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Monthly Sales" subtitle="Revenue and order count by month">
          <MonthlySalesChart data={monthlySales} />
        </Card>
        <Card
          title="Category Distribution"
          subtitle="Product count by category"
        >
          <CategoryChart data={categoryStats} />
        </Card>
      </div>

      <Card
        className="mt-6"
        title="Category Revenue"
        subtitle="Revenue breakdown by product category"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-2 font-medium">Category</th>
                <th className="pb-2 font-medium">Products</th>
                <th className="pb-2 font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {categoryStats.map((row) => (
                <tr key={row.category}>
                  <td className="py-2 font-medium text-slate-900">
                    {row.category}
                  </td>
                  <td className="py-2 text-slate-600">{row.count}</td>
                  <td className="py-2 font-medium text-brand-600">
                    ${row.revenue.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
