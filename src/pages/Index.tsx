import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowRight, Star } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { fetchPublicProducts, getHeroImage } from "@/lib/supabase";
import { formatDzd } from "@/lib/utils";
import type { ProductRecord } from "@/types";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.8, ease: [0.25, 0.1, 0.25, 1] as const },
  }),
};

export default function Index() {
  const addItem = useCart((state) => state.addItem);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [heroImage, setHeroImage] = useState<string | null>(null);

  useEffect(() => {
    void fetchPublicProducts().then((items) => setProducts(items.slice(0, 3)));
    void getHeroImage().then(setHeroImage);
  }, []);

  const heroImg =
    heroImage ??
    "https://images.unsplash.com/photo-1600612253971-422e7f7faeb6?auto=format&fit=crop&w=1800&q=85";

  return (
    <div className="min-h-screen bg-background">
      <section className="relative flex h-[calc(100vh-7rem)] min-h-[620px] items-center justify-center overflow-hidden">
        <img src={heroImg} alt="Maison Élixir" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/35 to-black/75" />
        <div className="pearl-animated absolute inset-0 opacity-10" />

        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <motion.p custom={0} initial="hidden" animate="visible" variants={fadeUp} className="mb-6 text-xs uppercase tracking-[0.4em] text-white">
            Haute Parfumerie · Livraison Algérie
          </motion.p>
          <motion.h1 custom={1} initial="hidden" animate="visible" variants={fadeUp} className="mb-8 font-serif text-6xl font-light leading-none tracking-wide text-white md:text-8xl lg:text-9xl">
            L'Essence
            <br />
            <em>du Luxe</em>
          </motion.h1>
          <motion.p custom={2} initial="hidden" animate="visible" variants={fadeUp} className="mx-auto mb-12 max-w-md text-sm font-light tracking-widest text-white/70 md:text-base">
            Des fragrances rares, livrées avec paiement à la livraison dans les 58 wilayas.
          </motion.p>
          <motion.div custom={3} initial="hidden" animate="visible" variants={fadeUp} className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link to="/collection" className="group flex items-center gap-3 bg-white px-8 py-4 text-xs uppercase tracking-[0.3em] text-black transition-colors hover:bg-white/90">
              Découvrir
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/collection" className="border border-white/30 px-8 py-4 text-xs uppercase tracking-[0.3em] text-white/80 transition-colors hover:border-white/60 hover:text-white">
              Nouveautés
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="relative overflow-hidden px-6 py-28 text-center">
        <div className="pearl-shimmer absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-3xl">
          <p className="mb-8 text-[10px] uppercase tracking-[0.5em] text-muted-foreground">Notre philosophie</p>
          <h2 className="font-serif text-4xl font-light leading-snug md:text-5xl">
            Chaque parfum est une signature personnelle, un sillage qui reste en mémoire.
          </h2>
          <div className="mt-8 flex items-center justify-center gap-1">
            {[...Array(5)].map((_, index) => (
              <Star key={index} size={12} className="fill-accent text-accent" />
            ))}
            <span className="ml-3 text-xs tracking-wider text-muted-foreground">4.9 · Clients satisfaits</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-28">
        <div className="mb-16 flex items-end justify-between">
          <div>
            <p className="mb-3 text-[10px] uppercase tracking-[0.5em] text-muted-foreground">Sélection</p>
            <h2 className="font-serif text-4xl font-light">Les Incontournables</h2>
          </div>
          <Link to="/collection" className="group hidden items-center gap-2 text-xs uppercase tracking-[0.2em] transition-all hover:gap-4 md:flex">
            Voir tout <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.7 }}
              className="group overflow-hidden rounded-lg border border-border/60 bg-background shadow-sm transition-shadow duration-500 hover:shadow-xl"
            >
              <Link to={`/product/${product.id}`} className="block">
                <div className="relative h-80 overflow-hidden bg-secondary">
                  {product.badge && (
                    <span className="absolute left-4 top-4 z-10 rounded-full bg-foreground px-3 py-1 text-[9px] uppercase tracking-[0.2em] text-background">
                      {product.badge}
                    </span>
                  )}
                  <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="p-6 pb-3">
                  <p className="mb-2 text-[9px] font-medium uppercase tracking-[0.3em] text-accent">{product.brand}</p>
                  <h3 className="mb-1 font-serif text-xl transition-colors duration-300 group-hover:text-accent">{product.name}</h3>
                  <p className="text-xs capitalize tracking-wider text-muted-foreground">{product.category} · {product.size}</p>
                </div>
              </Link>
              <div className="flex items-center justify-between px-6 pb-6">
                <span className="text-2xl font-light tracking-widest">{formatDzd(product.price)}</span>
                <button
                  onClick={() => addItem({
                    productId: product.id,
                    name: product.name,
                    brand: product.brand,
                    price: product.price,
                    size: product.size,
                    image: product.imageUrl,
                  })}
                  className="cursor-pointer rounded-full bg-foreground px-5 py-2.5 text-[10px] uppercase tracking-[0.25em] text-background transition-colors duration-300 hover:bg-accent hover:text-white"
                >
                  Ajouter
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
