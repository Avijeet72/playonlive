import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Playlist, PlaylistActionResult } from "@/data/playlists";
import { channelCountLabel } from "@/lib/playlist-build";
import { cn } from "@/lib/utils";

import { PlaylistAddForm } from "./PlaylistAddForm";
import { PlaylistRow } from "./PlaylistRow";

type PlaylistManagerProps = {
  playlists: Playlist[];
  activeId: string | undefined;
  onAddUrl: (url: string) => Promise<PlaylistActionResult>;
  onAddFile: (file: File) => Promise<PlaylistActionResult>;
  onOpen: (playlistId: string) => void;
  onRefresh: (playlistId: string) => Promise<PlaylistActionResult>;
  onRename: (playlistId: string, name: string) => Promise<PlaylistActionResult>;
  onDelete: (playlistId: string) => Promise<PlaylistActionResult>;
};

// Body of the "My Playlists" panel: add, open, refresh, rename and delete playlists.
export function PlaylistManager({
  playlists,
  activeId,
  onAddUrl,
  onAddFile,
  onOpen,
  onRefresh,
  onRename,
  onDelete,
}: PlaylistManagerProps) {
  const [notice, setNotice] = useState<PlaylistActionResult | undefined>(undefined);
  // "add" while a playlist is being added, otherwise the id of the playlist being changed.
  const [busy, setBusy] = useState<string | undefined>(undefined);
  const [pendingDelete, setPendingDelete] = useState<Playlist | undefined>(undefined);

  const run = async (
    key: string,
    action: () => Promise<PlaylistActionResult>,
  ): Promise<boolean> => {
    setBusy(key);
    setNotice(undefined);
    try {
      const result = await action();
      setNotice(result);
      return result.ok;
    } finally {
      setBusy(undefined);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Add a playlist" className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Add a playlist
        </h3>
        <PlaylistAddForm
          busy={busy === "add"}
          onAddUrl={(url) => run("add", () => onAddUrl(url))}
          onAddFile={(file) => run("add", () => onAddFile(file))}
        />
        <p className="text-[11px] leading-snug text-muted-foreground">
          Playlists are saved on this device only.
        </p>
      </section>

      {notice ? (
        <p
          role={notice.ok ? "status" : "alert"}
          data-testid="playlist-notice"
          data-ok={notice.ok}
          className={cn(
            "rounded-md border px-3 py-2 text-xs leading-snug",
            notice.ok
              ? "border-border bg-secondary text-foreground"
              : "border-destructive/50 bg-destructive/10 text-foreground",
          )}
        >
          {notice.message}
        </p>
      ) : null}

      <section aria-label="Saved playlists" className="flex flex-col gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Saved playlists ({playlists.length})
        </h3>
        {playlists.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border bg-card px-4 py-5 text-center text-xs leading-relaxed text-muted-foreground">
            No playlists saved yet. Add one by address or upload an M3U file. Until then the sample
            channels are shown.
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {playlists.map((playlist) => (
              <PlaylistRow
                key={playlist.id}
                playlist={playlist}
                isActive={playlist.id === activeId}
                busy={busy === playlist.id}
                disabled={busy !== undefined}
                onOpen={() => {
                  setNotice(undefined);
                  onOpen(playlist.id);
                }}
                onRefresh={() => void run(playlist.id, () => onRefresh(playlist.id))}
                onRename={(name) => run(playlist.id, () => onRename(playlist.id, name))}
                onDelete={() => setPendingDelete(playlist)}
              />
            ))}
          </ul>
        )}
      </section>

      <AlertDialog
        open={pendingDelete !== undefined}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(undefined);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this playlist?</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingDelete
                ? `“${pendingDelete.name}” and its ${channelCountLabel(pendingDelete.channelCount)} will be removed from this device. This cannot be undone.`
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                const target = pendingDelete;
                if (target) void run(target.id, () => onDelete(target.id));
              }}
            >
              Delete playlist
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
