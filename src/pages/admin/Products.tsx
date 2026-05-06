import { FormEvent, useEffect, useRef, useState } from "react";
import { GripVertical, ImageIcon, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteProduct, fetchAdminProducts, saveProduct, uploadProductImage } from "@/lib/supabase";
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
  imageUrls: string[];
  active: boolean;
};

const empty: ProductForm = {
  id: "",
  name: "",
  brand: "MAISON OSMÉ",
  price: "",
  size: "100 ml",
  category: "unisexe",
  notesTop: "",
  notesHeart: "",
  notesBase: "",
  description: "",
  badge: "",
  stock: "100",
  imageUrls: [],
  active: true,
};

export default function AdminProducts() {
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(empty);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const gallery = [...form.imageUrls, ...imagePreviews].filter(Boolean);

  const reload = () => fetchAdminProducts().then(setProducts).catch((error: Error) => toast.error(error.message));

  useEffect(() => {
    void reload();
  }, []);

  function resetForm() {
    setEditingId(null);
    setForm(empty);
    setImageFiles([]);
    setImagePreviews([]);
  }

  function handleEdit(product: ProductRecord) {
    const imageUrls = product.imageUrls?.length ? product.imageUrls : [product.imageUrl].filter(Boolean);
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
      imageUrls,
      active: product.active,
    });
    setImageFiles([]);
    setImagePreviews([]);
    setShowForm(true);
  }

  function chooseImages(files?: FileList | null) {
    const selected = Array.from(files ?? []).filter((file) => file.type.startsWith("image/"));
    if (!selected.length) {
      toast.error("Veuillez choisir une ou plusieurs images.");
      return;
    }

    setImageFiles((current) => [...current, ...selected]);
    setImagePreviews((current) => [...current, ...selected.map((file) => URL.createObjectURL(file))]);
  }

  function removeExistingImage(index: number) {
    setForm((current) => ({
      ...current,
      imageUrls: current.imageUrls.filter((_, imageIndex) => imageIndex !== index),
    }));
  }

  function removeNewImage(index: number) {
    setImageFiles((current) => current.filter((_, imageIndex) => imageIndex !== index));
    setImagePreviews((current) => current.filter((_, imageIndex) => imageIndex !== index));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const id = editingId ?? (form.id.trim() || makeSafeId(form.name));
    setSaving(true);

    try {
      const uploadedUrls = await Promise.all(imageFiles.map((file) => uploadProductImage(file, id)));
      const imageUrls = [...form.imageUrls, ...uploadedUrls].filter(Boolean);

      if (!imageUrls.length) {
        toast.error("Veuillez ajouter au moins une photo du parfum.");
        return;
      }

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
        imageUrl: imageUrls[0],
        imageUrls,
        active: form.active,
      });
      toast.success(editingId ? "Parfum mis à jour" : "Parfum créé");
      setShowForm(false);
      resetForm();
      void reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sauvegarde impossible");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("Supprimer ce parfum ?")) return;
    await deleteProduct(id);
    toast.success("Parfum supprimé");
    void reload();
  }

  return (
    <div className="p-8">
      <div className="mb-10 flex items-center justify-between">
        <div>
          <p className="mb-2 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Catalogue</p>
          <h1 className="text-4xl font-semibold tracking-tight">Parfums</h1>
        </div>
        <Button onClick={() => { setShowForm(true); resetForm(); }} className="gap-2 rounded-[18px] text-xs tracking-wider">
          <Plus size={14} />
          Ajouter
        </Button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-black/50 px-4 py-10">
          <form onSubmit={submit} className="w-full max-w-3xl space-y-6 rounded-[28px] border border-border bg-background p-8 shadow-2xl">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-2xl font-semibold tracking-tight">{editingId ? "Modifier le parfum" : "Nouveau parfum"}</h2>
              <button type="button" onClick={() => setShowForm(false)} className="cursor-pointer"><X size={18} /></button>
            </div>

            <div>
              <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Photos du parfum</p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="relative flex min-h-56 w-full items-center justify-center overflow-hidden rounded-[24px] border border-dashed border-border bg-card px-5 py-8 transition-colors hover:border-accent"
              >
                {gallery.length ? (
                  <span className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
                    {gallery.map((image, index) => (
                      <span key={`${image}-${index}`} className="relative block aspect-square overflow-hidden rounded-[18px] bg-secondary">
                        <img src={image} alt="" className="h-full w-full object-cover" />
                        <span className="absolute left-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-foreground">
                          <GripVertical size={13} />
                        </span>
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="flex flex-col items-center gap-3 text-muted-foreground">
                    <ImageIcon size={28} strokeWidth={1.5} />
                    <span className="text-xs uppercase tracking-[0.22em]">Choisir depuis PC ou téléphone</span>
                    <span className="text-[11px] text-muted-foreground/70">Vous pouvez sélectionner plusieurs photos</span>
                  </span>
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(event) => chooseImages(event.target.files)}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-accent"
              >
                <Upload size={14} />
                Ajouter des photos
              </button>

              {gallery.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {form.imageUrls.map((image, index) => (
                    <button
                      type="button"
                      key={`saved-${image}-${index}`}
                      onClick={() => removeExistingImage(index)}
                      className="rounded-full border border-border px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground hover:text-destructive"
                    >
                      Supprimer photo {index + 1}
                    </button>
                  ))}
                  {imagePreviews.map((image, index) => (
                    <button
                      type="button"
                      key={`new-${image}-${index}`}
                      onClick={() => removeNewImage(index)}
                      className="rounded-full border border-border px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] text-muted-foreground hover:text-destructive"
                    >
                      Retirer nouvelle {index + 1}
                    </button>
                  ))}
                </div>
              )}
            </div>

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
              <Button type="submit" disabled={saving} className="flex-1 rounded-[18px] text-xs tracking-wider">{saving ? "Sauvegarde..." : editingId ? "Mettre à jour" : "Créer le parfum"}</Button>
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)} className="rounded-[18px] text-xs tracking-wider">Annuler</Button>
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-[24px] border border-border bg-card shadow-sm">
        {products.map((product) => (
          <div key={product.id} className="flex items-center gap-4 border-b border-border px-6 py-4 last:border-b-0">
            <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-2xl bg-secondary">
              <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{product.name}</p>
              <p className="text-xs text-muted-foreground">{product.category} · {product.size} · {(product.imageUrls?.length ?? 1)} photo{(product.imageUrls?.length ?? 1) > 1 ? "s" : ""}</p>
            </div>
            <div className="flex-shrink-0 text-right">
              <p className="text-lg font-semibold">{formatDzd(product.price)}</p>
              <p className="text-xs text-muted-foreground">Stock: {product.stock}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-[9px] uppercase tracking-wider ${product.active ? "bg-green-100 text-green-800" : "bg-secondary text-muted-foreground"}`}>
              {product.active ? "Actif" : "Inactif"}
            </span>
            <button onClick={() => handleEdit(product)} className="cursor-pointer transition-opacity hover:opacity-60"><Pencil size={14} strokeWidth={1.5} /></button>
            <button onClick={() => void remove(product.id)} className="cursor-pointer transition-colors hover:text-destructive"><Trash2 size={14} strokeWidth={1.5} /></button>
          </div>
        ))}
        {products.length === 0 && <p className="px-6 py-12 text-center text-sm text-muted-foreground">Aucun parfum. Cliquez sur "Ajouter" pour commencer.</p>}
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
