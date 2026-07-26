import { NextRequest, NextResponse } from "next/server";
import { verifyAdminToken, ADMIN_COOKIE_NAME } from "@/lib/auth";
import { uploadFile, getPublicImageUrl, IMAGES_BUCKET, PDFS_BUCKET } from "@/lib/storage";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token || !(await verifyAdminToken(token))) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const kind = formData.get("kind") as string | null; // "image" ou "pdf"

  if (!file || !kind) {
    return NextResponse.json({ error: "Fichier ou type manquant" }, { status: 400 });
  }
  const allowedKinds = ["image", "pdf"];
  if (!allowedKinds.includes(kind)) {
    return NextResponse.json({ error: "Type de fichier non supporté" }, { status: 400 });
  }
  if (kind === "pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json({ error: "Le fichier doit être un PDF" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    if (kind === "image") {
      const path = await uploadFile(IMAGES_BUCKET, buffer, file.name, file.type || "image/jpeg");
      const url = getPublicImageUrl(path);
      return NextResponse.json({ image_url: url });
    } else {
      const path = await uploadFile(PDFS_BUCKET, buffer, file.name, "application/pdf");
      return NextResponse.json({ pdf_path: path });
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Échec de l'envoi du fichier" },
      { status: 500 }
    );
  }
}
