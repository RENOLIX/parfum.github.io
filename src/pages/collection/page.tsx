import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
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
  const filters: { label: string; value: Filter }[] = [
    { label: "Tous", value: "tous" },
    { label: "Femme", value: "femme" },
    { label: "Homme", value: "homme" },
    { label: "Unisexe", value: "unisexe" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="relative flex h-64 items-center justify-center overflow-hidden bg-foreground">
        <img src="https://images.unsplash.com/photo-1595425964272-5437c3e3e24e?auto=format&fit=crop&w=1600&q=80" alt="Collection" className="absolute inset-0 h-full w-full object-cover opacity-35" />
        <div className="relative z-10 text-center">
          <p className="mb-4 text-[10px] uppercase tracking-[0.5em] text-white/60">Maison Élixir</p>
          <h1 className="font-serif text-5xl font-light tracking-wide text-white md:text-6xl">La Collection</h1>
        </div>
      </div>

      <div className="border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center gap-0 px-6">
          {filters.map((item) => (
            <button
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`cursor-pointer border-b-2 px-6 py-5 text-xs uppercase tracking-[0.2em] transition-colors ${
                filter === item.value
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
          <span className="ml-auto text-xs tracking-wider text-muted-foreground">
            {filtered.length} fragrance{filtered.length > 1 ? "s" : ""}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product, index) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06, duration: 0.5 }}
              className="group relative overflow-hidden rounded-lg border border-border/60 bg-background shadow-sm transition-shadow duration-500 hover:shadow-xl"
            >
              <Link to={`/product/${product.id}`} className="block">
                {product.badge && (
                  <span className="absolute left-4 top-4 z-10 rounded-full bg-foreground px-3 py-1 text-[9px] uppercase tracking-[0.2em] text-background">
                    {product.badge}
                  </span>
                )}
                <div className="relative h-72 overflow-hidden bg-secondary">
                  <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="p-6 pb-3">
                  <p className="mb-2 text-[9px] font-medium uppercase tracking-[0.3em] text-accent">{product.brand}</p>
                  <h3 className="mb-1 font-serif text-xl transition-colors duration-300 group-hover:text-accent">{product.name}</h3>
                  <p className="text-xs capitalize tracking-wider text-muted-foreground">{product.category} · {product.size}</p>
                </div>
              </Link>
              <div className="flex items-center justify-between px-6 pb-6">
                <span className="text-2xl font-light tracking-widest text-foreground">{formatDzd(product.price)}</span>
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
      </div>
    </div>
  );
}
