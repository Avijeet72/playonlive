import { Heart } from "lucide-react";

import type { Channel } from "@/data/channel";
import { cn } from "@/lib/utils";

import { ChannelLogo } from "./ChannelLogo";

type ChannelCardProps = {
  channel: Channel;
  isActive: boolean;
  isFavorite: boolean;
  onSelect: (id: string) => void;
};

// Sizes use clamp() so the card scales down to fit six columns on narrow phones.
export function ChannelCard({ channel, isActive, isFavorite, onSelect }: ChannelCardProps) {
  return (
    <button
      type="button"
      aria-pressed={isActive}
      aria-label={`${channel.number}. ${channel.name}${isFavorite ? " (favorite)" : ""}`}
      onClick={() => onSelect(channel.id)}
      className={cn(
        "group relative flex min-w-0 flex-col overflow-hidden rounded-[clamp(4px,1vw,10px)] border bg-card text-left outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-ring",
        isActive ? "border-primary bg-primary/10" : "border-border hover:border-foreground/25",
      )}
    >
      <span
        className={cn(
          "relative grid aspect-square w-full place-items-center",
          isActive ? "bg-primary/15" : "bg-secondary",
        )}
      >
        <ChannelLogo
          name={channel.name}
          logo={channel.logo}
          textClassName={cn(
            "font-display text-[clamp(0.75rem,2.6vw,1.75rem)] font-bold leading-none tracking-tight",
            isActive ? "text-foreground" : "text-foreground/70",
          )}
        />
        {isFavorite ? (
          <Heart
            aria-hidden="true"
            className="absolute bottom-[6%] right-[6%] size-[clamp(6px,1.5vw,12px)] fill-current text-primary"
          />
        ) : null}
        <span
          aria-hidden="true"
          className="absolute left-[6%] top-[6%] text-[clamp(0.4375rem,1.1vw,0.6875rem)] font-semibold leading-none tabular-nums text-muted-foreground"
        >
          {String(channel.number).padStart(2, "0")}
        </span>
        {isActive ? (
          <span
            aria-hidden="true"
            className="absolute right-[7%] top-[7%] size-[clamp(4px,0.9vw,8px)] rounded-full bg-primary"
          />
        ) : null}
      </span>
      <span
        className={cn(
          "flex h-[2.6em] w-full items-center px-[0.4em] text-[clamp(0.5rem,1.2vw,0.8125rem)] font-medium leading-[1.15]",
          isActive ? "text-foreground" : "text-foreground/85",
        )}
      >
        <span className="line-clamp-2 w-full break-words text-center">{channel.name}</span>
      </span>
      {isActive ? (
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-primary" />
      ) : null}
    </button>
  );
}
