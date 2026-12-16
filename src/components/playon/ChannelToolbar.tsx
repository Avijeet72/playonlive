import { ChevronDown, ListVideo, Search } from "lucide-react";

import { cn } from "@/lib/utils";

type ChannelToolbarProps = {
  playlistName: string;
  channelCount: number;
  categories: string[];
  activeCategory: string;
  onCategoryChange: (category: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
};

// Phase 1: interface only. Search and category filtering are wired up in Phase 5,
// the playlist selector in Phase 4.
export function ChannelToolbar({
  playlistName,
  channelCount,
  categories,
  activeCategory,
  onCategoryChange,
  search,
  onSearchChange,
}: ChannelToolbarProps) {
  return (
    <section aria-label="Channel toolbar" className="flex flex-col gap-2">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
        <button
          type="button"
          aria-label={`Playlist: ${playlistName}`}
          aria-disabled="true"
          className="flex h-8 min-w-0 items-center gap-1.5 rounded-md border border-border bg-card px-2 text-left text-xs font-medium text-foreground outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:w-56"
        >
          <ListVideo className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate">{playlistName}</span>
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>

        <div className="order-3 col-span-2 sm:order-none sm:col-span-1">
          <label className="relative block">
            <span className="sr-only">Search channels</span>
            <Search
              className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search channels"
              className="h-8 w-full rounded-md border border-border bg-card pl-7 pr-2 text-xs text-foreground outline-hidden placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
            />
          </label>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span className="rounded-sm border border-primary/40 bg-primary/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-primary">
            Sample data
          </span>
          <p data-testid="channel-count" className="text-xs tabular-nums text-muted-foreground">
            <span className="font-semibold text-foreground">{channelCount}</span> channels
          </p>
        </div>
      </div>

      <div
        role="group"
        aria-label="Categories"
        className="scrollbar-none -mx-2 flex gap-1.5 overflow-x-auto px-2 sm:mx-0 sm:px-0"
      >
        {categories.map((category) => {
          const isActive = category === activeCategory;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={isActive}
              onClick={() => onCategoryChange(category)}
              className={cn(
                "h-7 shrink-0 rounded-full border px-3 text-[11px] font-medium outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {category}
            </button>
          );
        })}
      </div>
    </section>
  );
}
