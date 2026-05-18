"use client";

import type { Order } from "@/types";

interface OrderTableProps {
  orders: Order[];
  totalRevenue: number;
}

const statusStyles: Record<Order["status"], string> = {
  pending: "bg-yellow-50 text-yellow-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

export function OrderTable({ orders, totalRevenue }: OrderTableProps) {
  if (orders.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-16 text-center">
        <p className="text-slate-500">No orders yet.</p>
        <p className="mt-1 text-sm text-slate-400">
          Create your first order to track revenue.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-brand-200 bg-brand-50 px-6 py-4">
        <p className="text-sm font-medium text-brand-700">
          Total Revenue (Completed Orders)
        </p>
        <p className="text-3xl font-bold text-brand-900">
          ${totalRevenue.toFixed(2)}
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-4 py-3 font-semibold text-slate-700">Customer</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Items</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Total</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Status</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((order) => (
              <tr key={order.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">
                    {order.customerName}
                  </p>
                  <p className="text-xs text-slate-400">
                    {order.customerEmail}
                  </p>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {order.items.map((i) => (
                    <span key={i.productId} className="block text-xs">
                      {i.productName} × {i.quantity}
                    </span>
                  ))}
                </td>
                <td className="px-4 py-3 font-medium text-slate-900">
                  ${order.totalAmount.toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[order.status]}`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString()
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
