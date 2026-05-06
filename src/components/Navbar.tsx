import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { Menu, ShoppingBag, Truck, X } from "lucide-react";
import { useCart } from "@/hooks/use-cart";

export default function Navbar() {
  const count = useCart((state) => state.count());
  const openCart = useCart((state) => state.openCart);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const logoSrc = `${import.meta.env.BASE_URL}logo-osme.png`;
  const announcementItems = [
    "Livraison partout en Algérie",
    "Paiement à la livraison",
    "Coffret précieux offert",
    "Retour 30 jours",
    "Service client rapide",
  ];

  return (
    <header className="fixed left-0 right-0 top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="overflow-hidden bg-black py-2 text-white">
        <div className="announcement-track flex w-max items-center gap-10 whitespace-nowrap">
          {[...announcementItems, ...announcementItems, ...announcementItems].map((item, index) => (
            <span key={`${item}-${index}`} className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.28em]">
              <Truck size={13} strokeWidth={1.7} />
              {item}
            </span>
          ))}
        </div>
      </div>
      <div className="mx-auto flex h-28 max-w-7xl items-center justify-between px-6">
        <button className="cursor-pointer md:hidden" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className="hidden items-center gap-10 md:flex">
          <Link
            to="/collection"
            className={`text-xs uppercase tracking-[0.2em] transition-colors hover:text-accent ${
              location.pathname === "/collection" ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            Collection
          </Link>
        </nav>

        <Link to="/" className="absolute left-1/2 -translate-x-1/2" aria-label="Osmé">
          <img
            src={logoSrc}
            alt="Osmé"
            className="h-24 w-24 rounded-full object-cover shadow-lg ring-2 ring-accent/40"
          />
        </Link>

        <div className="flex items-center gap-6">
          <nav className="hidden items-center gap-8 md:flex">
            <Link to="/contact" className="text-xs uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-foreground">
              Nous contacter
            </Link>
          </nav>
          <button onClick={openCart} className="relative cursor-pointer transition-opacity hover:opacity-70">
            <ShoppingBag size={20} strokeWidth={1.5} />
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-foreground text-[10px] font-medium text-background"
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border bg-background md:hidden"
          >
            <nav className="flex flex-col gap-6 px-6 py-6">
              <Link to="/collection" onClick={() => setMenuOpen(false)} className="text-xs uppercase tracking-[0.2em]">
                Collection
              </Link>
              <Link to="/contact" onClick={() => setMenuOpen(false)} className="text-xs uppercase tracking-[0.2em]">
                Nous contacter
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
