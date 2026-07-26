import { NextRequest, NextResponse } from "next/server";
import { sql, ensureSchema } from "@/lib/db";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "@/lib/auth";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureSchema();
  const { id } = await params;
  const [product] = await sql`SELECT * FROM products WHERE id = ${id}`;
  if (!product) {
    return NextResponse.json({ error: "Produit introuvable" }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureSchema();
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token || !(await verifyAdminToken(token))) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { id } = await params;
  const body = await request.json();
  const { name, description, price, category, stock, image_url, pdf_path, active } = body;

  const [existing] = await sql`SELECT * FROM products WHERE id = ${id}`;
  if (!existing) {
    return NextResponse.json({ error: "Produit introuvable" }, { status: 404 });
  }

  const [updated] = await sql`
    UPDATE products SET
      name = ${name ?? existing.name},
      description = ${description ?? existing.description},
      price = ${price ?? existing.price},
      category = ${category ?? existing.category},
      stock = ${stock ?? null},
      image_url = ${image_url ?? existing.image_url},
      pdf_path = ${pdf_path ?? existing.pdf_path},
      active = ${active ?? existing.active}
    WHERE id = ${id}
    RETURNING *
  `;

  return NextResponse.json({ product: updated });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureSchema();
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token || !(await verifyAdminToken(token))) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const { id } = await params;
  // Suppression douce : on désactive plutôt que de supprimer (garde l'historique des commandes cohérent)
  await sql`UPDATE products SET active = false WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
