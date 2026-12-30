"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Upload } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { BookCover } from "./book-cover";
import { StarRating } from "./star-rating";
import { STATUS_LABELS } from "@/lib/library-labels";
import {
  removeFromLibrary,
  updateUserBook,
  uploadCustomCover,
  type LibraryStatus,
  type UserBookRow,
} from "@/lib/queries/library";
import { useAuth } from "@/lib/auth/auth-provider";

export function BookDetailDialog({
  item,
  open,
  onOpenChange,
  coverLayoutId,
}: {
  item: UserBookRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Fuer die "Buch herausnehmen"-Animation vom Regal: dieselbe layoutId wie
  // der Buchruecken, damit motion/react einen fließenden Übergang baut.
  coverLayoutId?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {item && (
          <BookDetailForm
            key={item.id}
            item={item}
            onClose={() => onOpenChange(false)}
            coverLayoutId={coverLayoutId}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function BookDetailForm({
  item,
  onClose,
  coverLayoutId,
}: {
  item: UserBookRow;
  onClose: () => void;
  coverLayoutId?: string;
}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [status, setStatus] = useState<LibraryStatus>(item.status);
  const [rating, setRating] = useState<number | null>(item.rating);
  const [reviewText, setReviewText] = useState(item.review_text ?? "");
  const [progressPages, setProgressPages] = useState<string>(
    item.progress_pages != null ? String(item.progress_pages) : ""
  );
  const [uploading, setUploading] = useState(false);

  const invalidateLibrary = () => {
    queryClient.invalidateQueries({ queryKey: ["library", user?.id] });
    queryClient.invalidateQueries({ queryKey: ["shelf", user?.id] });
  };

  const updateMutation = useMutation({
    mutationFn: (patch: Parameters<typeof updateUserBook>[1]) => updateUserBook(item.id, patch),
    onSuccess: () => {
      invalidateLibrary();
      toast.success("Gespeichert.");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Fehler beim Speichern."),
  });

  const removeMutation = useMutation({
    mutationFn: () => removeFromLibrary(item.id),
    onSuccess: () => {
      invalidateLibrary();
      toast.success("Buch entfernt.");
      onClose();
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Fehler beim Entfernen."),
  });

  async function handleCoverUpload(file: File) {
    if (!user) return;
    setUploading(true);
    try {
      const url = await uploadCustomCover(user.id, item.id, file);
      await updateMutation.mutateAsync({ custom_cover_url: url });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload fehlgeschlagen.");
    } finally {
      setUploading(false);
    }
  }

  function handleSave() {
    const pages = progressPages.trim() === "" ? null : Number(progressPages);
    updateMutation.mutate({
      status,
      rating,
      review_text: reviewText.trim() === "" ? null : reviewText.trim(),
      progress_pages: Number.isNaN(pages) ? null : pages,
      finished_at: status === "read" ? new Date().toISOString() : item.finished_at,
      started_at: status === "reading" && !item.started_at ? new Date().toISOString() : item.started_at,
    });
  }

  const cover = item.custom_cover_url ?? item.books.cover_url;
  const pageCount = item.books.page_count;
  const progressValue =
    pageCount && progressPages ? Math.min(100, (Number(progressPages) / pageCount) * 100) : 0;

  return (
    <>
      <DialogHeader>
        <DialogTitle>{item.books.title}</DialogTitle>
        <DialogDescription>{item.books.author ?? "Unbekannter Autor"}</DialogDescription>
      </DialogHeader>

      <div className="grid grid-cols-[120px_1fr] gap-4">
        <div className="flex flex-col items-center gap-2">
          <BookCover src={cover} title={item.books.title} layoutId={coverLayoutId} />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleCoverUpload(file);
            }}
          />
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="size-3.5" />
            {uploading ? "Lädt hoch …" : "Eigenes Cover"}
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <Label>Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as LibraryStatus)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STATUS_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Bewertung</Label>
            <StarRating value={rating} onChange={setRating} />
          </div>

          {status === "reading" && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="progress">
                Fortschritt {pageCount ? `(von ${pageCount} Seiten)` : "(Seiten)"}
              </Label>
              <Input
                id="progress"
                type="number"
                min={0}
                max={pageCount ?? undefined}
                value={progressPages}
                onChange={(e) => setProgressPages(e.target.value)}
              />
              {pageCount ? <Progress value={progressValue} /> : null}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="review">Rezension (optional)</Label>
        <Textarea
          id="review"
          rows={3}
          value={reviewText}
          onChange={(e) => setReviewText(e.target.value)}
          placeholder="Was hat dir an dem Buch gefallen?"
        />
      </div>

      <DialogFooter className="justify-between sm:justify-between">
        <Button
          variant="ghost"
          className="text-destructive hover:text-destructive"
          onClick={() => removeMutation.mutate()}
          disabled={removeMutation.isPending}
        >
          <Trash2 className="size-4" />
          Entfernen
        </Button>
        <Button onClick={handleSave} disabled={updateMutation.isPending}>
          Speichern
        </Button>
      </DialogFooter>
    </>
  );
}
