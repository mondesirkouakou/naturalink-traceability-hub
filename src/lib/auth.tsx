import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { supabase } from "@/lib/supabase";
import type { Session, User } from "@supabase/supabase-js";

export type Role = "Super Admin" | "Collecteur" | "Producteur";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar: string;
};

type AuthCtx = {
  user: AuthUser | null;
  session: Session | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

function toAuthUser(supabaseUser: User): AuthUser {
  const email = supabaseUser.email ?? "";
  const meta = supabaseUser.user_metadata ?? {};
  const name =
    meta.full_name ??
    meta.name ??
    email.split("@")[0].replace(/\b\w/g, (c: string) => c.toUpperCase()) ??
    "Admin";

  return {
    id: supabaseUser.id,
    name,
    email,
    role: (meta.role as Role) ?? "Collecteur",
    avatar:
      meta.avatar_url ??
      `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(email)}`,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Récupère la session existante au chargement
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ? toAuthUser(data.session.user) : null);
      setLoading(false);
    });

    // Écoute les changements de session (login, logout, refresh token)
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user ? toAuthUser(newSession.user) : null);
      setLoading(false);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <Ctx.Provider
      value={{
        user,
        session,
        isAuthenticated: !!user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used within AuthProvider");
  return c;
}
