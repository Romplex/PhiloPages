"use client";

import { BookCover } from "./book-cover";
import { StarRating } from "./star-rating";
import type { UserBookRow } from "@/lib/queries/library";

export function BookCard({ item, onClick }: { item: UserBookRow; onClick: () => void }) {
  const cover = item.custom_cover_url ?? item.books.cover_url;

  return (
    <button onClick={onClick} className="group flex flex-col gap-2 text-left">
      <div className="transition-transform duration-200 group-hover:-translate-y-1">
        <BookCover src={cover} title={item.books.title} className="shadow-sm group-hover:shadow-lg" />
      </div>
      <div className="flex flex-col gap-1">
        <p className="line-clamp-2 text-sm leading-snug font-medium">{item.books.title}</p>
        {item.books.author && (
          <p className="line-clamp-1 text-xs text-muted-foreground">{item.books.author}</p>
        )}
        {item.rating ? <StarRating value={item.rating} readOnly size={14} /> : null}
      </div>
    </button>
  );
}
