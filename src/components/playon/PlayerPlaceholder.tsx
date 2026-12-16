import { Play } from "lucide-react";

import type { Channel } from "@/data/sample-channels";

type PlayerPlaceholderProps = {
  channel: Channel | undefined;
};

// Phase 1 placeholder: holds the player's place in the layout. The real player arrives in Phase 3.
export function PlayerPlaceholder({ channel }: PlayerPlaceholderProps) {
  return (
    <section
      aria-label="Video player"
      data-testid="player"
      className="relative mx-auto aspect-video w-full max-w-4xl overflow-hidden border-y border-border bg-player sm:rounded-xl sm:border"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--player-glow),transparent_65%)]"
      />
      <span className="absolute left-2.5 top-2.5 rounded-sm border border-border bg-background/60 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:left-4 sm:top-4 sm:text-[10px]">
        Player placeholder
      </span>

      <div className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-2 text-center">
          <span
            aria-hidden="true"
            className="grid size-12 place-items-center rounded-full border border-border bg-secondary/70 text-foreground/70 sm:size-16"
          >
            <Play className="size-5 translate-x-px fill-current sm:size-7" />
          </span>
          <p className="text-[11px] text-muted-foreground sm:text-sm">Playback is not connected yet</p>
        </div>
      </div>

      {channel ? (
        <div className="absolute inset-x-0 bottom-0 flex items-end gap-2 bg-linear-to-t from-background/90 to-transparent px-2.5 pb-2.5 pt-8 sm:px-4 sm:pb-4">
          <span className="rounded-sm bg-primary px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-primary-foreground sm:text-xs">
            {String(channel.number).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <p
              data-testid="player-channel-name"
              className="truncate font-display text-sm font-semibold leading-tight text-foreground sm:text-lg"
            >
              {channel.name}
            </p>
            <p className="truncate text-[10px] text-muted-foreground sm:text-xs">{channel.category}</p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
