import { ChevronDown, ListVideo, Settings2 } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Playlist } from "@/data/playlists";

type PlaylistSelectorProps = {
  /** Name shown on the button: the open playlist, or the sample one when none is saved. */
  currentName: string;
  playlists: Playlist[];
  activeId: string | undefined;
  onSelect: (playlistId: string) => void;
  onManage: () => void;
};

export function PlaylistSelector({
  currentName,
  playlists,
  activeId,
  onSelect,
  onManage,
}: PlaylistSelectorProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Playlist: ${currentName}`}
          className="flex h-8 min-w-0 items-center gap-1.5 rounded-md border border-border bg-card px-2 text-left text-xs font-medium text-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:w-56"
        >
          <ListVideo className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{currentName}</span>
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={6} className="max-h-72 w-64 overflow-y-auto">
        {playlists.length > 0 ? (
          <>
            <DropdownMenuRadioGroup value={activeId ?? ""} onValueChange={onSelect}>
              {playlists.map((playlist) => (
                <DropdownMenuRadioItem
                  key={playlist.id}
                  value={playlist.id}
                  className="gap-2 text-[13px]"
                >
                  <span className="min-w-0 flex-1 truncate">{playlist.name}</span>
                  <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                    {playlist.channelCount}
                  </span>
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
          </>
        ) : null}
        <DropdownMenuItem onSelect={onManage} className="gap-2 text-[13px]">
          <Settings2 className="size-4 text-muted-foreground" aria-hidden="true" />
          {playlists.length > 0 ? "Manage playlists" : "Add a playlist"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
