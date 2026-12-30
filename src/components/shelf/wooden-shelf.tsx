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
import { BookOpen } from "lucide-react";
import { BookSpine } from "./book-spine";
import { BookDetailDialog } from "@/components/library/book-detail-dialog";
import { useShelfRows } from "@/hooks/use-shelf-rows";
import { spineWidth } from "@/lib/shelf-visuals";
import { fetchShelfBooks, persistShelfOrder } from "@/lib/queries/shelf";
import type { UserBookRow } from "@/lib/queries/library";
import { useAuth } from "@/lib/auth/auth-provider";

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

  const { containerRef, rows } = useShelfRows(books, (item) => spineWidth(item.books.page_count));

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

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Regal wird aufgebaut …</p>;
  }

  if (books.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-16 text-center text-muted-foreground">
        <BookOpen className="size-8" />
        <p>Dein Regal ist noch leer – füg über &quot;Entdecken&quot; dein erstes Buch hinzu.</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-2xl border border-[oklch(0.3_0.03_50)] bg-[oklch(0.26_0.025_50)] p-3 shadow-inner">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToParentElement]}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={books.map((b) => b.id)} strategy={rectSortingStrategy}>
            <div ref={containerRef} className="w-full">
              {rows.map((row, rowIndex) => (
                <div key={rowIndex}>
                  <div className="flex items-end gap-1.5 px-2 pt-6 pb-1.5">
                    {row.map((item) => (
                      <BookSpine key={item.id} item={item} onOpen={() => setSelected(item)} />
                    ))}
                  </div>
                  <div className="h-3 rounded-sm bg-[linear-gradient(180deg,oklch(0.46_0.05_55),oklch(0.32_0.045_48))] shadow-[0_3px_5px_rgba(0,0,0,0.35)]" />
                </div>
              ))}
            </div>
          </SortableContext>
        </DndContext>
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
