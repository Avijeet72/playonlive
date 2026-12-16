import type { ReactNode } from "react";

import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { MenuSection } from "@/data/menu-sections";

import { MENU_ICONS } from "./menu-icons";

type MenuPanelProps = {
  section: MenuSection | undefined;
  /** Real content for the open section, once its phase has built it. */
  body?: ReactNode;
  onClose: () => void;
};

// One panel for every menu section. Each later phase replaces a section's body with its real
// content; until then the body says plainly that the section is not built yet.
export function MenuPanel({ section, body, onClose }: MenuPanelProps) {
  const Icon = section ? MENU_ICONS[section.id] : undefined;

  return (
    <Sheet
      open={section !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent side="right" className="w-full gap-0 border-border bg-background p-0 sm:max-w-sm">
        {section && Icon ? (
          <>
            <SheetHeader className="border-b border-border px-4 py-3 text-left">
              <div className="flex items-center gap-2.5 pr-8">
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-secondary text-primary">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <SheetTitle className="truncate font-display text-base font-semibold leading-tight">
                    {section.label}
                  </SheetTitle>
                  <SheetDescription className="text-xs leading-snug">
                    {section.description}
                  </SheetDescription>
                </div>
              </div>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {body ?? (section.id === "about" ? <AboutBody /> : <NotBuiltYet section={section} />)}
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function NotBuiltYet({ section }: { section: MenuSection }) {
  return (
    <div
      data-testid="section-status"
      className="rounded-lg border border-dashed border-border bg-card px-4 py-6 text-center"
    >
      <p className="text-sm font-medium text-foreground">Not available yet</p>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {section.label} is not built yet.
        {section.plannedPhase !== undefined
          ? ` It is planned for Phase ${section.plannedPhase} of the PlayON roadmap.`
          : null}
      </p>
    </div>
  );
}

function AboutBody() {
  return (
    <div className="flex flex-col gap-4 text-sm">
      <div>
        <p className="font-display text-xl font-bold tracking-tight text-foreground">
          Play<span className="text-primary">ON</span>
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">Version 2.0 · in development</p>
      </div>
      <p className="leading-relaxed text-muted-foreground">
        PlayON is an IPTV player for the web. It plays the channels from playlists you add
        yourself and keeps the player and the channel grid together on one screen.
      </p>
      <p className="leading-relaxed text-muted-foreground">
        PlayON does not include or provide any channels or streams of its own.
      </p>
    </div>
  );
}
