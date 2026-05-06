import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Gift } from "lucide-react";
import { toast } from "sonner";
import { useCart } from "@/hooks/use-cart";
import { createOrder } from "@/lib/supabase";
import { FREE_SHIPPING_THRESHOLD, getShippingPrice, WILAYAS } from "@/lib/shipping";
import { formatDzd } from "@/lib/utils";
import type { DeliveryMethod } from "@/types";

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [commune, setCommune] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("domicile");
  const [submitting, setSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  const subtotal = total();
  const shippingCost = getShippingPrice(wilaya, deliveryMethod, subtotal);
  const grandTotal = subtotal + shippingCost;
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;

  if (orderNumber) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center bg-accent text-accent-foreground">
            <Check size={28} strokeWidth={1.5} />
          </div>
          <p className="mb-4 text-[10px] uppercase tracking-[0.5em] text-muted-foreground">Commande confirmée</p>
          <h1 className="mb-6 font-serif text-4xl font-light">Merci pour votre commande</h1>
          <p className="mb-8 text-sm font-light leading-relaxed text-muted-foreground">
            Votre commande {orderNumber} a été reçue. Notre équipe vous contactera pour confirmer la livraison.
          </p>
          <Link to="/" className="text-xs uppercase tracking-[0.2em] underline underline-offset-4">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="space-y-6 text-center">
          <p className="font-serif text-2xl font-light">Votre panier est vide</p>
          <Link to="/collection" className="text-xs uppercase tracking-[0.2em] underline underline-offset-4">
            Découvrir la collection
          </Link>
        </div>
      </div>
    );
  }

  async function submitOrder(event: React.FormEvent) {
    event.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !/^0[567]\d{8}$/.test(phone) || !wilaya || !commune.trim() || !address.trim()) {
      toast.error("Veuillez remplir toutes les informations correctement.");
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder({
        customerName: `${firstName.trim()} ${lastName.trim()}`,
        customerPhone: phone.trim(),
        items,
        subtotal,
        shippingCost,
        total: grandTotal,
        shippingAddress: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          wilaya,
          commune: commune.trim(),
          address: address.trim(),
          deliveryMethod,
        },
      });
      clearCart();
      setOrderNumber(order.orderNumber);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Erreur lors de la commande");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <Link to="/collection" className="mb-10 inline-block text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground">
          Continuer mes achats
        </Link>

        <form onSubmit={submitOrder} className="grid grid-cols-1 gap-12 lg:grid-cols-5">
          <section className="lg:col-span-3">
            <p className="mb-2 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Paiement à la livraison</p>
            <h1 className="mb-8 font-serif text-4xl font-light">Informations de livraison</h1>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Prénom">
                <input value={firstName} onChange={(event) => setFirstName(event.target.value)} className="field-input" placeholder="Mohamed" />
              </Field>
              <Field label="Nom">
                <input value={lastName} onChange={(event) => setLastName(event.target.value)} className="field-input" placeholder="Benali" />
              </Field>
              <Field label="Téléphone" className="md:col-span-2">
                <input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="numeric" maxLength={10} className="field-input" placeholder="0550123456" />
              </Field>
              <Field label="Wilaya">
                <select value={wilaya} onChange={(event) => setWilaya(event.target.value)} className="field-input">
                  <option value="">Choisir la wilaya</option>
                  {WILAYAS.map((entry, index) => (
                    <option key={entry} value={entry}>
                      {String(index + 1).padStart(2, "0")} - {entry}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Commune">
                <input value={commune} onChange={(event) => setCommune(event.target.value)} className="field-input" placeholder="Commune" />
              </Field>
              <Field label="Adresse complète" className="md:col-span-2">
                <input value={address} onChange={(event) => setAddress(event.target.value)} className="field-input" placeholder="Rue, bâtiment, repère..." />
              </Field>
            </div>

            <div className="mt-8">
              <p className="mb-3 text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Méthode de livraison</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { value: "domicile", label: "Livraison à domicile" },
                  { value: "bureau", label: "Livraison au bureau" },
                ].map((method) => (
                  <label key={method.value} className={`cursor-pointer border p-4 text-sm ${deliveryMethod === method.value ? "border-foreground bg-secondary" : "border-border"}`}>
                    <input
                      type="radio"
                      className="mr-2"
                      checked={deliveryMethod === method.value}
                      onChange={() => setDeliveryMethod(method.value as DeliveryMethod)}
                    />
                    {method.label}
                  </label>
                ))}
              </div>
            </div>

            {freeShipping && (
              <div className="mt-6 flex items-center gap-2 text-sm font-medium text-green-700">
                <Gift size={18} />
                Livraison offerte.
              </div>
            )}

            <button disabled={submitting} className="mt-8 w-full bg-foreground py-4 text-xs uppercase tracking-[0.3em] text-background transition-opacity hover:opacity-80 disabled:opacity-60">
              {submitting ? "Confirmation..." : `Confirmer la commande · ${formatDzd(grandTotal)}`}
            </button>
          </section>

          <aside className="lg:col-span-2">
            <div className="sticky top-32 bg-secondary p-8">
              <h2 className="mb-8 text-[10px] uppercase tracking-[0.3em]">Récapitulatif</h2>
              <div className="mb-8 space-y-5">
                {items.map((item) => (
                  <div key={item.productId} className="flex gap-4">
                    <div className="h-16 w-14 flex-shrink-0 overflow-hidden bg-background">
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-light">{item.name}</p>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">{item.size} · Qté {item.quantity}</p>
                    </div>
                    <p className="text-sm font-light">{formatDzd(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-3 border-t border-border pt-6">
                <Line label="Sous-total" value={formatDzd(subtotal)} />
                <Line label={deliveryMethod === "domicile" ? "Livraison domicile" : "Livraison bureau"} value={shippingCost === 0 ? "Offerte" : formatDzd(shippingCost)} />
                <div className="flex justify-between border-t border-border pt-3">
                  <span className="text-xs uppercase tracking-[0.2em]">Total</span>
                  <span className="font-serif text-2xl">{formatDzd(grandTotal)}</span>
                </div>
              </div>
              {subtotal < FREE_SHIPPING_THRESHOLD && (
                <p className="mt-4 text-[10px] text-muted-foreground">
                  Plus que {formatDzd(FREE_SHIPPING_THRESHOLD - subtotal)} pour la livraison offerte.
                </p>
              )}
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`space-y-1.5 ${className}`}>
      <span className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span>{value}</span>
    </div>
  );
}
