"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-provider";

// Static Export hat keinen Server, der vor dem Rendern pruefen koennte, ob
// jemand eingeloggt ist – daher wird clientseitig nach /login umgeleitet.
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-center text-muted-foreground">Lädt …</div>;
  }

  return <>{children}</>;
}
