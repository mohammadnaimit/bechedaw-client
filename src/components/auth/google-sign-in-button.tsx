"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { authClient } from "@/lib/auth-client";

/**
 * "Continue with Google" sign-in. The button only appears once
 * GET /api/config reports that GOOGLE_CLIENT_ID/SECRET exist on the server,
 * so a fresh setup without OAuth credentials never shows a dead button.
 */
export default function GoogleSignInButton({ callbackURL = "/" }: { callbackURL?: string }) {
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const { data } = await api.get<{ googleLogin: boolean }>("/api/config");
        if (active && data.googleLogin) setEnabled(true);
      } catch {
        // Config unreachable → keep the button hidden; email login still works.
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (!enabled) return null;

  async function handleGoogle() {
    if (busy) return;
    setBusy(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL,
      });
      // On success the browser is redirected to Google and never returns here.
      if (error) throw new Error(error.message || "Google sign-in failed.");
      setBusy(false);
    } catch (err) {
      toast.error("Could not start Google sign-in", {
        description: err instanceof Error ? err.message : "Please try again.",
      });
      setBusy(false);
    }
  }

  return (
    <Button type="button" variant="outline" className="w-full" onClick={() => void handleGoogle()} disabled={busy}>
      {busy ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
          <path
            fill="#4285F4"
            d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.81Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.1A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56v-3.1H1.26a12 12 0 0 0 0 10.76l4.01-3.1Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.76c1.77 0 3.35.61 4.6 1.8l3.44-3.44A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.26 6.62l4.01 3.1C6.22 6.87 8.87 4.76 12 4.76Z"
          />
        </svg>
      )}
      Continue with Google
    </Button>
  );
}
