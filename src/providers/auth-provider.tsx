"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import api, { API_URL, setToken } from "@/lib/api";
import { disconnectSocket } from "@/lib/socket";
import { authClient } from "@/lib/auth-client";
import type { AuthUser, SignUpInput } from "@/types/auth";

interface AuthContextValue {
  /** Currently signed-in user, or null when signed out. */
  user: AuthUser | null;
  /** True while the initial session check is running. */
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (input: SignUpInput) => Promise<AuthUser>;
  signOut: () => Promise<void>;
  /** Re-reads the session, refreshes the stored JWT and returns the user. */
  refresh: () => Promise<AuthUser | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Keeps the BetterAuth session and the API JWT in sync for the whole app.
 * The session cookie proves who you are to BetterAuth; the JWT is what our
 * Express API verifies on every protected request (Challenge 3).
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const { data: session } = await authClient.getSession();
      if (!session?.user) {
        setUser(null);
        setToken(null);
        return null;
      }

      // Exchange the BetterAuth session for an API JWT
      const response = await fetch(`${API_URL}/api/auth/token`, {
        credentials: "include",
      });
      if (!response.ok) {
        setUser(null);
        setToken(null);
        return null;
      }
      const { token } = (await response.json()) as { token: string };
      setToken(token);

      // Authoritative profile (role, seller status, ban check)
      const { data } = await api.get<{ user: AuthUser }>("/api/users/me");
      setUser(data.user);
      return data.user;
    } catch {
      setUser(null);
      setToken(null);
      return null;
    }
  }, []);

  useEffect(() => {
    void refresh().finally(() => setLoading(false));
  }, [refresh]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) throw new Error(error.message || "Invalid email or password.");

      const me = await refresh();
      if (!me) throw new Error("Signed in, but the session could not be loaded.");
      return me;
    },
    [refresh],
  );

  const signUp = useCallback(
    async (input: SignUpInput) => {
      const { error } = await authClient.signUp.email({
        name: input.name,
        email: input.email,
        password: input.password,
        image: input.image,
        role: input.role,
        phone: input.phone ?? "",
        address: input.address ?? "",
      });
      if (error) throw new Error(error.message || "Could not create your account.");

      const me = await refresh();
      if (!me) throw new Error("Account created, but the session could not be loaded.");
      return me;
    },
    [refresh],
  );

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      setToken(null);
      setUser(null);
      disconnectSocket();
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, signIn, signUp, signOut, refresh }),
    [user, loading, signIn, signUp, signOut, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
