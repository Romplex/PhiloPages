import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export function BookCover({
  src,
  title,
  className,
}: {
  src: string | null | undefined;
  title: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex aspect-[2/3] w-full items-center justify-center overflow-hidden rounded-md border border-border/60 bg-secondary shadow-sm",
        className
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- Static Export: next/image-Optimierung läuft ohne Server nicht
        <img src={src} alt={title} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <div className="flex flex-col items-center gap-2 p-3 text-center">
          <BookOpen className="size-6 text-muted-foreground" />
          <span className="line-clamp-3 text-xs font-medium text-muted-foreground">{title}</span>
        </div>
      )}
    </div>
  );
}
