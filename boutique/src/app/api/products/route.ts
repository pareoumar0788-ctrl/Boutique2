import { NextRequest, NextResponse } from "next/server";
import { sql, ensureSchema } from "@/lib/db";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "@/lib/auth";

// GET /api/products -> liste publique des produits actifs (avec filtre catégorie optionnel)
export async function GET(request: NextRequest) {
  await ensureSchema();
  const category = request.nextUrl.searchParams.get("category");
  const products = category
    ? await sql`SELECT * FROM products WHERE active = true AND category = ${category} ORDER BY created_at DESC`
    : await sql`SELECT * FROM products WHERE active = true ORDER BY created_at DESC`;
  return NextResponse.json({ products });
}

// POST /api/products -> créer un produit (réservé admin)
export async function POST(request: NextRequest) {
  await ensureSchema();
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token || !(await verifyAdminToken(token))) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const body = await request.json();
  const { name, description, price, type, category, stock, image_url, pdf_path } = body;

  if (!name || !price || !type) {
    return NextResponse.json({ error: "Champs obligatoires manquants" }, { status: 400 });
  }
  if (type !== "PHYSIQUE" && type !== "NUMERIQUE") {
    return NextResponse.json({ error: "Type de produit invalide" }, { status: 400 });
  }

  const [created] = await sql`
    INSERT INTO products (name, description, price, type, category, stock, image_url, pdf_path)
    VALUES (
      ${name},
      ${description || ""},
      ${price},
      ${type},
      ${category || "Divers"},
      ${type === "PHYSIQUE" ? (stock ?? 0) : null},
      ${image_url || null},
      ${type === "NUMERIQUE" ? (pdf_path || null) : null}
    )
    RETURNING *
  `;

  return NextResponse.json({ product: created }, { status: 201 });
}
