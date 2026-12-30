import { supabase } from "@/lib/supabase/client";
import type { UserBookRow } from "./library";

const SELECT_WITH_BOOK = "*, books(*)";

export async function fetchShelfBooks(userId: string): Promise<UserBookRow[]> {
  const { data, error } = await supabase
    .from("user_books")
    .select(SELECT_WITH_BOOK)
    .eq("user_id", userId)
    .order("position_in_shelf", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as UserBookRow[];
}

// Speichert die neue Reihenfolge nach Drag & Drop. Supabase/PostgREST kann
// keinen Bulk-Update mit unterschiedlichen Werten pro Zeile in einem Call,
// daher einzelne Updates parallel abfeuern (Bibliotheksgroesse ist klein
// genug, dass das unproblematisch ist).
export async function persistShelfOrder(orderedIds: string[]): Promise<void> {
  const updates = orderedIds.map((id, index) =>
    supabase.from("user_books").update({ position_in_shelf: index }).eq("id", id)
  );
  const results = await Promise.all(updates);
  const failed = results.find((r) => r.error);
  if (failed?.error) throw failed.error;
}
