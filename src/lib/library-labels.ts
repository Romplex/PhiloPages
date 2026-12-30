import type { LibraryStatus } from "@/lib/queries/library";

export const STATUS_LABELS: Record<LibraryStatus, string> = {
  want_to_read: "Will ich lesen",
  reading: "Lese ich gerade",
  read: "Gelesen",
};

export const STATUS_ORDER: LibraryStatus[] = ["reading", "want_to_read", "read"];
