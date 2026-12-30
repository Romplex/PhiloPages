"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Search as SearchIcon, Plus, Check } from "lucide-react";
import { RequireAuth } from "@/components/auth/require-auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BookCover } from "@/components/library/book-cover";
import { useAuth } from "@/lib/auth/auth-provider";
import { searchBooks, type GoogleBookResult } from "@/lib/google-books";
import { upsertBookFromGoogle } from "@/lib/queries/books";
import { addBookToLibrary, fetchLibrary } from "@/lib/queries/library";

export default function SearchPage() {
  return (
    <RequireAuth>
      <SearchContent />
    </RequireAuth>
  );
}

function SearchContent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");

  const { data: library } = useQuery({
    queryKey: ["library", user?.id],
    queryFn: () => fetchLibrary(user!.id),
    enabled: !!user,
  });
  const addedGoogleIds = new Set((library ?? []).map((item) => item.books.google_books_id));

  const { data: results, isLoading } = useQuery({
    queryKey: ["book-search", submittedQuery],
    queryFn: () => searchBooks(submittedQuery),
    enabled: submittedQuery.length > 1,
  });

  const addMutation = useMutation({
    mutationFn: async (result: GoogleBookResult) => {
      const book = await upsertBookFromGoogle(result);
      return addBookToLibrary(user!.id, book.id, "want_to_read");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["library", user?.id] });
      toast.success("Zur Bibliothek hinzugefügt.");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Fehler beim Hinzufügen."),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittedQuery(query.trim());
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-heading text-2xl font-semibold">Bücher entdecken</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Suche nach Titel, Autor oder ISBN – Cover und Details werden automatisch übernommen.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 flex gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="z.B. Der Steppenwolf"
          className="max-w-md"
        />
        <Button type="submit">
          <SearchIcon className="size-4" />
          Suchen
        </Button>
      </form>

      <div className="mt-8">
        {isLoading && <p className="text-sm text-muted-foreground">Suche läuft …</p>}

        {!isLoading && submittedQuery && results?.length === 0 && (
          <p className="text-sm text-muted-foreground">Keine Treffer für &quot;{submittedQuery}&quot;.</p>
        )}

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {results?.map((result) => {
            const alreadyAdded = addedGoogleIds.has(result.googleBooksId);
            return (
              <div key={result.googleBooksId} className="flex flex-col gap-2">
                <BookCover src={result.coverUrl} title={result.title} />
                <div className="flex flex-col gap-1">
                  <p className="line-clamp-2 text-sm leading-snug font-medium">{result.title}</p>
                  {result.authors.length > 0 && (
                    <p className="line-clamp-1 text-xs text-muted-foreground">
                      {result.authors.join(", ")}
                    </p>
                  )}
                  {result.pageCount && (
                    <p className="text-xs text-muted-foreground">{result.pageCount} Seiten</p>
                  )}
                </div>
                <Button
                  size="sm"
                  variant={alreadyAdded ? "secondary" : "default"}
                  disabled={alreadyAdded || addMutation.isPending}
                  onClick={() => addMutation.mutate(result)}
                >
                  {alreadyAdded ? (
                    <>
                      <Check className="size-3.5" />
                      In Bibliothek
                    </>
                  ) : (
                    <>
                      <Plus className="size-3.5" />
                      Hinzufügen
                    </>
                  )}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
