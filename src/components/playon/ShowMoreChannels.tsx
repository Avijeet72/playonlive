type ShowMoreChannelsProps = {
  shown: number;
  total: number;
  step: number;
  onShowMore: () => void;
};

// Large playlists are drawn in steps so the page stays responsive on phones.
export function ShowMoreChannels({ shown, total, step, onShowMore }: ShowMoreChannelsProps) {
  if (shown >= total) return null;
  const next = Math.min(step, total - shown);
  return (
    <div className="flex flex-col items-center gap-1.5 pt-1">
      <p className="text-[11px] tabular-nums text-muted-foreground">
        Showing {shown} of {total} channels
      </p>
      <button
        type="button"
        onClick={onShowMore}
        className="h-8 rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground outline-hidden transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        Show {next} more
      </button>
    </div>
  );
}
