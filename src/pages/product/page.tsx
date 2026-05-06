import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/hooks/use-cart";
import { fetchPublicProducts } from "@/lib/supabase";
import { formatDzd } from "@/lib/utils";
import type { ProductRecord } from "@/types";

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const addItem = useCart((state) => state.addItem);
  const [products, setProducts] = useState<ProductRecord[]>([]);

  useEffect(() => {
    void fetchPublicProducts().then(setProducts);
  }, []);

  const product = useMemo(() => products.find((entry) => entry.id === id), [id, products]);

  if (products.length > 0 && !product) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6 text-center">
        <div>
          <h1 className="font-serif text-4xl">Parfum introuvable</h1>
          <Link to="/collection" className="mt-8 inline-block text-xs uppercase tracking-[0.2em] underline underline-offset-4">
            Retour collection
          </Link>
        </div>
      </div>
    );
  }

  if (!product) return <div className="min-h-[60vh]" />;

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-[1.05fr_0.95fr]">
        <section>
          <div className="overflow-hidden bg-secondary">
            <img src={product.imageUrl} alt={product.name} className="aspect-[4/5] h-full w-full object-cover" />
          </div>
        </section>

        <section>
          <Link to="/collection" className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground">
            Retour à la collection
          </Link>
          <p className="mt-8 text-[10px] font-medium uppercase tracking-[0.35em] text-accent">{product.brand}</p>
          <h1 className="mt-3 font-serif text-5xl font-light">{product.name}</h1>
          <p className="mt-4 text-3xl font-light tracking-widest">{formatDzd(product.price)}</p>
          <p className="mt-6 max-w-xl text-sm font-light leading-8 text-muted-foreground">{product.description}</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Notes title="Tête" items={product.notesTop} />
            <Notes title="Cœur" items={product.notesHeart} />
            <Notes title="Fond" items={product.notesBase} />
          </div>

          <div className="mt-8 grid gap-3">
            {[
              "Paiement uniquement à la livraison, aucun paiement en ligne.",
              "Livraison à domicile ou bureau dans toute l'Algérie.",
              "Coffret premium soigneusement emballé.",
            ].map((item) => (
              <div key={item} className="flex items-start gap-3 border border-border bg-card px-4 py-3">
                <CheckCircle2 size={18} className="mt-1 shrink-0 text-accent" />
                <p className="text-sm leading-7 text-muted-foreground">{item}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-2">
            <div className="border border-border bg-card p-4">
              <Truck size={20} className="text-accent" />
              <p className="mt-2 text-sm font-medium">Livraison rapide</p>
            </div>
            <div className="border border-border bg-card p-4">
              <ShieldCheck size={20} className="text-accent" />
              <p className="mt-2 text-sm font-medium">Paiement à la livraison</p>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => {
                addItem({
                  productId: product.id,
                  name: product.name,
                  brand: product.brand,
                  price: product.price,
                  size: product.size,
                  image: product.imageUrl,
                });
                toast.success("Parfum ajouté au panier");
              }}
              className="inline-flex cursor-pointer items-center justify-center gap-3 bg-foreground px-8 py-4 text-xs uppercase tracking-[0.25em] text-background transition-opacity hover:opacity-85"
            >
              <ShoppingBag size={16} />
              Ajouter au panier
            </button>
            <button
              onClick={() => {
                addItem({
                  productId: product.id,
                  name: product.name,
                  brand: product.brand,
                  price: product.price,
                  size: product.size,
                  image: product.imageUrl,
                });
                navigate("/checkout");
              }}
              className="border border-foreground px-8 py-4 text-xs uppercase tracking-[0.25em] transition-colors hover:bg-secondary"
            >
              Commander maintenant
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function Notes({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="border border-border p-4">
      <p className="mb-2 text-[10px] uppercase tracking-[0.25em] text-muted-foreground">{title}</p>
      <p className="text-sm font-light leading-6">{items.join(", ")}</p>
    </div>
  );
}
