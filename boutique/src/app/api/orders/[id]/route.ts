import { NextRequest, NextResponse } from "next/server";
import { sql, ensureSchema } from "@/lib/db";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "@/lib/auth";

// GET /api/orders/:id -> détail d'une commande + ses articles (public, sert à la page de confirmation)
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureSchema();
  const { id } = await params;
  const [order] = await sql`SELECT * FROM orders WHERE id = ${id}`;
  if (!order) {
    return NextResponse.json({ error: "Commande introuvable" }, { status: 404 });
  }
  const items = await sql`SELECT * FROM order_items WHERE order_id = ${id}`;
  return NextResponse.json({ order, items });
}

// PUT /api/orders/:id -> mise à jour du statut (réservé admin)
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
  const { status } = await request.json();

  const validStatuses = [
    "EN_ATTENTE_PAIEMENT",
    "PAYEE",
    "EN_PREPARATION",
    "EXPEDIEE",
    "LIVREE",
    "ANNULEE",
  ];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
  }

  const [updated] = await sql`UPDATE orders SET status = ${status} WHERE id = ${id} RETURNING *`;
  return NextResponse.json({ order: updated });
}
