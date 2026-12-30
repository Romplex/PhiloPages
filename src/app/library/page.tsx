"use client";

import Link from "next/link";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, LibraryBig } from "lucide-react";
import { RequireAuth } from "@/components/auth/require-auth";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookCard } from "@/components/library/book-card";
import { BookDetailDialog } from "@/components/library/book-detail-dialog";
import { useAuth } from "@/lib/auth/auth-provider";
import { fetchLibrary, type LibraryStatus, type UserBookRow } from "@/lib/queries/library";
import { STATUS_LABELS, STATUS_ORDER } from "@/lib/library-labels";

export default function LibraryPage() {
  return (
    <RequireAuth>
      <LibraryContent />
    </RequireAuth>
  );
}

function LibraryContent() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<LibraryStatus>("reading");
  const [selected, setSelected] = useState<UserBookRow | null>(null);

  const { data: library, isLoading } = useQuery({
    queryKey: ["library", user?.id],
    queryFn: () => fetchLibrary(user!.id),
    enabled: !!user,
  });

  const items = (library ?? []).filter((item) => item.status === activeTab);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">Meine Bibliothek</h1>
          <p className="text-sm text-muted-foreground">Deine Bücher, sortiert nach Status.</p>
        </div>
        <Button asChild>
          <Link href="/search">
            <Search className="size-4" />
            Buch hinzufügen
          </Link>
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as LibraryStatus)}>
        <TabsList>
          {STATUS_ORDER.map((status) => (
            <TabsTrigger key={status} value={status}>
              {STATUS_LABELS[status]}
              {library && (
                <span className="ml-1 text-xs text-muted-foreground">
                  ({library.filter((i) => i.status === status).length})
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="mt-6">
        {isLoading && <p className="text-sm text-muted-foreground">Lädt …</p>}

        {!isLoading && items.length === 0 && (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
            <LibraryBig className="size-8" />
            <p>Hier ist noch nichts eingeräumt.</p>
            <Button asChild variant="outline" size="sm">
              <Link href="/search">Bücher entdecken</Link>
            </Button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {items.map((item) => (
            <BookCard key={item.id} item={item} onClick={() => setSelected(item)} />
          ))}
        </div>
      </div>

      <BookDetailDialog item={selected} open={!!selected} onOpenChange={(open) => !open && setSelected(null)} />
    </div>
  );
}
