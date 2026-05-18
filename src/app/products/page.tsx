"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProductTable } from "@/components/products/ProductTable";
import { FirebaseSetupAlert } from "@/components/firebase/FirebaseSetupAlert";
import { Button } from "@/components/ui/Button";
import { isFirebaseConfigured } from "@/lib/firebase";
import { getFirebaseSetupMessage } from "@/firebase/config";
import { getProducts } from "@/lib/firestore/products";
import type { Product } from "@/types";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const configured = isFirebaseConfigured();

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    if (!isFirebaseConfigured()) {
      setError(getFirebaseSetupMessage() ?? "Firebase is not configured.");
      setLoading(false);
      return;
    }

    try {
      const data = await getProducts();
      setProducts(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load products from Firestore."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <div>
      <PageHeader
        title="Products"
        description="Manage your product catalog stored in Firestore"
        action={
          configured ? (
            <Link href="/products/new">
              <Button>Add Product</Button>
            </Link>
          ) : undefined
        }
      />

      <FirebaseSetupAlert />

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <p className="font-medium">Could not load products</p>
          <p className="mt-1">{error}</p>
          {!configured && (
            <p className="mt-2 text-xs">
              After updating{" "}
              <code className="rounded bg-red-100 px-1">.env.local</code>, run{" "}
              <code className="rounded bg-red-100 px-1">Ctrl+C</code> then{" "}
              <code className="rounded bg-red-100 px-1">npm run dev</code>
            </p>
          )}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading products...</p>
      ) : configured && !error ? (
        <ProductTable products={products} onRefresh={loadProducts} />
      ) : null}
    </div>
  );
}
