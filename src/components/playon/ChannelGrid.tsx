import type { Channel } from "@/data/sample-channels";

import { ChannelCard } from "./ChannelCard";

type ChannelGridProps = {
  channels: Channel[];
  activeChannelId: string | undefined;
  /** Ids of the shown channels that are favorites. */
  favoriteIds: ReadonlySet<string>;
  onSelect: (id: string) => void;
};

// Always exactly six columns — never add responsive column variants here.
export function ChannelGrid({ channels, activeChannelId, favoriteIds, onSelect }: ChannelGridProps) {
  return (
    <section aria-label="Channels">
      <div
        data-testid="channel-grid"
        className="grid grid-cols-6 gap-[clamp(4px,1vw,12px)]"
      >
        {channels.map((channel) => (
          <ChannelCard
            key={channel.id}
            channel={channel}
            isActive={channel.id === activeChannelId}
            isFavorite={favoriteIds.has(channel.id)}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}
