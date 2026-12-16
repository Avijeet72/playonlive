import { MoreVertical } from "lucide-react";
import { Fragment } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { MenuSection, MenuSectionId } from "@/data/menu-sections";

import { MENU_ICONS } from "./menu-icons";

type MainMenuProps = {
  sections: MenuSection[];
  onSelect: (id: MenuSectionId) => void;
};

export function MainMenu({ sections, onSelect }: MainMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Menu"
          className="grid size-8 shrink-0 place-items-center rounded-full text-foreground/80 outline-hidden transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-accent data-[state=open]:text-foreground"
        >
          <MoreVertical className="size-5" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={6} className="w-56">
        {sections.map((section, index) => {
          const Icon = MENU_ICONS[section.id];
          const previous = sections[index - 1];
          const startsGroup = previous !== undefined && previous.group !== section.group;
          return (
            <Fragment key={section.id}>
              {startsGroup ? <DropdownMenuSeparator /> : null}
              <DropdownMenuItem
                onSelect={() => onSelect(section.id)}
                className="gap-2.5 py-2 text-[13px]"
              >
                <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
                {section.label}
              </DropdownMenuItem>
            </Fragment>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
