import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, Heart, ShieldCheck, ShoppingBag, Sparkles, Truck } from "lucide-react";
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
  const [activeImage, setActiveImage] = useState("");

  useEffect(() => {
    void fetchPublicProducts().then(setProducts);
  }, []);

  const product = useMemo(() => products.find((entry) => entry.id === id), [id, products]);
  const images = useMemo(
    () => (product?.imageUrls?.length ? product.imageUrls : product?.imageUrl ? [product.imageUrl] : []),
    [product],
  );

  useEffect(() => {
    setActiveImage(images[0] ?? "");
  }, [images]);

  if (products.length > 0 && !product) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6 text-center">
        <div>
          <h1 className="text-4xl font-semibold tracking-tight">Parfum introuvable</h1>
          <Link to="/collection" className="mt-8 inline-block text-xs uppercase tracking-[0.2em] underline underline-offset-4">
            Retour collection
          </Link>
        </div>
      </div>
    );
  }

  if (!product) return <div className="min-h-[60vh]" />;

  function addToCart(selectedProduct: ProductRecord, redirect = false) {
    addItem({
      productId: selectedProduct.id,
      name: selectedProduct.name,
      brand: selectedProduct.brand,
      price: selectedProduct.price,
      size: selectedProduct.size,
      image: activeImage || selectedProduct.imageUrl,
    });
    toast.success("Parfum ajouté au panier");
    if (redirect) navigate("/checkout");
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/collection" className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground">
            Collection
          </Link>
          <p className="hidden text-[11px] uppercase tracking-[0.22em] text-muted-foreground md:block">
            Paiement à la livraison · Expédition Algérie
          </p>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-14">
        <section className="lg:sticky lg:top-36 lg:self-start">
          <div className="overflow-hidden rounded-[28px] bg-secondary shadow-[0_26px_90px_-65px_rgba(32,22,18,0.65)]">
            <img src={activeImage || product.imageUrl} alt={product.name} className="aspect-[4/5] h-full w-full object-cover" />
          </div>

          {images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-3">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(image)}
                  className={`aspect-square overflow-hidden rounded-[18px] border bg-secondary transition ${
                    (activeImage || product.imageUrl) === image
                      ? "border-foreground shadow-[0_0_0_3px_rgba(255,255,255,0.85)]"
                      : "border-border hover:border-accent"
                  }`}
                  aria-label={`Afficher la photo ${index + 1}`}
                >
                  <img src={image} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section>
          <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-accent">{product.brand}</p>
          <div className="mt-4 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">{product.name}</h1>
              <p className="mt-3 text-sm uppercase tracking-[0.22em] text-muted-foreground">{product.category} · {product.size}</p>
            </div>
            <button className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-card transition hover:border-accent hover:text-accent" aria-label="Favori">
              <Heart size={18} strokeWidth={1.6} />
            </button>
          </div>

          <p className="mt-7 text-3xl font-semibold tracking-tight">{formatDzd(product.price)}</p>
          <p className="mt-6 max-w-xl text-[15px] font-light leading-8 text-muted-foreground">{product.description}</p>

          <div className="mt-8 rounded-[28px] border border-border bg-card p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 text-accent">
                <Sparkles size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold">Pyramide olfactive</p>
                <p className="text-xs text-muted-foreground">Notes principales du parfum</p>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <Notes title="Tête" items={product.notesTop} />
              <Notes title="Cœur" items={product.notesHeart} />
              <Notes title="Fond" items={product.notesBase} />
            </div>
          </div>

          <div className="mt-8 grid gap-3">
            {[
              "Paiement uniquement à la livraison, aucun paiement en ligne.",
              "Livraison à domicile ou bureau dans toute l'Algérie.",
              "Coffret premium soigneusement emballé.",
            ].map((item) => (
              <div key={item} className="flex items-start gap-3 rounded-[20px] border border-border bg-card px-4 py-3">
                <CheckCircle2 size={18} className="mt-1 shrink-0 text-accent" />
                <p className="text-sm leading-7 text-muted-foreground">{item}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-2">
            <div className="rounded-[22px] border border-border bg-card p-5">
              <Truck size={20} className="text-accent" />
              <p className="mt-2 text-sm font-semibold">Livraison rapide</p>
              <p className="mt-1 text-xs text-muted-foreground">Domicile ou bureau</p>
            </div>
            <div className="rounded-[22px] border border-border bg-card p-5">
              <ShieldCheck size={20} className="text-accent" />
              <p className="mt-2 text-sm font-semibold">Paiement à la livraison</p>
              <p className="mt-1 text-xs text-muted-foreground">Simple, clair, sécurisé</p>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => addToCart(product, false)}
              className="inline-flex cursor-pointer items-center justify-center gap-3 rounded-[20px] bg-foreground px-8 py-4 text-xs uppercase tracking-[0.25em] text-background transition-opacity hover:opacity-85"
            >
              <ShoppingBag size={16} />
              Ajouter au panier
            </button>
            <button
              onClick={() => addToCart(product, true)}
              className="rounded-[20px] border border-foreground px-8 py-4 text-xs uppercase tracking-[0.25em] transition-colors hover:bg-secondary"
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
    <div className="rounded-[22px] border border-border bg-background p-4">
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">{title}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span key={item} className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs text-foreground">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
