"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { MonthlySales } from "@/types";

interface MonthlySalesChartProps {
  data: MonthlySales[];
}

export function MonthlySalesChart({ data }: MonthlySalesChartProps) {
  if (data.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-slate-400">
        No sales data yet. Complete some orders to see the chart.
      </p>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
        <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
        <Tooltip
          contentStyle={{
            borderRadius: "8px",
            border: "1px solid #e2e8f0",
            fontSize: "13px",
          }}
          formatter={(value: number, name: string) => [
            name === "revenue" ? `$${value.toFixed(2)}` : value,
            name === "revenue" ? "Revenue" : "Orders",
          ]}
        />
        <Legend />
        <Bar dataKey="revenue" fill="#2563eb" name="Revenue ($)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="orders" fill="#93c5fd" name="Orders" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
