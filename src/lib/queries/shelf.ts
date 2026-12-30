import { supabase } from "@/lib/supabase/client";
import type { UserBookRow } from "./library";

const SELECT_WITH_BOOK = "*, books(*)";

// Richtwert, ab wie vielen Büchern eine Reihe "voll" gilt – nur relevant, um
// einem neu hinzugefügten Buch einen plausiblen freien Platz zuzuweisen
// (siehe getNextShelfPlacement); begrenzt die Platzierung sonst nicht.
const MAX_PER_ROW = 7;

export async function fetchShelfBooks(userId: string): Promise<UserBookRow[]> {
  const { data, error } = await supabase
    .from("user_books")
    .select(SELECT_WITH_BOOK)
    .eq("user_id", userId)
    .order("shelf_row", { ascending: true })
    .order("position_in_shelf", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as UserBookRow[];
}

// Speichert die neue Reihenfolge nach Drag & Drop für eine oder zwei
// betroffene Regal-Reihen (Quelle + Ziel bei reihenübergreifendem Ziehen).
// Supabase/PostgREST kann keinen Bulk-Update mit unterschiedlichen Werten pro
// Zeile in einem Call, daher einzelne Updates parallel abfeuern
// (Bibliotheksgroesse ist klein genug, dass das unproblematisch ist).
export async function persistShelfPlacement(rows: Record<number, string[]>): Promise<void> {
  const updates = Object.entries(rows).flatMap(([row, orderedIds]) =>
    orderedIds.map((id, index) =>
      supabase
        .from("user_books")
        .update({ shelf_row: Number(row), position_in_shelf: index })
        .eq("id", id)
    )
  );
  const results = await Promise.all(updates);
  const failed = results.find((r) => r.error);
  if (failed?.error) throw failed.error;
}

// Ermittelt für ein neu hinzugefügtes Buch einen freien Platz: ans Ende der
// zuletzt belegten Reihe, oder eine neue Reihe, falls diese schon voll ist.
export async function getNextShelfPlacement(
  userId: string
): Promise<{ shelf_row: number; position_in_shelf: number }> {
  const { data, error } = await supabase
    .from("user_books")
    .select("shelf_row, position_in_shelf")
    .eq("user_id", userId)
    .order("shelf_row", { ascending: false })
    .order("position_in_shelf", { ascending: false })
    .limit(1);
  if (error) throw error;
  const last = data?.[0];
  if (!last) return { shelf_row: 0, position_in_shelf: 0 };
  if (last.position_in_shelf + 1 < MAX_PER_ROW) {
    return { shelf_row: last.shelf_row, position_in_shelf: last.position_in_shelf + 1 };
  }
  return { shelf_row: last.shelf_row + 1, position_in_shelf: 0 };
}
