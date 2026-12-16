import type { Channel } from "@/data/sample-channels";

import { ChannelCard } from "./ChannelCard";

type ChannelGridProps = {
  channels: Channel[];
  activeChannelId: string | undefined;
  onSelect: (id: string) => void;
};

// Always exactly six columns — never add responsive column variants here.
export function ChannelGrid({ channels, activeChannelId, onSelect }: ChannelGridProps) {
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
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}
