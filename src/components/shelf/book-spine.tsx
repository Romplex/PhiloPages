"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { spineColor, spineHeight, spineTextColor, spineWidth } from "@/lib/shelf-visuals";
import type { UserBookRow } from "@/lib/queries/library";

export function BookSpine({ item, onOpen }: { item: UserBookRow; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const width = spineWidth(item.books.page_count);
  const height = spineHeight(item.id);
  const background = spineColor(item.id);
  const color = spineTextColor(item.id);

  return (
    <button
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      type="button"
      onClick={onOpen}
      title={item.books.title}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      // dnd-kit steuert den Transform auf diesem äußeren Button (Drag-Position);
      // die motion.div darunter übernimmt die "Buch herausnehmen"-Animation
      // separat, damit sich beide Transform-Systeme nicht in die Quere kommen.
      className={cn(
        "group inline-flex shrink-0 cursor-grab touch-none appearance-none border-0 bg-transparent p-0 outline-none",
        isDragging && "z-10 opacity-50"
      )}
    >
      <motion.div
        layoutId={`shelf-cover-${item.id}`}
        style={{ width, height, background, color }}
        className="relative flex flex-col items-center justify-between rounded-[3px] px-1 py-2 shadow-[inset_2px_0_0_rgba(255,255,255,0.15),inset_-2px_0_0_rgba(0,0,0,0.25),0_2px_3px_rgba(0,0,0,0.25)] transition-transform duration-150 ease-out group-hover:-translate-y-2 group-active:cursor-grabbing"
      >
        <span
          className="line-clamp-[8] max-h-full overflow-hidden text-center text-[11px] leading-tight font-semibold tracking-tight"
          style={{ writingMode: "vertical-rl" }}
        >
          {item.books.title}
        </span>
      </motion.div>
    </button>
  );
}
