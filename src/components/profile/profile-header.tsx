"use client";

import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Camera } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth/auth-provider";
import { fetchProfile, updateProfile, uploadAvatar } from "@/lib/queries/profile";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function ProfileHeader() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => fetchProfile(user!.id),
    enabled: !!user,
  });

  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [editing, setEditing] = useState(false);

  const updateMutation = useMutation({
    mutationFn: (patch: Parameters<typeof updateProfile>[1]) => updateProfile(user!.id, patch),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", user?.id] });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Fehler beim Speichern."),
  });

  async function handleAvatarUpload(file: File) {
    if (!user) return;
    try {
      const url = await uploadAvatar(user.id, file);
      await updateMutation.mutateAsync({ avatar_url: url });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Avatar-Upload fehlgeschlagen.");
    }
  }

  function startEditing() {
    setDisplayName(profile?.display_name ?? "");
    setBio(profile?.bio ?? "");
    setEditing(true);
  }

  function saveEditing() {
    updateMutation.mutate({
      display_name: displayName.trim() || null,
      bio: bio.trim() || null,
    });
    setEditing(false);
  }

  if (!profile) return null;

  return (
    <div className="flex flex-col items-center gap-3 text-center sm:flex-row sm:items-start sm:text-left">
      <div className="relative shrink-0">
        <Avatar className="size-20 border border-border/60 shadow-sm">
          <AvatarImage src={profile.avatar_url ?? undefined} alt={profile.display_name ?? profile.username} />
          <AvatarFallback className="text-lg">
            {initials(profile.display_name || profile.username)}
          </AvatarFallback>
        </Avatar>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full border border-border bg-card shadow-sm hover:bg-secondary"
          title="Avatar ändern"
        >
          <Camera className="size-3.5" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleAvatarUpload(file);
          }}
        />
      </div>

      <div className="flex-1">
        {editing ? (
          <div className="flex flex-col gap-2">
            <Input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Anzeigename"
              className="max-w-xs"
            />
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Ein paar Worte über dich und deine Leselieblinge …"
              rows={2}
              className="max-w-sm"
            />
            <div className="flex gap-2">
              <button
                onClick={saveEditing}
                className="w-fit rounded-md bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/80"
              >
                Speichern
              </button>
              <button
                onClick={() => setEditing(false)}
                className="w-fit rounded-md px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-muted"
              >
                Abbrechen
              </button>
            </div>
          </div>
        ) : (
          <button onClick={startEditing} className="group text-left">
            <h1 className="font-heading text-xl font-semibold group-hover:underline">
              {profile.display_name || profile.username}
            </h1>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {profile.bio || "Noch keine Bio – klicken, um eine hinzuzufügen."}
            </p>
          </button>
        )}
      </div>
    </div>
  );
}
