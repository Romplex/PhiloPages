"use client";

import { useState } from "react";
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy } from "@dnd-kit/sortable";
import { restrictToParentElement } from "@dnd-kit/modifiers";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { BookSpine } from "./book-spine";
import { ShelfCrest, ShelfFoot, ShelfSconce } from "./shelf-ornaments";
import { BookDetailDialog } from "@/components/library/book-detail-dialog";
import { useShelfRows } from "@/hooks/use-shelf-rows";
import { spineWidth } from "@/lib/shelf-visuals";
import { fetchShelfBooks, persistShelfOrder } from "@/lib/queries/shelf";
import type { UserBookRow } from "@/lib/queries/library";
import { useAuth } from "@/lib/auth/auth-provider";

// Auch bei wenigen Büchern soll das Regal wie ein vollständiges,
// mehrstöckiges Möbelstück wirken – daher immer mindestens 3 Fächer, und
// spätestens nach 7 Büchern pro Fach wird ins nächste Stockwerk umgebrochen.
const MIN_TIERS = 3;
const MAX_PER_TIER = 7;

export function WoodenShelf() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<UserBookRow | null>(null);
  const [localOrder, setLocalOrder] = useState<UserBookRow[] | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["shelf", user?.id],
    queryFn: () => fetchShelfBooks(user!.id),
    enabled: !!user,
  });

  const books = localOrder ?? data ?? [];

  const reorderMutation = useMutation({
    mutationFn: (orderedIds: string[]) => persistShelfOrder(orderedIds),
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : "Sortierung konnte nicht gespeichert werden."
      );
      queryClient.invalidateQueries({ queryKey: ["shelf", user?.id] });
    },
    onSettled: () => setLocalOrder(null),
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  const { containerRef, rows } = useShelfRows(
    books,
    (item) => spineWidth(item.books.page_count),
    MAX_PER_TIER
  );

  const tiers: UserBookRow[][] =
    rows.length > 0 ? [...rows] : !isLoading && books.length === 0 ? [[]] : [];
  while (tiers.length > 0 && tiers.length < MIN_TIERS) tiers.push([]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = books.findIndex((b) => b.id === active.id);
    const newIndex = books.findIndex((b) => b.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(books, oldIndex, newIndex);
    setLocalOrder(reordered);
    reorderMutation.mutate(reordered.map((b) => b.id));
  }

  return (
    <>
      <div className="relative py-6">
        {/* Warmer, märchenhafter Schein hinter dem Kabinett */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-8 top-0 h-40 animate-[shelf-glow-pulse_5s_ease-in-out_infinite] blur-3xl"
          style={{
            background: "radial-gradient(ellipse at center, rgba(242,201,76,0.35) 0%, transparent 70%)",
          }}
        />

        <div className="relative rounded-md bg-[linear-gradient(160deg,#3a2415_0%,#2a1a0f_45%,#1d1209_100%)] px-5 pt-4 pb-5 shadow-[0_18px_40px_rgba(0,0,0,0.45)] ring-1 ring-black/40">
          {/* Giebel mit Wappen, Leuchtern und Namensplakette */}
          <div className="relative mb-3 flex flex-col items-center">
            <div className="flex w-full items-start justify-between px-1">
              <ShelfSconce className="h-9 w-auto -translate-y-1" />
              <ShelfCrest className="h-10 w-28 shrink-0 text-[#d9b24c]" />
              <ShelfSconce className="h-9 w-auto -translate-y-1 scale-x-[-1]" delay={1.3} />
            </div>
            <div className="-mt-1 rounded-sm border border-[#caa54a]/40 bg-[linear-gradient(180deg,#5a3c1e,#3a2410)] px-4 py-0.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <span
                className="font-heading text-[11px] tracking-[0.2em] uppercase"
                style={{
                  backgroundImage: "linear-gradient(180deg, #f8ecc0 0%, #d9b24c 45%, #a9781f 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                Mein Bücherregal
              </span>
            </div>
          </div>

          {/* Innenraum mit geriffelten Pilastern */}
          <div className="flex gap-1.5">
            <div className="hidden w-3 shrink-0 rounded-sm bg-[repeating-linear-gradient(90deg,#241509_0px,#241509_2px,#3a2412_2px,#3a2412_4px)] shadow-[inset_1px_0_0_rgba(255,255,255,0.05)] sm:block" />

            <div className="min-w-0 flex-1 rounded-sm bg-[linear-gradient(180deg,#140c06,#1c120a)] p-2.5 shadow-[inset_0_3px_8px_rgba(0,0,0,0.6)]">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                modifiers={[restrictToParentElement]}
                onDragEnd={handleDragEnd}
              >
                <SortableContext items={books.map((b) => b.id)} strategy={rectSortingStrategy}>
                  <div ref={containerRef} className="w-full">
                    {isLoading && (
                      <p className="px-2 py-10 text-center text-sm text-[#d9c9a8]/70">
                        Regal wird aufgebaut …
                      </p>
                    )}
                    {!isLoading && books.length === 0 && (
                      <p className="px-2 pt-2 pb-4 text-center text-sm text-[#d9c9a8]/70">
                        Dein Regal ist noch leer – füg über &quot;Entdecken&quot; dein erstes Buch
                        hinzu.
                      </p>
                    )}
                    {!isLoading &&
                      tiers.map((row, rowIndex) => (
                        <div key={rowIndex}>
                          <div className="flex min-h-[150px] items-end gap-1.5 px-1 pt-5 pb-1.5">
                            {row.map((item) => (
                              <BookSpine
                                key={item.id}
                                item={item}
                                onOpen={() => setSelected(item)}
                              />
                            ))}
                          </div>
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
                  </div>
                </SortableContext>
              </DndContext>
            </div>

            <div className="hidden w-3 shrink-0 rounded-sm bg-[repeating-linear-gradient(90deg,#241509_0px,#241509_2px,#3a2412_2px,#3a2412_4px)] shadow-[inset_-1px_0_0_rgba(255,255,255,0.05)] sm:block" />
          </div>

          {/* Sockel mit Zierfüßen */}
          <div className="mt-2 flex items-start justify-between px-1">
            <ShelfFoot className="h-6 w-6 opacity-80" />
            <ShelfFoot className="h-6 w-6 scale-x-[-1] opacity-80" />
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
