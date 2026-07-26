export default function SiteFooter() {
  return (
    <footer className="mt-16 bg-ink text-paper">
      <div className="wax-strip" />
      <div className="mx-auto max-w-6xl px-5 py-10 text-sm">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <p className="font-display text-lg">Wôrô•Marché</p>
          <p className="text-paper/70">
            Livraison partout en Côte d&apos;Ivoire · Paiement par Mobile Money
          </p>
        </div>
        <p className="mt-6 text-paper/50">
          © {new Date().getFullYear()} Wôrô•Marché. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}
