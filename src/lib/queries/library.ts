import { supabase } from "@/lib/supabase/client";
import type { BookRow } from "./books";
import { getNextShelfPlacement } from "./shelf";

export type LibraryStatus = "want_to_read" | "reading" | "read";

export interface UserBookRow {
  id: string;
  user_id: string;
  book_id: string;
  status: LibraryStatus;
  custom_cover_url: string | null;
  rating: number | null;
  review_text: string | null;
  progress_pages: number | null;
  shelf_id: string | null;
  // Regal-Reihe (0-basiert); position_in_shelf ist die Reihenfolge innerhalb
  // dieser Reihe, nicht mehr global über das ganze Regal.
  shelf_row: number;
  position_in_shelf: number;
  started_at: string | null;
  finished_at: string | null;
  created_at: string;
  books: BookRow;
}

const SELECT_WITH_BOOK = "*, books(*)";

export async function fetchLibrary(userId: string): Promise<UserBookRow[]> {
  const { data, error } = await supabase
    .from("user_books")
    .select(SELECT_WITH_BOOK)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as UserBookRow[];
}

export async function addBookToLibrary(
  userId: string,
  bookId: string,
  status: LibraryStatus = "want_to_read"
): Promise<UserBookRow> {
  // Neues Buch bekommt einen freien Platz am Regalende statt immer Reihe 0,
  // Position 0 – sonst würde es ein vorhandenes Buch dort verdecken.
  const placement = await getNextShelfPlacement(userId);
  const { data, error } = await supabase
    .from("user_books")
    .insert({ user_id: userId, book_id: bookId, status, ...placement })
    .select(SELECT_WITH_BOOK)
    .single();
  if (error) {
    if (error.code === "23505") {
      throw new Error("Dieses Buch ist schon in deiner Bibliothek.");
    }
    throw error;
  }
  return data as unknown as UserBookRow;
}

export interface UserBookPatch {
  status?: LibraryStatus;
  rating?: number | null;
  review_text?: string | null;
  progress_pages?: number | null;
  custom_cover_url?: string | null;
  started_at?: string | null;
  finished_at?: string | null;
}

export async function updateUserBook(id: string, patch: UserBookPatch): Promise<UserBookRow> {
  const { data, error } = await supabase
    .from("user_books")
    .update(patch)
    .eq("id", id)
    .select(SELECT_WITH_BOOK)
    .single();
  if (error) throw error;
  return data as unknown as UserBookRow;
}

export async function removeFromLibrary(id: string): Promise<void> {
  const { error } = await supabase.from("user_books").delete().eq("id", id);
  if (error) throw error;
}

// Laedt ein eigenes Cover in den "book-covers"-Bucket hoch (Pfad beginnt mit
// der user_id, damit die Storage-Policies greifen) und gibt die oeffentliche
// URL zurueck.
export async function uploadCustomCover(
  userId: string,
  userBookId: string,
  file: File
): Promise<string> {
  const ext = file.name.split(".").pop() ?? "jpg";
  const path = `${userId}/${userBookId}.${ext}`;
  const { error } = await supabase.storage
    .from("book-covers")
    .upload(path, file, { upsert: true, cacheControl: "3600" });
  if (error) throw error;
  const { data } = supabase.storage.from("book-covers").getPublicUrl(path);
  return data.publicUrl;
}
