import { Check, LoaderCircle, Pencil, RefreshCw, Trash2, X, type LucideIcon } from "lucide-react";
import { useState, type FormEvent } from "react";

import type { Playlist } from "@/data/playlists";
import { channelCountLabel } from "@/lib/playlist-build";
import { parsePlaylistUrl } from "@/lib/playlist-fetch";
import { cn } from "@/lib/utils";

type PlaylistRowProps = {
  playlist: Playlist;
  isActive: boolean;
  busy: boolean;
  disabled: boolean;
  onOpen: () => void;
  onRefresh: () => void;
  /** Resolves to true when the new name was saved. */
  onRename: (name: string) => Promise<boolean>;
  onDelete: () => void;
};

type IconButtonProps = {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  disabled?: boolean;
  spinning?: boolean;
};

function IconButton({
  label,
  icon: Icon,
  onClick,
  disabled = false,
  spinning = false,
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground outline-hidden transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
    >
      {spinning ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Icon className="size-4" aria-hidden="true" />
      )}
    </button>
  );
}

// Provider addresses can contain a username and password, so only the host is shown.
function sourceLabel(playlist: Playlist): string {
  if (playlist.source.kind === "file") return `File: ${playlist.source.fileName}`;
  return parsePlaylistUrl(playlist.source.url)?.hostname ?? "Web address";
}

export function PlaylistRow({
  playlist,
  isActive,
  busy,
  disabled,
  onOpen,
  onRefresh,
  onRename,
  onDelete,
}: PlaylistRowProps) {
  const [draft, setDraft] = useState<string | undefined>(undefined);
  const isEditing = draft !== undefined;

  const submitRename = async (event: FormEvent) => {
    event.preventDefault();
    if (draft === undefined) return;
    if (draft.trim() === playlist.name) {
      setDraft(undefined);
      return;
    }
    if (await onRename(draft)) setDraft(undefined);
  };

  return (
    <li
      data-testid="playlist-row"
      className={cn(
        "rounded-lg border bg-card px-3 py-2.5",
        isActive ? "border-primary/60" : "border-border",
      )}
    >
      {isEditing ? (
        <form onSubmit={submitRename} className="flex items-center gap-1.5">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Playlist name</span>
            <input
              type="text"
              autoFocus
              value={draft}
              maxLength={80}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.stopPropagation();
                  setDraft(undefined);
                }
              }}
              className="h-8 w-full rounded-md border border-border bg-background px-2 text-sm text-foreground outline-hidden focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
            />
          </label>
          <button
            type="submit"
            aria-label="Save name"
            disabled={disabled}
            className="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground outline-hidden hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            <Check className="size-4" aria-hidden="true" />
          </button>
          <IconButton label="Cancel rename" icon={X} onClick={() => setDraft(undefined)} />
        </form>
      ) : (
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5">
              <span className="truncate text-sm font-semibold text-foreground">
                {playlist.name}
              </span>
              {isActive ? (
                <span className="shrink-0 rounded-sm bg-primary px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary-foreground">
                  Active
                </span>
              ) : null}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">
              {channelCountLabel(playlist.channelCount)} · {sourceLabel(playlist)}
            </p>
          </div>
          {isActive ? null : (
            <button
              type="button"
              aria-label={`Open ${playlist.name}`}
              disabled={disabled}
              onClick={onOpen}
              className="h-8 shrink-0 rounded-md border border-border px-2.5 text-xs font-medium text-foreground outline-hidden transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
            >
              Open
            </button>
          )}
        </div>
      )}

      {isEditing ? null : (
        <div className="-mx-1.5 mt-1.5 flex items-center gap-0.5 border-t border-border pt-1.5">
          {playlist.source.kind === "url" ? (
            <IconButton
              label={`Refresh ${playlist.name}`}
              icon={RefreshCw}
              onClick={onRefresh}
              disabled={disabled}
              spinning={busy}
            />
          ) : null}
          <IconButton
            label={`Rename ${playlist.name}`}
            icon={Pencil}
            onClick={() => setDraft(playlist.name)}
            disabled={disabled}
          />
          <span className="flex-1" />
          <IconButton
            label={`Delete ${playlist.name}`}
            icon={Trash2}
            onClick={onDelete}
            disabled={disabled}
          />
        </div>
      )}
    </li>
  );
}
