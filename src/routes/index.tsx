import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { AppHeader } from "@/components/playon/AppHeader";
import { ChannelGrid } from "@/components/playon/ChannelGrid";
import { ChannelToolbar } from "@/components/playon/ChannelToolbar";
import { MenuPanel } from "@/components/playon/MenuPanel";
import { VideoPlayer } from "@/components/playon/VideoPlayer";
import { MENU_SECTIONS, type MenuSectionId } from "@/data/menu-sections";
import { SAMPLE_CATEGORIES, SAMPLE_CHANNELS, SAMPLE_PLAYLIST_NAME } from "@/data/sample-channels";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PlayON 2.0 — Premium IPTV Player" },
      {
        name: "description",
        content:
          "Watch your IPTV playlists in one place with PlayON 2.0: player and channel grid on a single screen.",
      },
      { property: "og:title", content: "PlayON 2.0 — Premium IPTV Player" },
      {
        property: "og:description",
        content:
          "Watch your IPTV playlists in one place with PlayON 2.0: player and channel grid on a single screen.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [activeChannelId, setActiveChannelId] = useState<string | undefined>(
    SAMPLE_CHANNELS[0]?.id,
  );
  // Phase 1: these only hold what the toolbar shows. Filtering arrives in Phase 5.
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const [openSectionId, setOpenSectionId] = useState<MenuSectionId | undefined>(undefined);

  const openSection = MENU_SECTIONS.find((section) => section.id === openSectionId);
  const activeChannel = SAMPLE_CHANNELS.find((channel) => channel.id === activeChannelId);
  // Nothing is loaded until the viewer presses play or picks a channel.
  const [playbackStarted, setPlaybackStarted] = useState(false);

  const selectChannel = (id: string) => {
    setActiveChannelId(id);
    setPlaybackStarted(true);
  };

  const stepChannel = (offset: number) => {
    const count = SAMPLE_CHANNELS.length;
    if (count === 0) return;
    const current = SAMPLE_CHANNELS.findIndex((channel) => channel.id === activeChannelId);
    const next = SAMPLE_CHANNELS[(Math.max(current, 0) + offset + count) % count];
    if (next) selectChannel(next.id);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader menuSections={MENU_SECTIONS} onMenuSelect={setOpenSectionId} />
      <main className="mx-auto w-full max-w-6xl pb-6 sm:px-4 sm:pt-3">
        <VideoPlayer
          channel={activeChannel}
          started={playbackStarted}
          onStart={() => setPlaybackStarted(true)}
          canStep={SAMPLE_CHANNELS.length > 1}
          onPrevious={() => stepChannel(-1)}
          onNext={() => stepChannel(1)}
        />
        <div className="flex flex-col gap-2.5 px-2 pt-2.5 sm:px-0 sm:pt-4">
          <ChannelToolbar
            playlistName={SAMPLE_PLAYLIST_NAME}
            channelCount={SAMPLE_CHANNELS.length}
            categories={SAMPLE_CATEGORIES}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            search={search}
            onSearchChange={setSearch}
          />
          <ChannelGrid
            channels={SAMPLE_CHANNELS}
            activeChannelId={activeChannelId}
            onSelect={selectChannel}
          />
        </div>
      </main>
      <MenuPanel section={openSection} onClose={() => setOpenSectionId(undefined)} />
    </div>
  );
}
