import { supabase } from "@/lib/supabase/client";
import type { GoogleBookResult } from "@/lib/google-books";

export interface BookRow {
  id: string;
  google_books_id: string | null;
  title: string;
  author: string | null;
  page_count: number | null;
  cover_url: string | null;
  published_year: number | null;
  isbn: string | null;
  description: string | null;
}

// Speichert ein Google-Books-Suchergebnis im lokalen Cache (books-Tabelle).
// Bei erneutem Hinzufuegen desselben Buchs wird der vorhandene Eintrag
// anhand von google_books_id wiederverwendet/aktualisiert.
export async function upsertBookFromGoogle(result: GoogleBookResult): Promise<BookRow> {
  const { data, error } = await supabase
    .from("books")
    .upsert(
      {
        google_books_id: result.googleBooksId,
        title: result.title,
        author: result.authors.join(", ") || null,
        page_count: result.pageCount,
        cover_url: result.coverUrl,
        published_year: result.publishedYear,
        isbn: result.isbn,
        description: result.description,
      },
      { onConflict: "google_books_id" }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}
