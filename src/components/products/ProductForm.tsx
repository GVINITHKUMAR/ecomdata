"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { addProduct } from "@/lib/firestore/products";
import type { ProductFormData } from "@/types";

const CATEGORIES = [
  { value: "Electronics", label: "Electronics" },
  { value: "Clothing", label: "Clothing" },
  { value: "Home", label: "Home & Garden" },
  { value: "Sports", label: "Sports" },
  { value: "Books", label: "Books" },
  { value: "Other", label: "Other" },
];

const initialForm: ProductFormData = {
  name: "",
  description: "",
  price: 0,
  category: "Electronics",
  stock: 0,
};

export function ProductForm() {
  const router = useRouter();
  const [form, setForm] = useState<ProductFormData>(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        name === "price" || name === "stock" ? Number(value) || 0 : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.name.trim()) {
      setError("Product name is required.");
      return;
    }
    if (form.price <= 0) {
      setError("Price must be greater than 0.");
      return;
    }

    setLoading(true);
    try {
      await addProduct(form);
      router.push("/products");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to add product. Check Firebase config."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-5">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Input
        label="Product Name"
        name="name"
        value={form.name}
        onChange={handleChange}
        placeholder="e.g. Wireless Headphones"
        required
      />

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows={3}
          placeholder="Product description..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          label="Price ($)"
          name="price"
          type="number"
          min="0"
          step="0.01"
          value={form.price || ""}
          onChange={handleChange}
          required
        />
        <Input
          label="Stock"
          name="stock"
          type="number"
          min="0"
          value={form.stock || ""}
          onChange={handleChange}
          required
        />
      </div>

      <Select
        label="Category"
        name="category"
        value={form.category}
        onChange={handleChange}
        options={CATEGORIES}
      />

      <div className="flex gap-3 pt-2">
        <Button type="submit" isLoading={loading}>
          Add Product
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.push("/products")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
