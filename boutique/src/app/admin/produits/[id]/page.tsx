export const dynamic = "force-dynamic";

import { sql, ensureSchema } from "@/lib/db";
import { Product } from "@/lib/types";
import ProductForm from "@/components/admin/ProductForm";
import { notFound } from "next/navigation";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await ensureSchema();
  const { id } = await params;
  const rows = await sql`SELECT * FROM products WHERE id = ${id}`;
  const product = rows[0] as unknown as Product | undefined;
  if (!product) notFound();

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Modifier « {product.name} »</h1>
      <div className="mt-6">
        <ProductForm product={product} />
      </div>
    </div>
  );
}
