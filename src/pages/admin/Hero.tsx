import { useEffect, useState } from "react";
import { Check, ImageIcon, Upload } from "lucide-react";
import { toast } from "sonner";
import { getHeroImage, saveHeroImage } from "@/lib/supabase";
import { Button } from "@/components/ui/button";

export default function AdminHero() {
  const [url, setUrl] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    void getHeroImage().then((image) => setUrl(image ?? ""));
  }, []);

  async function save() {
    await saveHeroImage(url);
    setSaved(true);
    toast.success("Image hero mise à jour");
  }

  return (
    <div className="max-w-3xl p-8">
      <div className="mb-10">
        <p className="mb-2 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Apparence</p>
        <h1 className="font-serif text-4xl font-light">Photo Hero</h1>
        <p className="mt-3 text-sm font-light text-muted-foreground">Collez l'URL d'une image haute résolution pour la page d'accueil.</p>
      </div>

      <div className="mb-6">
        <p className="mb-3 text-[9px] uppercase tracking-[0.3em] text-muted-foreground">Aperçu</p>
        <div className="relative aspect-video w-full overflow-hidden border border-border bg-secondary">
          {url ? (
            <img src={url} alt="Hero" className="h-full w-full object-cover" />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground">
              <ImageIcon size={32} strokeWidth={1.5} className="mb-3" />
              <p className="text-sm tracking-wider">Aucune image configurée</p>
            </div>
          )}
        </div>
      </div>

      <input value={url} onChange={(event) => { setUrl(event.target.value); setSaved(false); }} placeholder="https://..." className="field-input mb-4" />
      <Button onClick={() => void save()} disabled={!url} className="gap-2 text-xs tracking-wider">
        {saved ? <Check size={14} /> : <Upload size={14} />}
        {saved ? "Sauvegardé" : "Sauvegarder cette image"}
      </Button>
    </div>
  );
}
