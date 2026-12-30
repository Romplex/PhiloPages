"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "motion/react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  GOLD_GRADIENT,
  GOLD_GRADIENT_HORIZONTAL,
  spineBackground,
  spineHeight,
  spineOrnamentVariant,
  spineWidth,
} from "@/lib/shelf-visuals";
import { SpineOrnament } from "./shelf-ornaments";
import type { UserBookRow } from "@/lib/queries/library";

// Reine Optik eines Buchrückens, losgelöst von Drag-Mechanik – wird sowohl
// vom echten, sortierbaren Rücken im Regal als auch von der schwebenden
// Kopie in DragOverlay verwendet (siehe BookSpineOverlay unten).
function BookSpineFace({ item, lifted }: { item: UserBookRow; lifted?: boolean }) {
  const width = spineWidth(item.books.page_count);
  const height = spineHeight(item.id);
  const background = spineBackground(item.id);
  const ornament = spineOrnamentVariant(item.id);

  return (
    <div
      style={{ width, height, backgroundImage: background }}
      className={cn(
        "relative flex flex-col items-center overflow-hidden rounded-[2px] py-2.5 shadow-[inset_1.5px_0_0_rgba(255,255,255,0.12),inset_-1.5px_0_0_rgba(0,0,0,0.35),0_3px_6px_rgba(0,0,0,0.4)]",
        lifted &&
          "shadow-[inset_1.5px_0_0_rgba(255,255,255,0.12),inset_-1.5px_0_0_rgba(0,0,0,0.35),0_16px_28px_rgba(0,0,0,0.6)]"
      )}
    >
      {/* Leder-Faser-Textur */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.15] mix-blend-overlay"
        style={{
          backgroundImage:
            "repeating-linear-gradient(115deg, rgba(255,255,255,0.5) 0px, rgba(255,255,255,0.5) 1px, transparent 1px, transparent 3px)",
        }}
      />
      {/* Vignette für Tiefe */}
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_10px_12px_-8px_rgba(0,0,0,0.6),inset_0_-10px_12px_-8px_rgba(0,0,0,0.6)]" />

      {/* Oberer goldener Bund */}
      <div
        className="mb-1.5 h-[3px] w-[70%] shrink-0 rounded-full shadow-[0_1px_1px_rgba(0,0,0,0.5)]"
        style={{ backgroundImage: GOLD_GRADIENT_HORIZONTAL }}
      />

      <SpineOrnament
        variant={ornament}
        className="mb-1.5 h-4 w-4 shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]"
      />

      <span
        className="line-clamp-[9] min-h-0 flex-1 overflow-hidden px-0.5 text-center text-[11px] leading-tight font-semibold tracking-tight"
        style={{
          writingMode: "vertical-rl",
          backgroundImage: GOLD_GRADIENT,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          textShadow: "0 1px 0 rgba(0,0,0,0.5)",
        }}
      >
        {item.books.title}
      </span>

      {item.rating ? (
        <div className="mt-1 mb-0.5 flex shrink-0 flex-wrap items-center justify-center gap-[1px] px-0.5">
          {Array.from({ length: item.rating }).map((_, i) => (
            <Star
              key={i}
              className="size-[7px] shrink-0 fill-[#e9cd7e] text-[#a9781f] drop-shadow-[0_1px_0_rgba(0,0,0,0.5)]"
            />
          ))}
        </div>
      ) : null}

      {/* Unterer goldener Bund */}
      <div
        className="mt-1.5 h-[3px] w-[70%] shrink-0 rounded-full shadow-[0_1px_1px_rgba(0,0,0,0.5)]"
        style={{ backgroundImage: GOLD_GRADIENT_HORIZONTAL }}
      />

      {/* Dezenter magischer Schimmer beim Hover (nur wirksam innerhalb der
          "group"-Klasse des echten, interaktiven Rückens) */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 opacity-0 group-hover:animate-[shelf-shimmer_1.1s_ease-out]"
        style={{
          backgroundImage:
            "linear-gradient(90deg, transparent, rgba(255,230,150,0.45), transparent)",
        }}
      />
    </div>
  );
}

export function BookSpine({ item, onOpen }: { item: UserBookRow; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  return (
    <button
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      type="button"
      data-book-id={item.id}
      onClick={onOpen}
      title={item.books.title}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      // dnd-kit steuert den Transform auf diesem äußeren Button (Drag-Position);
      // die motion.div darunter übernimmt die "Buch herausnehmen"-Animation
      // separat, damit sich beide Transform-Systeme nicht in die Quere kommen.
      // Während des Ziehens bleibt dieser Knoten unverändert an Ort und Stelle
      // (nur ausgeblendet) – die eigentliche, dem Zeiger folgende Kopie ist
      // BookSpineOverlay in DragOverlay. So bleibt der native Drag-Vorgang
      // immer an demselben DOM-Knoten hängen, auch wenn sich die Reihen
      // während des Ziehens neu sortieren.
      className={cn(
        "group inline-flex shrink-0 cursor-grab touch-none appearance-none border-0 bg-transparent p-0 outline-none",
        isDragging && "opacity-20 grayscale"
      )}
    >
      <motion.div
        layoutId={`shelf-cover-${item.id}`}
        className="transition-transform duration-150 ease-out group-hover:-translate-y-2 group-active:cursor-grabbing"
      >
        <BookSpineFace item={item} />
      </motion.div>
    </button>
  );
}

// Schwebende, rein visuelle Kopie für DragOverlay: kein useSortable, kein
// layoutId (würde mit dem echten, weiterhin gemounteten Rücken kollidieren).
export function BookSpineOverlay({ item }: { item: UserBookRow }) {
  return (
    <div className="pointer-events-none cursor-grabbing">
      <BookSpineFace item={item} lifted />
    </div>
  );
}
