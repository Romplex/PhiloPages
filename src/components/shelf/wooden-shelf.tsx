"use client";

import { useRef, useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BookSpine } from "./book-spine";
import {
  BridgeOrnamentA,
  BridgeOrnamentB,
  BridgeOrnamentC,
  ShelfBracket,
  ShelfCrest,
  ShelfFoot,
  ShelfPediment,
  WoodGrainOverlay,
} from "./shelf-ornaments";
import { BookDetailDialog } from "@/components/library/book-detail-dialog";
import { fetchShelfBooks, persistShelfPlacement } from "@/lib/queries/shelf";
import { fetchProfile } from "@/lib/queries/profile";
import type { UserBookRow } from "@/lib/queries/library";
import { useAuth } from "@/lib/auth/auth-provider";

// Auch bei wenigen Büchern soll das Regal wie ein vollständiges,
// mehrstöckiges Möbelstück wirken – daher immer mindestens 3 Fächer. Reihen
// wachsen automatisch mit, falls ein Buch einer höheren Reihe zugeordnet ist.
const MIN_TIERS = 3;

// Reicht für die höchstmögliche Buchrücken-Höhe (siehe shelf-visuals.ts,
// MIN_HEIGHT + HEIGHT_RANGE = 236) plus die Innenabstände der Reihe – damit
// jede Reihe gleich tief wirkt, auch wenn sie leer oder fast leer ist.
const ROW_MIN_HEIGHT = 265;

function groupByRow(books: UserBookRow[]): UserBookRow[][] {
  const maxRow = books.reduce((max, b) => Math.max(max, b.shelf_row), -1);
  const rowCount = Math.max(MIN_TIERS, maxRow + 1);
  return Array.from({ length: rowCount }, (_, row) => books.filter((b) => b.shelf_row === row));
}

function findRowIndex(tiers: UserBookRow[][], bookId: string): number {
  return tiers.findIndex((row) => row.some((b) => b.id === bookId));
}

// Eine Regal-Reihe ist gleichzeitig ein eigener Sortier-Container UND ein
// eigenständiges Drop-Ziel (dnd-kits "Multiple Containers"-Muster): nur so
// lässt sich ein Buch auch in eine leere oder fast leere Reihe ziehen, statt
// nur exakt auf ein vorhandenes Buch treffen zu müssen.
function ShelfRowDropzone({
  rowIndex,
  items,
  onOpen,
}: {
  rowIndex: number;
  items: UserBookRow[];
  onOpen: (item: UserBookRow) => void;
}) {
  const { setNodeRef } = useDroppable({ id: `row-${rowIndex}` });
  return (
    <SortableContext items={items.map((b) => b.id)} strategy={rectSortingStrategy}>
      <div
        ref={setNodeRef}
        style={{ minHeight: ROW_MIN_HEIGHT }}
        className="flex items-end gap-1.5 px-1 pt-5 pb-1.5"
      >
        {items.map((item) => (
          <BookSpine key={item.id} item={item} onOpen={() => onOpen(item)} />
        ))}
      </div>
    </SortableContext>
  );
}

