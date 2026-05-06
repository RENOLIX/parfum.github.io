import { FormEvent, useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Inbox, LayoutDashboard, LogOut, Package, ShoppingBag, Users } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/use-auth";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Parfums", icon: Package, end: false },
  { to: "/admin/orders", label: "Commandes", icon: ShoppingBag, end: false },
  { to: "/admin/users", label: "Utilisateurs", icon: Users, end: false },
  { to: "/admin/messages", label: "Messages", icon: Inbox, end: false },
];

export default function AdminLayout() {
  const { user, role, loading, signIn, signOut } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const logoSrc = `${import.meta.env.BASE_URL}logo-osme.png`;

  useEffect(() => {
    if (user && role === "customer") toast.error("Ce compte n'a pas accès à l'administration.");
  }, [role, user]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await signIn(email, password);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Connexion impossible");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="min-h-screen bg-background" />;

  if (!user || role === "customer" || role === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6">
        <form onSubmit={submit} className="w-full max-w-sm border border-border bg-card p-8">
          <img src={logoSrc} alt="Osmé" className="mx-auto mb-5 h-24 w-24 rounded-full object-cover ring-2 ring-accent/40" />
          <p className="mb-2 text-center text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Administration</p>
          <h1 className="mb-8 text-center font-serif text-3xl">Connexion</h1>
          <label className="mb-4 block">
            <span className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Email</span>
            <input className="field-input" value={email} onChange={(event) => setEmail(event.target.value)} type="email" />
          </label>
          <label className="mb-6 block">
            <span className="mb-1 block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Mot de passe</span>
            <input className="field-input" value={password} onChange={(event) => setPassword(event.target.value)} type="password" />
          </label>
          <button disabled={submitting} className="w-full bg-foreground py-3 text-xs uppercase tracking-[0.25em] text-background">
            {submitting ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <aside className="flex w-64 flex-col border-r border-sidebar-border bg-sidebar/95 text-sidebar-foreground shadow-[18px_0_60px_-50px_rgba(0,0,0,0.45)]">
        <div className="border-b border-sidebar-border px-6 py-6">
          <img src={logoSrc} alt="Osmé" className="mb-3 h-20 w-20 rounded-full object-cover ring-2 ring-sidebar-primary/45" />
          <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-sidebar-foreground/50">Administration</p>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-3 py-2.5 text-xs uppercase tracking-[0.15em] transition-colors ${
                  isActive
                    ? "bg-sidebar-accent text-sidebar-primary font-medium"
                    : "text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                }`
              }
            >
              <item.icon size={15} strokeWidth={1.5} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-sidebar-border px-3 py-4">
          <div className="mb-2 px-3 py-2">
            <p className="truncate text-xs text-sidebar-foreground/70">{user.email}</p>
            <p className="text-[10px] capitalize tracking-wider text-sidebar-primary">{role}</p>
          </div>
          <button onClick={signOut} className="flex w-full cursor-pointer items-center gap-2 px-3 py-2 text-xs uppercase tracking-[0.15em] text-sidebar-foreground/50 transition-colors hover:text-sidebar-foreground">
            <LogOut size={13} strokeWidth={1.5} />
            Déconnexion
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto bg-background">
        <Outlet />
      </main>
    </div>
  );
}
