"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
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
import { BookSpine, BookSpineOverlay } from "./book-spine";
import {
  HeidelbergSkyline,
  ShelfBracket,
  ShelfFoot,
  ShelfPediment,
  WoodGrainOverlay,
} from "./shelf-ornaments";
import { BookDetailDialog } from "@/components/library/book-detail-dialog";
import { ROW_MIN_HEIGHT, spineHeight, spineWidth } from "@/lib/shelf-visuals";
import { fetchShelfBooks, persistShelfPlacement } from "@/lib/queries/shelf";
import { fetchProfile } from "@/lib/queries/profile";
import type { UserBookRow } from "@/lib/queries/library";
import { useAuth } from "@/lib/auth/auth-provider";

// Auch bei wenigen Büchern soll das Regal wie ein vollständiges,
// mehrstöckiges Möbelstück wirken – daher immer mindestens 3 Fächer. Reihen
// wachsen automatisch mit, falls ein Buch einer höheren Reihe zugeordnet ist.
const MIN_TIERS = 3;

function groupByRow(books: UserBookRow[]): UserBookRow[][] {
  const maxRow = books.reduce((max, b) => Math.max(max, b.shelf_row), -1);
  const rowCount = Math.max(MIN_TIERS, maxRow + 1);
  return Array.from({ length: rowCount }, (_, row) => books.filter((b) => b.shelf_row === row));
}

function findRowIndex(tiers: UserBookRow[][], bookId: string): number {
  return tiers.findIndex((row) => row.some((b) => b.id === bookId));
}

// Wird beim Ablegen über freier Fläche einer Reihe gebraucht (statt über
// einem bestimmten Buch): ohne das würde ein Drop auf leerem Platz immer ans
// Ende der Reihe angehängt, selbst wenn links neben den vorhandenen Büchern
// abgelegt wurde. Zählt stattdessen, wie viele Bücher der Zielreihe (das
// gezogene selbst ausgenommen) weiter links liegen als die aktuelle
// Zeigerposition des gezogenen Buchs, und nutzt das als Einfügeindex – so
// landet ein Buch links, rechts oder mittig, je nachdem wo genau abgelegt
// wurde.
function dropIndexFromPosition(rowIndex: number, activeBookId: string, draggedCenterX: number): number {
  const rowEl = document.querySelector<HTMLElement>(`[data-shelf-row="${rowIndex}"]`);
  if (!rowEl) return Number.POSITIVE_INFINITY;
  const buttons = Array.from(rowEl.querySelectorAll<HTMLButtonElement>("button[data-book-id]")).filter(
    (b) => b.dataset.bookId !== activeBookId
  );
  let index = 0;
  for (const btn of buttons) {
    const rect = btn.getBoundingClientRect();
    if (draggedCenterX > rect.left + rect.width / 2) index++;
  }
  return index;
}

// Gestrichelter Platzhalter in der Zielreihe, solange über einer ANDEREN
// Reihe als der Ursprungsreihe gezogen wird: das gezogene Buch bleibt dabei
// unangetastet in seiner echten Reihe (nur ausgegraut), ein Umhängen in eine
// andere Reihe während des Drags würde den nativen Drag-Vorgang des Browsers
// abbrechen (siehe handleDragEnd). Dieser Platzhalter ist rein optisch und
// Teil keiner SortableContext – er zeigt nur, wo das Buch landen würde.
function BookGhostSlot({ item }: { item: UserBookRow }) {
  const width = spineWidth(item.books.page_count);
  const height = spineHeight(item.id);
  return (
    <div
      aria-hidden
      style={{ width, height }}
      className="shrink-0 rounded-[2px] border-2 border-dashed border-[#d9b24c]/60 bg-[#d9b24c]/10"
    />
  );
}

