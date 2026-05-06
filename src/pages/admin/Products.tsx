import { FormEvent, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteProduct, fetchAdminProducts, saveProduct, seedDefaultProducts } from "@/lib/supabase";
import { formatDzd, makeSafeId } from "@/lib/utils";
import type { ProductCategory, ProductRecord } from "@/types";

type ProductForm = {
  id: string;
  name: string;
  brand: string;
  price: string;
  size: string;
  category: ProductCategory;
  notesTop: string;
  notesHeart: string;
  notesBase: string;
  description: string;
  badge: string;
  stock: string;
  imageUrl: string;
  active: boolean;
};

const empty: ProductForm = {
  id: "",
  name: "",
  brand: "MAISON ÉLIXIR",
  price: "",
  size: "100 ml",
  category: "unisexe",
  notesTop: "",
  notesHeart: "",
  notesBase: "",
  description: "",
  badge: "",
  stock: "100",
  imageUrl: "",
  active: true,
};

export default function AdminProducts() {
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(empty);

  const reload = () => fetchAdminProducts().then(setProducts).catch((error: Error) => toast.error(error.message));

  useEffect(() => {
    void reload();
  }, []);

  function handleEdit(product: ProductRecord) {
    setEditingId(product.id);
    setForm({
      id: product.id,
      name: product.name,
      brand: product.brand,
      price: String(product.price),
      size: product.size,
      category: product.category,
      notesTop: product.notesTop.join(", "),
      notesHeart: product.notesHeart.join(", "),
      notesBase: product.notesBase.join(", "),
      description: product.description,
      badge: product.badge ?? "",
      stock: String(product.stock),
      imageUrl: product.imageUrl,
      active: product.active,
    });
    setShowForm(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const id = editingId ?? (form.id.trim() || makeSafeId(form.name));
    try {
      await saveProduct({
        id,
        name: form.name.trim(),
        brand: form.brand.trim(),
        price: Number(form.price),
        size: form.size.trim(),
        category: form.category,
        notesTop: splitNotes(form.notesTop),
        notesHeart: splitNotes(form.notesHeart),
        notesBase: splitNotes(form.notesBase),
        description: form.description.trim(),
        badge: form.badge.trim() || undefined,
        stock: Number(form.stock),
        imageUrl: form.imageUrl.trim(),
        active: form.active,
      });
      toast.success(editingId ? "Parfum mis à jour" : "Parfum créé");
      setShowForm(false);
      setEditingId(null);
      setForm(empty);
      void reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sauvegarde impossible");
    }
  }

  async function remove(id: string) {
    if (!confirm("Supprimer ce parfum ?")) return;
    await deleteProduct(id);
    toast.success("Parfum supprimé");
    void reload();
  }

  async function seed() {
    await seedDefaultProducts();
    toast.success("Produits par défaut ajoutés");
    void reload();
  }

  return (
    <div className="p-8">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <p className="mb-2 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Catalogue</p>
          <h1 className="font-serif text-4xl font-light">Parfums</h1>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => void seed()} className="text-xs tracking-wider">Remplir</Button>
          <Button onClick={() => { setShowForm(true); setEditingId(null); setForm(empty); }} className="gap-2 text-xs tracking-wider">
            <Plus size={14} />
            Ajouter
          </Button>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-black/50 px-4 py-10">
          <form onSubmit={submit} className="w-full max-w-2xl space-y-6 border border-border bg-background p-8">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-light">{editingId ? "Modifier le parfum" : "Nouveau parfum"}</h2>
              <button type="button" onClick={() => setShowForm(false)} className="cursor-pointer"><X size={18} /></button>
            </div>

            <Field label="Photo du parfum (URL)">
              <input value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} required className="field-input" placeholder="https://..." />
            </Field>
            {form.imageUrl && <img src={form.imageUrl} alt="" className="h-44 w-full object-cover" />}

            <div className="grid grid-cols-2 gap-4">
              <Field label="Nom du parfum"><input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required className="field-input" /></Field>
              <Field label="Marque"><input value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} required className="field-input" /></Field>
              <Field label="Prix (DA)"><input type="number" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required className="field-input" /></Field>
              <Field label="Taille"><input value={form.size} onChange={(event) => setForm({ ...form, size: event.target.value })} required className="field-input" /></Field>
              <Field label="Catégorie">
                <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as ProductCategory })} className="field-input">
                  <option value="femme">Femme</option>
                  <option value="homme">Homme</option>
                  <option value="unisexe">Unisexe</option>
                </select>
              </Field>
              <Field label="Badge"><input value={form.badge} onChange={(event) => setForm({ ...form, badge: event.target.value })} className="field-input" placeholder="Nouveau, Bestseller..." /></Field>
              <Field label="Stock"><input type="number" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} required className="field-input" /></Field>
              <label className="flex items-center gap-2 pt-6 text-sm">
                <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />
                Actif
              </label>
            </div>

            <Field label="Notes de tête"><input value={form.notesTop} onChange={(event) => setForm({ ...form, notesTop: event.target.value })} className="field-input" /></Field>
            <Field label="Notes de cœur"><input value={form.notesHeart} onChange={(event) => setForm({ ...form, notesHeart: event.target.value })} className="field-input" /></Field>
            <Field label="Notes de fond"><input value={form.notesBase} onChange={(event) => setForm({ ...form, notesBase: event.target.value })} className="field-input" /></Field>
            <Field label="Description"><textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required rows={3} className="field-input resize-none" /></Field>

            <div className="flex gap-3 pt-2">
              <Button type="submit" className="flex-1 text-xs tracking-wider">{editingId ? "Mettre à jour" : "Créer le parfum"}</Button>
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)} className="text-xs tracking-wider">Annuler</Button>
            </div>
          </form>
        </div>
      )}

      <div className="divide-y divide-border border border-border">
        {products.map((product) => (
          <div key={product.id} className="flex items-center gap-4 px-6 py-4">
            <div className="h-14 w-14 flex-shrink-0 overflow-hidden bg-secondary">
              <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{product.name}</p>
              <p className="text-xs text-muted-foreground">{product.category} · {product.size}</p>
            </div>
            <div className="flex-shrink-0 text-right">
              <p className="font-serif text-lg">{formatDzd(product.price)}</p>
              <p className="text-xs text-muted-foreground">Stock: {product.stock}</p>
            </div>
            <span className={`px-3 py-1 text-[9px] uppercase tracking-wider ${product.active ? "bg-green-100 text-green-800" : "bg-secondary text-muted-foreground"}`}>
              {product.active ? "Actif" : "Inactif"}
            </span>
            <button onClick={() => handleEdit(product)} className="cursor-pointer transition-opacity hover:opacity-60"><Pencil size={14} strokeWidth={1.5} /></button>
            <button onClick={() => void remove(product.id)} className="cursor-pointer transition-colors hover:text-destructive"><Trash2 size={14} strokeWidth={1.5} /></button>
          </div>
        ))}
        {products.length === 0 && <p className="px-6 py-12 text-center text-sm text-muted-foreground">Aucun parfum. Cliquez sur "Remplir" ou "Ajouter".</p>}
      </div>
    </div>
  );
}

function splitNotes(value: string) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-1.5">
      <span className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
