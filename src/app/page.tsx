"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/analytics/StatCard";
import { Button } from "@/components/ui/Button";
import { getProducts } from "@/lib/firestore/products";
import { getOrders } from "@/lib/firestore/orders";
import { buildAnalyticsSummary } from "@/lib/analytics";

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    averageOrderValue: 0,
  });

  useEffect(() => {
    async function load() {
      try {
        const [products, orders] = await Promise.all([
          getProducts(),
          getOrders(),
        ]);
        setStats(buildAnalyticsSummary(products, orders));
      } catch {
        console.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Overview of your ecommerce data engineering platform"
        action={
          <Link href="/analytics">
            <Button variant="secondary">View Analytics</Button>
          </Link>
        }
      />

      {loading ? (
        <p className="text-slate-500">Loading dashboard...</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Revenue"
              value={`$${stats.totalRevenue.toFixed(2)}`}
              subtitle="From completed orders"
              icon="💰"
            />
            <StatCard
              title="Total Orders"
              value={stats.totalOrders}
              subtitle="All order statuses"
              icon="🛒"
            />
            <StatCard
              title="Products"
              value={stats.totalProducts}
              subtitle="In catalog"
              icon="📦"
            />
            <StatCard
              title="Avg Order Value"
              value={`$${stats.averageOrderValue.toFixed(2)}`}
              subtitle="Completed orders only"
              icon="📊"
            />
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <Link
              href="/products/new"
              className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="text-2xl">➕</span>
              <h3 className="mt-3 font-semibold text-slate-900 group-hover:text-brand-600">
                Add Product
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Add new items to your Firestore catalog
              </p>
            </Link>
            <Link
              href="/orders/new"
              className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="text-2xl">📝</span>
              <h3 className="mt-3 font-semibold text-slate-900 group-hover:text-brand-600">
                Create Order
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Record customer orders and track revenue
              </p>
            </Link>
            <Link
              href="/analytics"
              className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="text-2xl">📈</span>
              <h3 className="mt-3 font-semibold text-slate-900 group-hover:text-brand-600">
                Run Analytics
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                View charts and category distribution
              </p>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
