"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { OrderStatus } from "@/lib/types";

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "EN_ATTENTE_PAIEMENT", label: "En attente de paiement" },
  { value: "PAYEE", label: "Payée" },
  { value: "EN_PREPARATION", label: "En préparation" },
  { value: "EXPEDIEE", label: "Expédiée" },
  { value: "LIVREE", label: "Livrée" },
  { value: "ANNULEE", label: "Annulée" },
];

export default function OrderStatusControl({
  orderId,
  currentStatus,
}: {
  orderId: number;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [saving, setSaving] = useState(false);

  async function handleChange(newStatus: OrderStatus) {
    setSaving(true);
    setStatus(newStatus);
    await fetch(`/api/orders/${orderId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    setSaving(false);
    router.refresh();
  }

  return (
    <div>
      <label className="text-sm font-medium">Statut de la commande</label>
      <select
        value={status}
        onChange={(e) => handleChange(e.target.value as OrderStatus)}
        disabled={saving}
        className="mt-1 w-full rounded-lg border border-line px-3 py-2 focus:border-emerald focus:outline-none"
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {status === "PAYEE" && (
        <p className="mt-2 text-xs text-emerald-deep">
          Les liens de téléchargement des fichiers PDF deviennent actifs pour le client.
        </p>
      )}
    </div>
  );
}
