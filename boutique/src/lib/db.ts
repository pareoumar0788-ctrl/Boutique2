import postgres from "postgres";
import bcrypt from "bcryptjs";

// Connexion a la base de donnees PostgreSQL (Supabase en production, Postgres local en dev/test).
// DATABASE_URL doit etre definie dans les variables d'environnement.
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("La variable d'environnement DATABASE_URL est manquante.");
}

const isLocal = connectionString.includes("localhost") || connectionString.includes("127.0.0.1");

declare global {
  var __boutiqueSql: ReturnType<typeof postgres> | undefined;
}

export const sql =
  global.__boutiqueSql ??
  postgres(connectionString, {
    ssl: isLocal ? false : "require",
    max: 5,
    prepare: false,
  });

if (process.env.NODE_ENV !== "production") {
  global.__boutiqueSql = sql;
}

let schemaReady: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = initSchema();
  }
  return schemaReady;
}

async function initSchema() {
  await sql`
    CREATE TABLE IF NOT EXISTS admin_users (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price INTEGER NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('PHYSIQUE', 'NUMERIQUE')),
      category TEXT NOT NULL DEFAULT 'Divers',
      stock INTEGER,
      image_url TEXT,
      pdf_path TEXT,
      active BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      has_physical BOOLEAN NOT NULL DEFAULT false,
      delivery_address TEXT,
      delivery_city TEXT,
      payment_method TEXT NOT NULL DEFAULT 'MOBILE_MONEY',
      payment_operator TEXT,
      status TEXT NOT NULL DEFAULT 'EN_ATTENTE_PAIEMENT',
      total_amount INTEGER NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id),
      product_name TEXT NOT NULL,
      product_type TEXT NOT NULL,
      unit_price INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      download_token TEXT
    );
  `;

  const [{ count: adminCount }] = await sql`SELECT COUNT(*)::int as count FROM admin_users`;
  if (adminCount === 0) {
    const defaultUsername = process.env.ADMIN_USERNAME || "admin";
    const defaultPassword = process.env.ADMIN_PASSWORD || "changeme123";
    const hash = bcrypt.hashSync(defaultPassword, 10);
    await sql`INSERT INTO admin_users (username, password_hash) VALUES (${defaultUsername}, ${hash})`;
    console.log(
      `[Boutique] Compte admin cree -> identifiant: ${defaultUsername} (mot de passe defini via ADMIN_PASSWORD)`
    );
  }

  const [{ count: productCount }] = await sql`SELECT COUNT(*)::int as count FROM products`;
  if (productCount === 0) {
    await sql`
      INSERT INTO products (name, description, price, type, category, stock)
      VALUES ('T-shirt brode', 'T-shirt 100% coton, broderie artisanale.', 8000, 'PHYSIQUE', 'Mode', 25)
    `;
    await sql`
      INSERT INTO products (name, description, price, type, category)
      VALUES ('Guide : Demarrer son business en ligne', 'Un guide PDF complet pour lancer son activite en ligne en Cote d''Ivoire.', 3000, 'NUMERIQUE', 'Ebooks')
    `;
  }
}
