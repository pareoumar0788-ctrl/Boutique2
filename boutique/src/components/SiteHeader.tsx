"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";

export default function SiteHeader() {
  const { totalCount } = useCart();

  return (
    <header className="sticky top-0 z-40 bg-ink text-paper">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="font-display text-xl font-semibold tracking-tight">
          Wôrô<span className="text-amber">•</span>Marché
        </Link>
        <nav className="hidden items-center gap-6 text-sm md:flex">
          <Link href="/" className="hover:text-amber transition-colors">
            Catalogue
          </Link>
          <Link href="/?type=NUMERIQUE" className="hover:text-amber transition-colors">
            Fichiers PDF
          </Link>
          <Link href="/suivi" className="hover:text-amber transition-colors">
            Suivre ma commande
          </Link>
        </nav>
        <Link
          href="/panier"
          className="relative flex items-center gap-2 rounded-full bg-amber px-4 py-2 text-sm font-semibold text-ink transition-transform hover:scale-105"
        >
          Panier
          {totalCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald px-1 text-xs text-paper">
              {totalCount}
            </span>
          )}
        </Link>
      </div>
      <div className="wax-strip-thin" />
    </header>
  );
}