// Eine Regal-Reihe ist gleichzeitig ein eigener Sortier-Container UND ein
// eigenständiges Drop-Ziel (dnd-kits "Multiple Containers"-Muster): nur so
// lässt sich ein Buch auch in eine leere oder fast leere Reihe ziehen, statt
// nur exakt auf ein vorhandenes Buch treffen zu müssen.
function ShelfRowDropzone({
  rowIndex,
  items,
  onOpen,
  ghost,
}: {
  rowIndex: number;
  items: UserBookRow[];
  onOpen: (item: UserBookRow) => void;
  ghost?: { index: number; item: UserBookRow } | null;
}) {
  const { setNodeRef } = useDroppable({ id: `row-${rowIndex}` });
  const children: ReactNode[] = [];
  items.forEach((item, index) => {
    if (ghost && ghost.index === index) {
      children.push(<BookGhostSlot key="ghost-slot" item={ghost.item} />);
    }
    children.push(<BookSpine key={item.id} item={item} onOpen={() => onOpen(item)} />);
  });
  if (ghost && ghost.index >= items.length) {
    children.push(<BookGhostSlot key="ghost-slot" item={ghost.item} />);
  }
  return (
    <SortableContext items={items.map((b) => b.id)} strategy={rectSortingStrategy}>
      <div
        ref={setNodeRef}
        data-shelf-row={rowIndex}
        style={{ minHeight: ROW_MIN_HEIGHT, containerType: "inline-size" }}
        className="flex items-end gap-1.5 px-1 pt-5 pb-1.5"
      >
        {children}
      </div>
    </SortableContext>
  );
}

