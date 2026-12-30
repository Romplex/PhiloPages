"use client";

import Link from "next/link";
import { BookOpen, LibraryBig, Search, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/auth-provider";

export function Navbar() {
  const { user, loading, signOut } = useAuth();

  return (
    <header className="border-b border-border/60 bg-card/70 backdrop-blur supports-backdrop-filter:bg-card/50 sticky top-0 z-40">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-heading text-lg font-semibold text-primary">
          <BookOpen className="size-5" />
          PhiloPages
        </Link>

        {!loading && user && (
          <nav className="flex items-center gap-1">
            <Button asChild variant="ghost" size="sm">
              <Link href="/library">
                <LibraryBig className="size-4" />
                Bibliothek
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/search">
                <Search className="size-4" />
                Entdecken
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/profile">
                <User className="size-4" />
                Profil
              </Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => signOut()}>
              <LogOut className="size-4" />
              Abmelden
            </Button>
          </nav>
        )}

        {!loading && !user && (
          <nav className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">Anmelden</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/register">Registrieren</Link>
            </Button>
          </nav>
        )}
      </div>
    </header>
  );
}
