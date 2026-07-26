"use client";

import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { Product } from "@/lib/types";

export default function AddToCartButton({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const outOfStock = product.type === "PHYSIQUE" && product.stock !== null && product.stock <= 0;

  function handleAdd() {
    if (outOfStock) return;
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      type: product.type,
      quantity: 1,
      imageUrl: product.image_url,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  if (outOfStock) {
    return (
      <span className="rounded-full bg-ink/10 px-3 py-1.5 text-xs font-medium text-ink/50">
        Rupture de stock
      </span>
    );
  }

  return (
    <button
      onClick={handleAdd}
      className={`rounded-full bg-ink font-semibold text-paper transition-colors hover:bg-emerald-deep ${
        compact ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
      }`}
    >
      {added ? "Ajouté ✓" : "Ajouter au panier"}
    </button>
  );
}
