import { FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";
import { createAdminUser, fetchAdminUsers, updateAdminUserRole } from "@/lib/supabase";
import type { AdminRole, AdminUserRecord } from "@/types";

const ROLE_OPTIONS: { value: AdminRole; label: string; desc: string }[] = [
  { value: "admin", label: "Admin", desc: "Accès total" },
  { value: "employee", label: "Employé", desc: "Produits & commandes" },
  { value: "customer", label: "Client", desc: "Boutique uniquement" },
];

export default function AdminUsers() {
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>("employee");

  const reload = () => fetchAdminUsers().then(setUsers).catch((error: Error) => toast.error(error.message));

  useEffect(() => {
    void reload();
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      await createAdminUser(email, password, role);
      toast.success("Utilisateur créé");
      setEmail("");
      setPassword("");
      void reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Création impossible");
    }
  }

  async function handleRole(userId: string, nextRole: AdminRole) {
    await updateAdminUserRole(userId, nextRole);
    toast.success("Rôle mis à jour");
    void reload();
  }

  return (
    <div className="p-8">
      <div className="mb-10">
        <p className="mb-2 text-[10px] uppercase tracking-[0.4em] text-muted-foreground">Équipe & Clients</p>
        <h1 className="font-serif text-4xl font-light">Utilisateurs</h1>
      </div>

      <form onSubmit={submit} className="mb-10 grid gap-4 border border-border p-6 md:grid-cols-[1fr_1fr_180px_160px]">
        <input value={email} onChange={(event) => setEmail(event.target.value)} required type="email" placeholder="email@exemple.com" className="field-input" />
        <input value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} type="password" placeholder="Mot de passe" className="field-input" />
        <select value={role} onChange={(event) => setRole(event.target.value as AdminRole)} className="field-input">
          {ROLE_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <button className="bg-foreground px-4 py-3 text-xs uppercase tracking-[0.2em] text-background">Créer</button>
      </form>

      <div className="mb-10 grid grid-cols-3 gap-4">
        {ROLE_OPTIONS.map((item) => (
          <div key={item.value} className="border border-border p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-[0.2em]">{item.label}</p>
            <p className="text-xs text-muted-foreground">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="divide-y divide-border border border-border">
        {users.map((user) => (
          <div key={user.userId} className="flex items-center gap-4 px-6 py-4">
            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center bg-accent/20 text-sm font-medium text-accent">
              {(user.email ?? "?")[0]?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user.email}</p>
              <p className="truncate text-xs text-muted-foreground">{user.userId}</p>
            </div>
            <select value={user.role} onChange={(event) => void handleRole(user.userId, event.target.value as AdminRole)} className="cursor-pointer border border-border bg-background px-3 py-1.5 text-xs">
              {ROLE_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </div>
        ))}
        {users.length === 0 && <p className="px-6 py-12 text-center text-sm text-muted-foreground">Aucun utilisateur.</p>}
      </div>

      <p className="mt-6 text-xs leading-6 text-muted-foreground">
        Note: la création sans vérification email dépend du réglage Supabase Auth "Confirm email". Avec une clé publishable, le site ne peut pas confirmer automatiquement les emails côté navigateur.
      </p>
    </div>
  );
}
