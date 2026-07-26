import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { sql, ensureSchema } from "@/lib/db";
import { Product } from "@/lib/types";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "@/lib/auth";

interface IncomingItem {
  productId: number;
  quantity: number;
}

// POST /api/orders -> créer une commande depuis le panier (checkout, public)
export async function POST(request: NextRequest) {
  await ensureSchema();
  const body = await request.json();
  const {
    customerName,
    phone,
    email,
    deliveryAddress,
    deliveryCity,
    paymentOperator,
    items,
  }: {
    customerName: string;
    phone: string;
    email?: string;
    deliveryAddress?: string;
    deliveryCity?: string;
    paymentOperator: string;
    items: IncomingItem[];
  } = body;

  if (!customerName || !phone || !items || items.length === 0) {
    return NextResponse.json({ error: "Informations de commande incomplètes" }, { status: 400 });
  }

  // Recharger les produits depuis la base (jamais faire confiance aux prix envoyés par le client)
  const productIds = items.map((i) => i.productId);
  const products = (await sql`
    SELECT * FROM products WHERE id IN ${sql(productIds)} AND active = true
  `) as unknown as Product[];

  if (products.length !== items.length) {
    return NextResponse.json({ error: "Un ou plusieurs produits sont indisponibles" }, { status: 400 });
  }

  let hasPhysical = false;
  let total = 0;
  const preparedItems: { product: Product; quantity: number }[] = [];

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId)!;
    if (product.type === "PHYSIQUE") {
      hasPhysical = true;
      if (product.stock !== null && product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Stock insuffisant pour "${product.name}"` },
          { status: 400 }
        );
      }
    }
    total += product.price * item.quantity;
    preparedItems.push({ product, quantity: item.quantity });
  }

  if (hasPhysical && (!deliveryAddress || !deliveryCity)) {
    return NextResponse.json(
      { error: "Adresse de livraison obligatoire pour un produit physique" },
      { status: 400 }
    );
  }

  const [order] = await sql`
    INSERT INTO orders
      (customer_name, phone, email, has_physical, delivery_address, delivery_city, payment_method, payment_operator, status, total_amount)
    VALUES (
      ${customerName}, ${phone}, ${email || null}, ${hasPhysical},
      ${deliveryAddress || null}, ${deliveryCity || null}, 'MOBILE_MONEY',
      ${paymentOperator || null}, 'EN_ATTENTE_PAIEMENT', ${total}
    )
    RETURNING *
  `;

  for (const { product, quantity } of preparedItems) {
    // Un jeton de téléchargement est généré dès maintenant pour les produits numériques,
    // mais le téléchargement ne sera autorisé qu'une fois la commande marquée "PAYEE".
    const downloadToken = product.type === "NUMERIQUE" ? crypto.randomBytes(24).toString("hex") : null;
    await sql`
      INSERT INTO order_items (order_id, product_id, product_name, product_type, unit_price, quantity, download_token)
      VALUES (${order.id}, ${product.id}, ${product.name}, ${product.type}, ${product.price}, ${quantity}, ${downloadToken})
    `;

    if (product.type === "PHYSIQUE" && product.stock !== null) {
      await sql`UPDATE products SET stock = stock - ${quantity} WHERE id = ${product.id}`;
    }
  }

  // NOTE INTEGRATION MOBILE MONEY :
  // C'est ici qu'il faudrait appeler l'API du fournisseur choisi (Orange Money / MTN MoMo / Wave)
  // pour déclencher la demande de paiement (push USSD) vers le numéro du client.
  // Voir src/lib/payment.ts pour l'emplacement prévu à cet effet.

  return NextResponse.json({ order }, { status: 201 });
}

// GET /api/orders -> liste des commandes (réservé admin)
export async function GET(request: NextRequest) {
  await ensureSchema();
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token || !(await verifyAdminToken(token))) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const orders = await sql`SELECT * FROM orders ORDER BY created_at DESC`;
  return NextResponse.json({ orders });
}
