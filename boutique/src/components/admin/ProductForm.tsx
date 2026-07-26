"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Product } from "@/lib/types";

export default function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const isEdit = !!product;

  const [name, setName] = useState(product?.name || "");
  const [description, setDescription] = useState(product?.description || "");
  const [price, setPrice] = useState(product?.price?.toString() || "");
  const [type, setType] = useState<"PHYSIQUE" | "NUMERIQUE">(product?.type || "PHYSIQUE");
  const [category, setCategory] = useState(product?.category || "Divers");
  const [stock, setStock] = useState(product?.stock?.toString() || "10");
  const [imageUrl, setImageUrl] = useState<string | null>(product?.image_url || null);
  const [pdfPath, setPdfPath] = useState<string | null>(product?.pdf_path || null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "image");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Échec de l'envoi de l'image");
      setImageUrl(data.image_url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'envoi de l'image");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handlePdfChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "pdf");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Échec de l'envoi du PDF");
      setPdfPath(data.pdf_path);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'envoi du PDF");
    } finally {
      setUploadingPdf(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name || !price) {
      setError("Le nom et le prix sont obligatoires.");
      return;
    }
    if (type === "NUMERIQUE" && !pdfPath) {
      setError("Merci d'associer un fichier PDF à ce produit numérique.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name,
        description,
        price: Number(price),
        type,
        category,
        stock: type === "PHYSIQUE" ? Number(stock) : null,
        image_url: imageUrl,
        pdf_path: type === "NUMERIQUE" ? pdfPath : null,
      };

      const res = await fetch(isEdit ? `/api/products/${product!.id}` : "/api/products", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erreur lors de l'enregistrement");
        setSaving(false);
        return;
      }
      router.push("/admin/produits");
      router.refresh();
    } catch {
      setError("Erreur de connexion au serveur");
      setSaving(false);
    }
  }

  async function handleDeactivate() {
    if (!product) return;
    if (!confirm("Retirer ce produit du catalogue ?")) return;
    await fetch(`/api/products/${product.id}`, { method: "DELETE" });
    router.push("/admin/produits");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <div className="rounded-2xl border border-line bg-paper-raised p-6">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setType("PHYSIQUE")}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
              type === "PHYSIQUE" ? "border-emerald bg-emerald text-paper" : "border-line"
            }`}
          >
            Produit physique
          </button>
          <button
            type="button"
            onClick={() => setType("NUMERIQUE")}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
              type === "NUMERIQUE" ? "border-emerald bg-emerald text-paper" : "border-line"
            }`}
          >
            Fichier PDF
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label className="text-sm font-medium">Nom du produit</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-line px-3 py-2 focus:border-emerald focus:outline-none"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="mt-1 w-full rounded-lg border border-line px-3 py-2 focus:border-emerald focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Prix (FCFA)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 focus:border-emerald focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Catégorie</label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 focus:border-emerald focus:outline-none"
              />
            </div>
          </div>
          {type === "PHYSIQUE" && (
            <div>
              <label className="text-sm font-medium">Stock disponible</label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="mt-1 w-full rounded-lg border border-line px-3 py-2 focus:border-emerald focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="text-sm font-medium">Image du produit</label>
            <input type="file" accept="image/*" onChange={handleImageChange} className="mt-1 text-sm" />
            {uploadingImage && <p className="text-xs text-ink/50">Envoi en cours...</p>}
            {imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageUrl} alt="Aperçu" className="mt-2 h-24 w-24 rounded-lg object-cover" />
            )}
          </div>

          {type === "NUMERIQUE" && (
            <div>
              <label className="text-sm font-medium">Fichier PDF</label>
              <input type="file" accept="application/pdf" onChange={handlePdfChange} className="mt-1 text-sm" />
              {uploadingPdf && <p className="text-xs text-ink/50">Envoi en cours...</p>}
              {pdfPath && <p className="mt-1 text-xs text-emerald-deep">Fichier associé ✓</p>}
            </div>
          )}
        </div>
      </div>

      {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-amber px-6 py-2.5 font-semibold text-ink disabled:opacity-60"
        >
          {saving ? "Enregistrement..." : isEdit ? "Enregistrer les modifications" : "Créer le produit"}
        </button>
        {isEdit && (
          <button
            type="button"
            onClick={handleDeactivate}
            className="rounded-full border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600"
          >
            Retirer du catalogue
          </button>
        )}
      </div>
    </form>
  );
}
