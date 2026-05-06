import { Link } from "react-router-dom";
import { ArrowRight, FlaskConical, Gem, Sparkles } from "lucide-react";

export default function ArtDuParfum() {
  const heroSrc = `${import.meta.env.BASE_URL}hero-osme.png`;
  const separatorSrc = `${import.meta.env.BASE_URL}separator-gold.png`;

  return (
    <div className="min-h-screen bg-background">
      <section className="relative min-h-[620px] overflow-hidden">
        <img src={heroSrc} alt="Osmé Parfums" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/10" />
        <div className="relative z-10 mx-auto flex min-h-[620px] max-w-7xl items-center px-6">
          <div className="max-w-xl text-white">
            <p className="mb-5 text-[10px] uppercase tracking-[0.5em] text-white/60">Maison Osmé</p>
            <h1 className="mb-8 text-5xl font-light leading-tight md:text-7xl">L'Art du Parfum</h1>
            <p className="text-base font-light leading-8 text-white/72">
              Une fragrance Osmé commence par une matière rare, puis se construit par couches: éclat, cœur, profondeur et sillage.
            </p>
            <Link
              to="/collection"
              className="mt-10 inline-flex items-center gap-3 bg-white px-8 py-4 text-xs uppercase tracking-[0.3em] text-black transition-opacity hover:opacity-90"
            >
              Découvrir la collection
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-16 flex justify-center">
          <img src={separatorSrc} alt="" className="w-full max-w-3xl object-contain mix-blend-multiply" />
        </div>

        <div className="grid gap-px overflow-hidden border border-border bg-border md:grid-cols-3">
          {[
            {
              icon: Gem,
              title: "Matières nobles",
              text: "Chaque note est choisie pour sa pureté, sa tenue et sa capacité à raconter une émotion précise.",
            },
            {
              icon: FlaskConical,
              title: "Composition maîtrisée",
              text: "Les accords sont travaillés avec précision pour obtenir un parfum équilibré, élégant et durable.",
            },
            {
              icon: Sparkles,
              title: "Sillage signature",
              text: "Le résultat final doit être reconnaissable, raffiné et agréable dans les vrais moments du quotidien.",
            },
          ].map((item) => (
            <div key={item.title} className="bg-background p-10">
              <item.icon className="mb-8 text-accent" size={28} strokeWidth={1.4} />
              <h2 className="mb-4 text-2xl font-light">{item.title}</h2>
              <p className="text-sm font-light leading-7 text-muted-foreground">{item.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
