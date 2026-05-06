import { Link } from "react-router-dom";

export default function Footer() {
  const year = new Date().getFullYear();
  const logoSrc = `${import.meta.env.BASE_URL}logo-osme.png`;
  const links = {
    "La Maison": ["Notre histoire", "Savoir-faire", "Ingrédients"],
    Service: ["Livraison DZ", "Paiement à la livraison", "Contact"],
    Légal: ["Mentions légales", "Confidentialité", "CGV"],
  };

  return (
    <footer className="mt-32 bg-foreground text-background/80">
      <div className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-16 grid grid-cols-1 gap-12 md:grid-cols-4">
          <div>
            <Link to="/" className="mb-4 block" aria-label="Osmé">
              <img
                src={logoSrc}
                alt="Osmé"
                className="h-24 w-24 rounded-full object-cover ring-2 ring-accent/45"
              />
            </Link>
            <p className="max-w-xs text-sm font-light leading-relaxed opacity-60">
              Haute parfumerie en Algérie. Des fragrances d'exception livrées à domicile ou au bureau.
            </p>
          </div>
          {Object.entries(links).map(([title, items]) => (
            <div key={title}>
              <h4 className="mb-6 text-[10px] uppercase tracking-[0.3em] text-background">{title}</h4>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item}>
                    <Link to="/" className="text-sm font-light opacity-60 transition-opacity hover:opacity-100">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="flex flex-col items-center justify-between gap-4 border-t border-background/10 pt-8 md:flex-row">
          <p className="text-xs tracking-wider opacity-40">© {year} Maison Osmé. Tous droits réservés.</p>
          <p className="text-xs tracking-wider opacity-40">Livraison partout en Algérie · Paiement à la livraison</p>
        </div>
      </div>
    </footer>
  );
}
