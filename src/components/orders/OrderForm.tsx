"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { getProducts } from "@/lib/firestore/products";
import { createOrder } from "@/lib/firestore/orders";
import type { OrderFormData, OrderItem, Product } from "@/types";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export function OrderForm() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [status, setStatus] = useState<OrderFormData["status"]>("completed");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [items, setItems] = useState<OrderItem[]>([]);

  useEffect(() => {
    getProducts()
      .then(setProducts)
      .catch(() => setError("Failed to load products."));
  }, []);

  const productOptions = [
    { value: "", label: "Select a product..." },
    ...products.map((p) => ({
      value: p.id,
      label: `${p.name} — $${p.price.toFixed(2)}`,
    })),
  ];

  const addItem = () => {
    const product = products.find((p) => p.id === selectedProductId);
    if (!product) {
      setError("Please select a product.");
      return;
    }
    if (quantity < 1) {
      setError("Quantity must be at least 1.");
      return;
    }

    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          quantity,
          unitPrice: product.price,
        },
      ];
    });
    setSelectedProductId("");
    setQuantity(1);
    setError("");
  };

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const total = items.reduce(
    (sum, i) => sum + i.unitPrice * i.quantity,
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!customerName.trim() || !customerEmail.trim()) {
      setError("Customer name and email are required.");
      return;
    }
    if (items.length === 0) {
      setError("Add at least one item to the order.");
      return;
    }

    setLoading(true);
    try {
      await createOrder({
        customerName,
        customerEmail,
        items,
        status,
      });
      router.push("/orders");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create order."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-6">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Customer Name"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder="John Doe"
          required
        />
        <Input
          label="Customer Email"
          type="email"
          value={customerEmail}
          onChange={(e) => setCustomerEmail(e.target.value)}
          placeholder="john@example.com"
          required
        />
      </div>

      <Select
        label="Order Status"
        value={status}
        onChange={(e) =>
          setStatus(e.target.value as OrderFormData["status"])
        }
        options={STATUS_OPTIONS}
      />

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 text-sm font-semibold text-slate-700">
          Add Items
        </h3>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <Select
              label="Product"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              options={productOptions}
            />
          </div>
          <div className="w-full sm:w-28">
            <Input
              label="Qty"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value) || 1)}
            />
          </div>
          <Button type="button" variant="secondary" onClick={addItem}>
            Add Item
          </Button>
        </div>
      </div>

      {items.length > 0 && (
        <div className="rounded-xl border border-slate-200">
          <table className="w-full text-sm">
            <thead className="border-b bg-slate-50">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Product</th>
                <th className="px-4 py-2 text-left font-medium">Qty</th>
                <th className="px-4 py-2 text-left font-medium">Price</th>
                <th className="px-4 py-2 text-left font-medium">Subtotal</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.map((item) => (
                <tr key={item.productId}>
                  <td className="px-4 py-2">{item.productName}</td>
                  <td className="px-4 py-2">{item.quantity}</td>
                  <td className="px-4 py-2">${item.unitPrice.toFixed(2)}</td>
                  <td className="px-4 py-2 font-medium">
                    ${(item.unitPrice * item.quantity).toFixed(2)}
                  </td>
                  <td className="px-4 py-2">
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t bg-slate-50">
              <tr>
                <td colSpan={3} className="px-4 py-3 text-right font-semibold">
                  Total
                </td>
                <td className="px-4 py-3 font-bold text-brand-600">
                  ${total.toFixed(2)}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}

      <div className="flex gap-3">
        <Button type="submit" isLoading={loading}>
          Create Order
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push("/orders")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
