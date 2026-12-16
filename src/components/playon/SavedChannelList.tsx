import { X } from "lucide-react";
import { useState, type ReactNode } from "react";

import type { SavedChannel } from "@/data/saved-channel";

import { ChannelLogo } from "./ChannelLogo";

export type SavedChannelItem = SavedChannel & { playlistName: string };

type SavedChannelListProps = {
  items: SavedChannelItem[];
  emptyText: string;
  /** Resolves to false when the channel is no longer in its playlist. */
  onOpen: (item: SavedChannelItem) => Promise<boolean>;
  onRemove: (item: SavedChannelItem) => void;
  removeLabel: string;
  /** Optional control shown above the list, such as "Clear list". */
  action?: ReactNode;
};

// Body of the Favorites and Recently Watched panels.
export function SavedChannelList({
  items,
  emptyText,
  onOpen,
  onRemove,
  removeLabel,
  action,
}: SavedChannelListProps) {
  const [missing, setMissing] = useState<string | undefined>(undefined);

  if (items.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border bg-card px-4 py-5 text-center text-xs leading-relaxed text-muted-foreground">
        {emptyText}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {action ? <div className="flex justify-end">{action}</div> : null}
      {missing !== undefined ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-xs leading-snug text-foreground"
        >
          “{missing}” is no longer in its playlist, so it cannot be opened.
        </p>
      ) : null}
      <ul className="flex flex-col gap-1.5">
        {items.map((item) => (
          <li
            key={`${item.playlistId}\u0000${item.key}`}
            data-testid="saved-channel"
            className="flex items-center gap-1 rounded-lg border border-border bg-card pr-1"
          >
            <button
              type="button"
              aria-label={`Play ${item.name}`}
              onClick={async () => {
                setMissing(undefined);
                if (!(await onOpen(item))) setMissing(item.name);
              }}
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-2 text-left outline-hidden transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-md bg-secondary">
                <ChannelLogo
                  name={item.name}
                  logo={item.logo}
                  textClassName="font-display text-xs font-bold text-foreground/70"
                />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-foreground">{item.name}</span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {item.category} · {item.playlistName}
                </span>
              </span>
            </button>
            <button
              type="button"
              aria-label={`${removeLabel}: ${item.name}`}
              title={removeLabel}
              onClick={() => onRemove(item)}
              className="grid size-8 shrink-0 place-items-center rounded-md text-muted-foreground outline-hidden transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
