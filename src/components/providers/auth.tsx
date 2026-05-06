import {
  createContext,
  type PropsWithChildren,
  useEffect,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import { getCurrentAdminRole, supabase } from "@/lib/supabase";
import type { AdminRole } from "@/types";

type AuthContextValue = {
  isAuthenticated: boolean;
  user: User | null;
  role: AdminRole | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
  removeUser: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<AdminRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      setRole(sessionUser ? await getCurrentAdminRole(sessionUser.id) : null);
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      void (async () => {
        setRole(sessionUser ? await getCurrentAdminRole(sessionUser.id) : null);
        setLoading(false);
      })();
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const value: AuthContextValue = {
    isAuthenticated: Boolean(user),
    user,
    role,
    loading,
    signIn: async (email, password) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
    },
    signOut: () => void supabase.auth.signOut(),
    removeUser: () => void supabase.auth.signOut(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
