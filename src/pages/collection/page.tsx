import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { SlidersHorizontal, Sparkles, ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { fetchPublicProducts } from "@/lib/supabase";
import { formatDzd } from "@/lib/utils";
import type { ProductCategory, ProductRecord } from "@/types";

type Filter = "tous" | ProductCategory;

export default function Collection() {
  const [filter, setFilter] = useState<Filter>("tous");
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const addItem = useCart((state) => state.addItem);

  useEffect(() => {
    void fetchPublicProducts().then(setProducts);
  }, []);

  const filtered = filter === "tous" ? products : products.filter((product) => product.category === filter);
  const cataSrc = `${import.meta.env.BASE_URL}cata.png`;
  const filters: { label: string; value: Filter }[] = [
    { label: "Tous", value: "tous" },
    { label: "Femme", value: "femme" },
    { label: "Homme", value: "homme" },
    { label: "Unisexe", value: "unisexe" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <section className="relative flex min-h-[360px] items-end overflow-hidden bg-foreground px-5 pb-8 pt-24 sm:min-h-[430px] sm:px-8 md:min-h-[520px] md:items-center md:justify-center md:p-10">
        <img src={cataSrc} alt="Collection Osmé" className="absolute inset-0 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/0 to-black/70 md:bg-gradient-to-r md:from-black/40 md:via-black/5 md:to-black/25" />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75 }}
          className="relative z-10 w-full max-w-7xl text-left text-white md:text-center"
        >
          <p className="mb-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.35em] text-white/75 md:justify-center md:tracking-[0.5em]">
            <Sparkles size={14} />
            Maison Osmé
          </p>
          <h1 className="max-w-sm text-4xl font-semibold leading-tight tracking-tight drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)] sm:text-5xl md:mx-auto md:max-w-none md:text-7xl">
            La Collection
          </h1>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/80 md:mx-auto md:max-w-xl md:text-base">
            Découvrez nos parfums signatures, livrés dans toute l'Algérie avec paiement à la livraison.
          </p>
        </motion.div>
      </section>

      <section className="sticky top-28 z-30 border-b border-border bg-background/95 backdrop-blur md:top-32">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
          <div className="mb-3 flex items-center justify-between md:hidden">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em]">
              <SlidersHorizontal size={15} />
              Filtres
            </div>
            <span className="text-xs tracking-wider text-muted-foreground">
              {filtered.length} parfum{filtered.length > 1 ? "s" : ""}
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:gap-0 md:overflow-visible md:pb-0">
            {filters.map((item) => (
              <button
                key={item.value}
                onClick={() => setFilter(item.value)}
                className={`shrink-0 cursor-pointer rounded-full border px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] transition md:rounded-none md:border-x-0 md:border-t-0 md:px-6 md:py-5 md:text-xs ${
                  filter === item.value
                    ? "border-foreground bg-foreground text-background md:bg-transparent md:text-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground md:border-transparent md:bg-transparent"
                }`}
              >
                {item.label}
              </button>
            ))}
            <span className="ml-auto hidden text-xs tracking-wider text-muted-foreground md:block">
              {filtered.length} fragrance{filtered.length > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-8">
          {filtered.map((product, index) => (
            <motion.article
              key={product.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.45 }}
              className="group relative overflow-hidden rounded-[22px] border border-border/70 bg-card shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl sm:rounded-[26px]"
            >
              <Link to={`/product/${product.id}`} className="block">
                {product.badge && (
                  <span className="absolute left-2 top-2 z-10 rounded-full bg-foreground px-2.5 py-1 text-[8px] uppercase tracking-[0.16em] text-background sm:left-4 sm:top-4 sm:px-3 sm:text-[9px]">
                    {product.badge}
                  </span>
                )}
                <div className="relative aspect-[0.82] overflow-hidden bg-secondary sm:aspect-[0.9] lg:h-80 lg:aspect-auto">
                  <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent opacity-70 sm:hidden" />
                </div>
                <div className="p-3 pb-2 sm:p-5 sm:pb-3 lg:p-6 lg:pb-3">
                  <p className="mb-1 line-clamp-1 text-[8px] font-semibold uppercase tracking-[0.2em] text-accent sm:text-[9px] sm:tracking-[0.3em]">
                    {product.brand}
                  </p>
                  <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 transition-colors duration-300 group-hover:text-accent sm:min-h-0 sm:text-xl">
                    {product.name}
                  </h3>
                  <p className="mt-1 text-[10px] capitalize tracking-wider text-muted-foreground sm:text-xs">
                    {product.category} · {product.size}
                  </p>
                </div>
              </Link>
              <div className="flex flex-col gap-2 px-3 pb-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:pb-5 lg:px-6 lg:pb-6">
                <span className="text-base font-semibold tracking-tight text-foreground sm:text-2xl">{formatDzd(product.price)}</span>
                <button
                  onClick={() => addItem({
                    productId: product.id,
                    name: product.name,
                    brand: product.brand,
                    price: product.price,
                    size: product.size,
                    image: product.imageUrl,
                  })}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full bg-foreground px-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-background transition-colors duration-300 hover:bg-accent hover:text-white sm:h-auto sm:px-5 sm:py-2.5 sm:text-[10px] sm:tracking-[0.25em]"
                >
                  <ShoppingBag size={13} />
                  Ajouter
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </section>
    </div>
  );
}
