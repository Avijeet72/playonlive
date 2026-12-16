import { Play } from "lucide-react";

import type { MenuSection, MenuSectionId } from "@/data/menu-sections";

import { MainMenu } from "./MainMenu";

type AppHeaderProps = {
  menuSections: MenuSection[];
  onMenuSelect: (id: MenuSectionId) => void;
};

export function AppHeader({ menuSections, onMenuSelect }: AppHeaderProps) {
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
        <MainMenu sections={menuSections} onSelect={onMenuSelect} />
      </div>
    </header>
  );
}
