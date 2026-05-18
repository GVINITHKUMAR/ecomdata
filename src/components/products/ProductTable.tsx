"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { deleteProduct } from "@/lib/firestore/products";
import type { Product } from "@/types";

interface ProductTableProps {
  products: Product[];
  onRefresh: () => void;
}

export function ProductTable({ products, onRefresh }: ProductTableProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    setDeletingId(id);
    try {
      await deleteProduct(id);
      onRefresh();
    } catch {
      alert("Failed to delete product.");
    } finally {
      setDeletingId(null);
    }
  };

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 py-16 text-center">
        <p className="text-slate-500">No products yet.</p>
        <p className="mt-1 text-sm text-slate-400">
          Add your first product to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50">
          <tr>
            <th className="px-4 py-3 font-semibold text-slate-700">Name</th>
            <th className="px-4 py-3 font-semibold text-slate-700">Category</th>
            <th className="px-4 py-3 font-semibold text-slate-700">Price</th>
            <th className="px-4 py-3 font-semibold text-slate-700">Stock</th>
            <th className="px-4 py-3 font-semibold text-slate-700">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-slate-50">
              <td className="px-4 py-3">
                <p className="font-medium text-slate-900">{product.name}</p>
                <p className="text-xs text-slate-400 line-clamp-1">
                  {product.description}
                </p>
              </td>
              <td className="px-4 py-3">
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700">
                  {product.category}
                </span>
              </td>
              <td className="px-4 py-3 font-medium text-slate-900">
                ${product.price.toFixed(2)}
              </td>
              <td className="px-4 py-3 text-slate-600">{product.stock}</td>
              <td className="px-4 py-3">
                <Button
                  variant="danger"
                  size="sm"
                  isLoading={deletingId === product.id}
                  onClick={() => handleDelete(product.id)}
                >
                  Delete
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