export function WoodenShelf() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<UserBookRow | null>(null);
  const [localTiers, setLocalTiers] = useState<UserBookRow[][] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  // Zeigt, in welcher ANDEREN Reihe (nicht der Ursprungsreihe) gerade ein
  // Platzhalter für das gezogene Buch angezeigt werden soll – reine
  // Anzeige-Vorschau, siehe BookGhostSlot/ShelfRowDropzone weiter oben.
  const [overInfo, setOverInfo] = useState<{ row: number; index: number } | null>(null);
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
    setActiveId(String(event.active.id));
  }

  // Reine Anzeige-Vorschau: zeigt einen Platzhalter in der gerade
  // überflogenen Reihe, solange die echten Listen unangetastet bleiben (die
  // Datenänderung passiert ausschließlich in handleDragEnd).
  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    const sourceRow = dragStartRowRef.current;
    if (!over || sourceRow === null) {
      setOverInfo(null);
      return;
    }
    const overId = String(over.id);
    const destRow = overId.startsWith("row-") ? Number(overId.slice(4)) : findRowIndex(tiers, overId);
    if (destRow === -1 || destRow === sourceRow) {
      setOverInfo(null);
      return;
    }
    if (overId.startsWith("row-")) {
      const draggedRect = active.rect.current.translated ?? active.rect.current.initial;
      if (!draggedRect) {
        setOverInfo(null);
        return;
      }
      const centerX = draggedRect.left + draggedRect.width / 2;
      setOverInfo({ row: destRow, index: dropIndexFromPosition(destRow, String(active.id), centerX) });
    } else {
      const index = tiers[destRow].findIndex((b) => b.id === overId);
      setOverInfo({ row: destRow, index: index === -1 ? tiers[destRow].length : index });
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const activeBookId = String(active.id);
    const sourceRow = dragStartRowRef.current;
    const baseTiers = dragStartTiersRef.current ?? tiers;
    dragStartRowRef.current = null;
    dragStartTiersRef.current = null;
    setActiveId(null);
    setOverInfo(null);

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

    // Reihen werden erst jetzt, beim Loslassen, tatsächlich neu aufgebaut –
    // während des Ziehens selbst bleiben die echten Listen unangetastet
    // (siehe DragOverlay weiter unten). Das verhindert, dass der gezogene
    // Buchrücken mitten im Drag von einer Regal-Reihe in eine andere
    // DOM-Elternstruktur wandert, was den nativen Drag-Vorgang des Browsers
    // abbrechen würde.
    const working = baseTiers.map((row) => [...row]);
    const activeIndexInSource = working[sourceRow].findIndex((b) => b.id === activeBookId);
    if (activeIndexInSource === -1) {
      setLocalTiers(null);
      return;
    }
    const [activeBook] = working[sourceRow].splice(activeIndexInSource, 1);

    const destItems = working[destRow];
    let overIndex: number;
    if (overId.startsWith("row-")) {
      const draggedRect = active.rect.current.translated ?? active.rect.current.initial;
      const draggedCenterX = draggedRect ? draggedRect.left + draggedRect.width / 2 : null;
      overIndex =
        draggedCenterX === null
          ? destItems.length
          : Math.min(dropIndexFromPosition(destRow, activeBookId, draggedCenterX), destItems.length);
    } else {
      // Index im ursprünglichen (noch nicht um das gezogene Buch bereinigten)
      // Array suchen, nicht in destItems: destItems hat bei einer
      // Umsortierung innerhalb derselben Reihe das gezogene Buch bereits
      // entfernt, wodurch alle Indizes ab dessen alter Position um eins nach
      // vorne rücken. Ein Index aus dem Original-Array lässt sich direkt ins
      // bereinigte Array einfügen (genau wie bei array-move) und ergibt immer
      // die gewünschte Zielposition – unabhängig davon, ob das gezogene Buch
      // vorher links oder rechts vom Zielbuch lag.
      overIndex = baseTiers[destRow].findIndex((b) => b.id === overId);
      if (overIndex === -1) overIndex = destItems.length;
    }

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

    // shelf_row/position_in_shelf auf jedem Buch selbst mitschreiben, nicht
    // nur die Reihenfolge der Arrays ändern: groupByRow() liest beim nächsten
    // Rendern (sobald localTiers nach Erfolg wieder auf null gesetzt wird)
    // wieder aus genau diesen Feldern – sonst würde die Ansicht kurz auf die
    // alte Anordnung "zurückspringen", obwohl in der Datenbank schon die
    // neue Platzierung gespeichert ist.
    const flat = working.flatMap((rowItems, rowIdx) =>
      rowItems.map((book, idx) => ({ ...book, shelf_row: rowIdx, position_in_shelf: idx }))
    );
    reorderMutation.mutate({ rows: rowsToSave, flat });
  }

  const nameplateText = profile
    ? `${profile.display_name || profile.username} · BIBLIOTHEK`
    : "BIBLIOTHEK";

  return (
    <>
      {/* Die Leseecke: ein eigener, dämmriger Bereich statt freistehendem
          Kasten auf hellem Seitenhintergrund – nur dieser Abschnitt bekommt
          den dunklen, warmen Look. */}
      <div className="relative overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_50%_15%,#3c2a1d_0%,#1c140e_55%,#0d0a07_100%)] px-3 py-6 shadow-[inset_0_0_80px_rgba(0,0,0,0.6)] sm:px-10 sm:py-10">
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
              <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-1.5">
                {/* Keine feste Höhe: die Breite bestimmt die Höhe im
                    Seitenverhältnis der Zeichnung selbst (viewBox 600x170),
                    damit sie auf jeder Bildschirmgröße im selben Verhältnis
                    zum Bogen steht und ihn proportional ausfüllt, statt bei
                    schmalen Bildschirmen zu "schweben". */}
                <HeidelbergSkyline
                  className="w-full max-w-[560px] px-4"
                  style={{ aspectRatio: "600 / 170" }}
                />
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
                      onDragEnd={handleDragEnd}
                      onDragOver={handleDragOver}
                      onDragCancel={() => {
                        setActiveId(null);
                        setOverInfo(null);
                      }}
                    >
                      {tiers.map((row, rowIndex) => (
                        <div key={rowIndex}>
                          <ShelfRowDropzone
                            rowIndex={rowIndex}
                            items={row}
                            onOpen={(item) => setSelected(item)}
                            ghost={
                              overInfo && overInfo.row === rowIndex && activeId
                                ? (() => {
                                    const activeBook = flatBooks.find((b) => b.id === activeId);
                                    return activeBook ? { index: overInfo.index, item: activeBook } : null;
                                  })()
                                : null
                            }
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
                      <DragOverlay>
                        {activeId
                          ? (() => {
                              const activeBook = flatBooks.find((b) => b.id === activeId);
                              return activeBook ? <BookSpineOverlay item={activeBook} /> : null;
                            })()
                          : null}
                      </DragOverlay>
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

      <BookDetailDialog
        item={selected}
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
        coverLayoutId={selected ? `shelf-cover-${selected.id}` : undefined}
      />
    </>
  );
}
