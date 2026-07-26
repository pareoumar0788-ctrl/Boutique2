import { NextRequest, NextResponse } from "next/server";
import { sql, ensureSchema } from "@/lib/db";
import { getSignedPdfUrl } from "@/lib/storage";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  await ensureSchema();
  const { token } = await params;

  const rows = await sql`
    SELECT oi.*, o.status as order_status, p.pdf_path as product_pdf_path
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    LEFT JOIN products p ON p.id = oi.product_id
    WHERE oi.download_token = ${token}
  `;
  const item = rows[0] as
    | { order_status: string; product_pdf_path: string | null; product_name: string }
    | undefined;

  if (!item) {
    return NextResponse.json({ error: "Lien de téléchargement invalide" }, { status: 404 });
  }
  if (item.order_status !== "PAYEE" && item.order_status !== "LIVREE") {
    return NextResponse.json(
      { error: "Le paiement de cette commande n'a pas encore été confirmé" },
      { status: 403 }
    );
  }
  if (!item.product_pdf_path) {
    return NextResponse.json(
      { error: "Aucun fichier n'a encore été associé à ce produit" },
      { status: 404 }
    );
  }

  try {
    const signedUrl = await getSignedPdfUrl(item.product_pdf_path);
    return NextResponse.redirect(signedUrl);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur lors de la génération du lien" },
      { status: 500 }
    );
  }
}
