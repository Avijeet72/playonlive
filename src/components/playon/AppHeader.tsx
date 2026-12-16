import { MoreVertical, Play } from "lucide-react";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-11 w-full max-w-6xl items-center justify-between px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
            <Play className="size-3.5 fill-current" aria-hidden="true" />
          </span>
          <h1 className="font-display text-[15px] font-bold leading-none tracking-tight text-foreground">
            Play<span className="text-primary">ON</span>
            <span className="ml-1.5 align-middle text-[10px] font-semibold tracking-normal text-muted-foreground">
              2.0
            </span>
          </h1>
        </div>
        {/* Visual only in Phase 1 — the menu itself arrives in Phase 2. */}
        <button
          type="button"
          aria-label="Menu"
          aria-disabled="true"
          className="grid size-8 shrink-0 place-items-center rounded-full text-foreground/80 outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        >
          <MoreVertical className="size-5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
