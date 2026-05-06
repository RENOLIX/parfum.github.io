import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Mail, MapPin, MessageCircle, Phone, Send, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { createContactMessage } from "@/lib/supabase";

export default function Contact() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const heroSrc = `${import.meta.env.BASE_URL}contact10.png`;
  const separatorSrc = `${import.meta.env.BASE_URL}separator-gold.png`;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      toast.error("Veuillez remplir le formulaire.");
      return;
    }

    try {
      await createContactMessage({
        name: name.trim(),
        phone: phone.trim(),
        message: message.trim(),
      });
      toast.success("Message envoyé. Nous vous répondrons rapidement.");
      setName("");
      setPhone("");
      setMessage("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Message impossible à envoyer");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroSrc} alt="Osmé contact" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/78 via-black/48 to-black/20" />
        </div>
        <div className="relative mx-auto grid min-h-[560px] max-w-7xl items-center gap-10 px-6 py-20 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="text-white">
            <p className="mb-5 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.45em] text-white/65">
              <Sparkles size={14} />
              Maison Osmé
            </p>
            <h1 className="mb-7 max-w-xl text-5xl font-semibold tracking-tight md:text-7xl">
              Nous contacter
            </h1>
            <p className="max-w-lg text-base font-light leading-8 text-white/72">
              Besoin d'un conseil, d'une commande spéciale ou d'un suivi de livraison ? Notre équipe vous répond avec soin.
            </p>
          </div>

          <form onSubmit={submit} className="rounded-[28px] border border-white/18 bg-white/90 p-6 shadow-[0_28px_90px_-58px_rgba(0,0,0,0.7)] backdrop-blur-md md:p-8">
            <div className="mb-8">
              <p className="mb-2 text-[10px] uppercase tracking-[0.35em] text-accent">Message rapide</p>
              <h2 className="text-2xl font-semibold tracking-tight">Parlez-nous de votre besoin</h2>
            </div>
            <label className="mb-4 block">
              <span className="mb-1.5 block text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Nom complet</span>
              <input value={name} onChange={(event) => setName(event.target.value)} className="field-input bg-white" placeholder="Votre nom" />
            </label>
            <label className="mb-4 block">
              <span className="mb-1.5 block text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Téléphone</span>
              <input value={phone} onChange={(event) => setPhone(event.target.value)} className="field-input bg-white" placeholder="0550 00 00 00" />
            </label>
            <label className="mb-6 block">
              <span className="mb-1.5 block text-[10px] uppercase tracking-[0.22em] text-muted-foreground">Message</span>
              <textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={5} className="field-input resize-none bg-white" placeholder="Votre question..." />
            </label>
            <button className="inline-flex w-full items-center justify-center gap-3 rounded-[18px] bg-black px-6 py-4 text-xs uppercase tracking-[0.28em] text-white transition-opacity hover:opacity-85">
              Envoyer
              <Send size={15} />
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-14 flex justify-center">
          <img src={separatorSrc} alt="" className="w-full max-w-3xl object-contain mix-blend-multiply" />
        </div>
        <div className="grid gap-5 md:grid-cols-4">
          {[
            { icon: Phone, title: "Téléphone", value: "+213 555 00 00 00" },
            { icon: MessageCircle, title: "WhatsApp", value: "Réponse rapide" },
            { icon: Mail, title: "Email", value: "contact@osme-parfums.dz" },
            { icon: Clock, title: "Horaires", value: "Samedi - Jeudi, 9h - 18h" },
          ].map((item) => (
            <div key={item.title} className="rounded-[24px] border border-border bg-card p-6 shadow-sm">
              <item.icon className="mb-6 text-accent" size={24} strokeWidth={1.5} />
              <p className="mb-2 text-[10px] uppercase tracking-[0.28em] text-muted-foreground">{item.title}</p>
              <p className="text-sm font-semibold">{item.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-[28px] border border-border bg-card p-8 shadow-sm">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-accent">
                <MapPin size={22} />
              </div>
              <div>
                <p className="mb-2 text-[10px] uppercase tracking-[0.28em] text-muted-foreground">Livraison</p>
                <h2 className="text-2xl font-semibold tracking-tight">Partout en Algérie</h2>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
                  Livraison à domicile ou au bureau, avec paiement à la réception et confirmation avant expédition.
                </p>
              </div>
            </div>
            <Link to="/collection" className="inline-flex items-center justify-center rounded-[18px] border border-foreground px-6 py-3 text-xs uppercase tracking-[0.24em] transition-colors hover:bg-foreground hover:text-background">
              Voir les parfums
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
