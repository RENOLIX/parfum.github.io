import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
      <div>
        <p className="mb-3 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">404</p>
        <h1 className="font-serif text-4xl">Page introuvable</h1>
        <Link to="/" className="mt-8 inline-block text-xs uppercase tracking-[0.2em] underline underline-offset-4">
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}
