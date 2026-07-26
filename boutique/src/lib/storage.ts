import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const IMAGES_BUCKET = "images";
export const PDFS_BUCKET = "pdfs";

function getClient() {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      "SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY doivent être définies dans les variables d'environnement."
    );
  }
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
}

/**
 * Upload un fichier vers un bucket Supabase Storage.
 * Retourne le chemin stocké (utilisé ensuite pour générer une URL publique ou signée).
 */
export async function uploadFile(
  bucket: string,
  file: Buffer,
  originalName: string,
  contentType: string
): Promise<string> {
  const supabase = getClient();
  const ext = originalName.includes(".") ? originalName.split(".").pop() : "bin";
  const path = `${crypto.randomBytes(12).toString("hex")}.${ext}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType,
    upsert: false,
  });

  if (error) {
    throw new Error(`Échec de l'upload vers Supabase Storage : ${error.message}`);
  }

  return path;
}

/** Retourne l'URL publique d'un fichier du bucket "images" (public). */
export function getPublicImageUrl(path: string): string {
  const supabase = getClient();
  const { data } = supabase.storage.from(IMAGES_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Génère une URL signée temporaire (60 secondes) pour télécharger un PDF du bucket privé.
 * N'est appelée qu'après vérification que la commande est payée (voir /api/download/[token]).
 */
export async function getSignedPdfUrl(path: string): Promise<string> {
  const supabase = getClient();
  const { data, error } = await supabase.storage.from(PDFS_BUCKET).createSignedUrl(path, 60);
  if (error || !data) {
    throw new Error(`Impossible de générer le lien de téléchargement : ${error?.message}`);
  }
  return data.signedUrl;
}