export function WoodenShelf() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<UserBookRow | null>(null);
  const [localTiers, setLocalTiers] = useState<UserBookRow[][] | null>(null);
  const dragStartRowRef = useRef<number | null>(null);
  // Schnappschuss der Reihen bei Drag-Beginn: handleDragEnd baut das
  // Endergebnis unabhängig davon, ob/wie oft handleDragOver zwischendurch
  // gefeuert hat, direkt aus diesem Ausgangszustand + dem finalen Ablegeziel
  // auf – sonst könnte ein sehr schneller Drop (ohne Zwischenschritte über
  // der Zielreihe) fälschlich als "innerhalb der Ursprungsreihe" behandelt
  // werden.
  const dragStartTiersRef = useRef<UserBookRow[][] | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["shelf", user?.id],
    queryFn: () => fetchShelfBooks(user!.id),
    enabled: !!user,
  });

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => fetchProfile(user!.id),
    enabled: !!user,
  });

  const flatBooks = data ?? [];
  const tiers = localTiers ?? groupByRow(flatBooks);

  const reorderMutation = useMutation({
    mutationFn: (payload: { rows: Record<number, string[]>; flat: UserBookRow[] }) =>
      persistShelfPlacement(payload.rows),
    onSuccess: (_result, payload) => {
      // Cache direkt auf die gerade gespeicherte Reihenfolge setzen, statt auf
      // einen Refetch zu warten – sonst fällt die Anzeige beim Löschen von
      // localTiers kurz auf die alte Reihenfolge zurück.
      queryClient.setQueryData(["shelf", user?.id], payload.flat);
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Sortierung konnte nicht gespeichert werden."
      );
      queryClient.invalidateQueries({ queryKey: ["shelf", user?.id] });
    },
    onSettled: () => setLocalTiers(null),
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragStart(event: DragStartEvent) {
    dragStartTiersRef.current = tiers;
    dragStartRowRef.current = findRowIndex(tiers, String(event.active.id));
  }

  // Bewegt das Buch beim Ziehen sofort visuell in die Ziel-Reihe, sobald der
  // Zeiger eine andere Reihe berührt – macht reihenübergreifendes Ziehen
  // sichtbar/fühlbar, statt erst beim Loslassen zu springen.
  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);

    const activeRow = findRowIndex(tiers, activeId);
    const overRow = overId.startsWith("row-") ? Number(overId.slice(4)) : findRowIndex(tiers, overId);
    if (activeRow === -1 || overRow === -1 || activeRow === overRow) return;

    const next = tiers.map((row) => [...row]);
    const activeIndex = next[activeRow].findIndex((b) => b.id === activeId);
    if (activeIndex === -1) return;
    const [moved] = next[activeRow].splice(activeIndex, 1);
    const overIndex = next[overRow].findIndex((b) => b.id === overId);
    next[overRow].splice(overIndex === -1 ? next[overRow].length : overIndex, 0, moved);
    setLocalTiers(next);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const activeId = String(active.id);
    const sourceRow = dragStartRowRef.current;
    const baseTiers = dragStartTiersRef.current ?? tiers;
    dragStartRowRef.current = null;
    dragStartTiersRef.current = null;

    if (!over || sourceRow === null) {
      setLocalTiers(null);
      return;
    }

    const overId = String(over.id);
    const destRow = overId.startsWith("row-") ? Number(overId.slice(4)) : findRowIndex(baseTiers, overId);
    if (destRow === -1 || destRow >= baseTiers.length) {
      setLocalTiers(null);
      return;
    }

    // Endergebnis immer aus dem Stand bei Drag-Beginn aufbauen, nicht aus dem
    // ggf. durch handleDragOver bereits veränderten Zwischenstand – so ist
    // das Ergebnis unabhängig davon, ob der Zeiger unterwegs über der
    // Zielreihe "gesehen" wurde.
    const working = baseTiers.map((row) => [...row]);
    const activeIndexInSource = working[sourceRow].findIndex((b) => b.id === activeId);
    if (activeIndexInSource === -1) {
      setLocalTiers(null);
      return;
    }
    const [activeBook] = working[sourceRow].splice(activeIndexInSource, 1);

    const destItems = working[destRow];
    let overIndex = overId.startsWith("row-") ? destItems.length : destItems.findIndex((b) => b.id === overId);
    if (overIndex === -1) overIndex = destItems.length;

    if (sourceRow === destRow && activeIndexInSource === overIndex) {
      setLocalTiers(null);
      return;
    }

    destItems.splice(overIndex, 0, activeBook);
    setLocalTiers(working);

    const rowsToSave: Record<number, string[]> = {
      [destRow]: working[destRow].map((b) => b.id),
    };
    if (sourceRow !== destRow) {
      rowsToSave[sourceRow] = working[sourceRow].map((b) => b.id);
    }
    reorderMutation.mutate({ rows: rowsToSave, flat: working.flat() });
  }

  const nameplateText = profile ? `${profile.username} · BIBLIOTHEK` : "BIBLIOTHEK";

  return (
    <>
      {/* Die Leseecke: ein eigener, dämmriger Bereich statt freistehendem
          Kasten auf hellem Seitenhintergrund – nur dieser Abschnitt bekommt
          den dunklen, warmen Look. */}
      <div className="relative overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_50%_15%,#3c2a1d_0%,#1c140e_55%,#0d0a07_100%)] px-4 py-10 shadow-[inset_0_0_80px_rgba(0,0,0,0.6)] sm:px-10">
        <div className="relative mx-auto max-w-3xl">
          <div className="relative min-w-0">
            {/* Warmer, märchenhafter Schein hinter dem Kabinett */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-8 top-0 h-40 animate-[shelf-glow-pulse_5s_ease-in-out_infinite] blur-3xl"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(242,201,76,0.35) 0%, transparent 70%)",
              }}
            />

            <div className="relative z-10 -mb-px">
              <ShelfPediment />
              <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-3">
                <ShelfCrest className="h-10 w-28 shrink-0 text-[#d9b24c]" />
              </div>
            </div>

            <div className="relative rounded-b-md bg-[linear-gradient(160deg,#3a2415_0%,#2a1a0f_45%,#1d1209_100%)] px-5 pt-3 pb-5 shadow-[0_26px_42px_rgba(0,0,0,0.6)] ring-1 ring-black/40">
              <WoodGrainOverlay className="rounded-b-md" />

              <ShelfBracket className="absolute top-0 left-0 h-6 w-5 -translate-x-0.5 -translate-y-1 opacity-70" />
              <ShelfBracket className="absolute top-0 right-0 h-6 w-5 translate-x-0.5 -translate-y-1 scale-x-[-1] opacity-70" />

              {/* Namensplakette */}
              <div className="relative mb-3 flex flex-col items-center">
                <div className="rounded-sm border border-[#caa54a]/40 bg-[linear-gradient(180deg,#5a3c1e,#3a2410)] px-4 py-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                  <span
                    className="font-heading text-[11px] tracking-[0.2em] uppercase"
                    style={{
                      backgroundImage:
                        "linear-gradient(180deg, #f8ecc0 0%, #d9b24c 45%, #a9781f 100%)",
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                    }}
                  >
                    {nameplateText}
                  </span>
                </div>
              </div>

              {/* Innenraum mit geriffelten Pilastern */}
              <div className="relative flex gap-1.5">
                <div className="hidden w-3 shrink-0 rounded-sm bg-[repeating-linear-gradient(90deg,#241509_0px,#241509_2px,#3a2412_2px,#3a2412_4px)] shadow-[inset_1px_0_0_rgba(255,255,255,0.05)] sm:block" />

                <div className="min-w-0 flex-1 rounded-sm bg-[linear-gradient(180deg,#140c06,#1c120a)] p-2.5 shadow-[inset_0_3px_8px_rgba(0,0,0,0.6)]">
                  {isLoading && (
                    <p className="px-2 py-10 text-center text-sm text-[#d9c9a8]/70">
                      Regal wird aufgebaut …
                    </p>
                  )}
                  {!isLoading && flatBooks.length === 0 && (
                    <p className="px-2 pt-2 pb-4 text-center text-sm text-[#d9c9a8]/70">
                      Dein Regal ist noch leer – füg über &quot;Entdecken&quot; dein erstes Buch
                      hinzu.
                    </p>
                  )}
                  {!isLoading && flatBooks.length > 0 && (
                    <DndContext
                      sensors={sensors}
                      collisionDetection={pointerWithin}
                      onDragStart={handleDragStart}
                      onDragOver={handleDragOver}
                      onDragEnd={handleDragEnd}
                    >
                      {tiers.map((row, rowIndex) => (
                        <div key={rowIndex}>
                          <ShelfRowDropzone
                            rowIndex={rowIndex}
                            items={row}
                            onOpen={(item) => setSelected(item)}
                          />
                          <div className="relative h-3.5 rounded-[2px] bg-[linear-gradient(180deg,#6b4423_0%,#4a2e16_55%,#2e1c0d_100%)] shadow-[0_4px_6px_rgba(0,0,0,0.5)]">
                            <div
                              className="absolute inset-x-0 top-0 h-[2px]"
                              style={{
                                backgroundImage: "linear-gradient(90deg,#a9781f,#f3dd94,#a9781f)",
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </DndContext>
                  )}
                </div>

                <div className="hidden w-3 shrink-0 rounded-sm bg-[repeating-linear-gradient(90deg,#241509_0px,#241509_2px,#3a2412_2px,#3a2412_4px)] shadow-[inset_-1px_0_0_rgba(255,255,255,0.05)] sm:block" />
              </div>

              {/* Sockel mit Zierfüßen */}
              <div className="relative mt-2 flex items-start justify-between px-1">
                <ShelfFoot className="h-6 w-6 opacity-80" />
                <ShelfFoot className="h-6 w-6 scale-x-[-1] opacity-80" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TEMPORÄR – drei Entwürfe für die Bogen-Illustration zum Vergleich,
          wird entfernt, sobald eine Variante ausgewählt ist. */}
      <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-[#1c140e] p-4">
        {[
          { label: "A – Brückentor", Comp: BridgeOrnamentA },
          { label: "B – Brücke", Comp: BridgeOrnamentB },
          { label: "C – Brücke mit Schloss", Comp: BridgeOrnamentC },
        ].map(({ label, Comp }) => (
          <div key={label} className="flex flex-col items-center gap-2">
            <div className="flex h-24 w-full items-center justify-center rounded-md bg-[radial-gradient(ellipse_at_50%_30%,#3c2a1d_0%,#1c140e_70%)] p-2">
              <Comp className="h-full w-full" />
            </div>
            <span className="text-xs text-[#d9c9a8]/70">{label}</span>
          </div>
        ))}
      </div>

      <BookDetailDialog
        item={selected}
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
        coverLayoutId={selected ? `shelf-cover-${selected.id}` : undefined}
      />
    </>
  );
}
