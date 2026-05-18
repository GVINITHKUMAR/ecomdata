"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { OrderTable } from "@/components/orders/OrderTable";
import { Button } from "@/components/ui/Button";
import { getOrders, calculateTotalRevenue } from "@/lib/firestore/orders";
import type { Order } from "@/types";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getOrders();
      setOrders(data);
    } catch {
      setError("Failed to load orders. Check your Firebase configuration.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const totalRevenue = calculateTotalRevenue(orders);

  return (
    <div>
      <PageHeader
        title="Orders"
        description="View orders and track total revenue from completed sales"
        action={
          <Link href="/orders/new">
            <Button>Create Order</Button>
          </Link>
        }
      />

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading orders...</p>
      ) : (
        <OrderTable orders={orders} totalRevenue={totalRevenue} />
      )}
    </div>
  );
}
