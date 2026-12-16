import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";

import { AppHeader } from "@/components/playon/AppHeader";
import { ChannelGrid } from "@/components/playon/ChannelGrid";
import { ChannelToolbar } from "@/components/playon/ChannelToolbar";
import { MenuPanel } from "@/components/playon/MenuPanel";
import { PlaylistManager } from "@/components/playon/PlaylistManager";
import { PlaylistSelector } from "@/components/playon/PlaylistSelector";
import { ShowMoreChannels } from "@/components/playon/ShowMoreChannels";
import { VideoPlayer } from "@/components/playon/VideoPlayer";
import { MENU_SECTIONS, type MenuSectionId } from "@/data/menu-sections";
import { SAMPLE_CHANNELS, SAMPLE_PLAYLIST_NAME } from "@/data/sample-channels";
import { usePlaylists } from "@/hooks/use-playlists";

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

/** How many channel cards are drawn at first, and added by each "Show more". */
const GRID_STEP = 300;
const SAMPLE_KEY = "sample";

function Index() {
  const library = usePlaylists();
  // The sample channels stand in only while no playlist is saved on this device.
  const usingSample = library.ready && library.playlists.length === 0;
  const channels = usingSample ? SAMPLE_CHANNELS : library.channels;
  const activePlaylist = library.playlists.find((playlist) => playlist.id === library.activeId);
  const playlistKey = usingSample ? SAMPLE_KEY : library.activeId;
  const isLoading = !library.ready || library.channelsLoading;

  const [activeChannelId, setActiveChannelId] = useState<string | undefined>(undefined);
  // Search and category only hold what the toolbar shows. Filtering arrives in Phase 5.
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [openSectionId, setOpenSectionId] = useState<MenuSectionId | undefined>(undefined);
  // Playback and the "show more" position belong to one playlist: opening another
  // playlist starts again from a stopped player and the first cards.
  const [startedIn, setStartedIn] = useState<string | undefined>(undefined);
  const [grid, setGrid] = useState<{ key: string | undefined; count: number }>({
    key: undefined,
    count: GRID_STEP,
  });

  const categories = useMemo(
    () => ["All", ...new Set(channels.map((channel) => channel.category))],
    [channels],
  );

  const openSection = MENU_SECTIONS.find((section) => section.id === openSectionId);
  const activeChannel = channels.find((channel) => channel.id === activeChannelId) ?? channels[0];
  const playbackStarted = playlistKey !== undefined && startedIn === playlistKey;
  const visibleCount = grid.key === playlistKey ? grid.count : GRID_STEP;
  const visibleChannels =
    channels.length > visibleCount ? channels.slice(0, visibleCount) : channels;

  // Another playlist always opens with the player stopped, even one that was playing before.
  useEffect(() => {
    setStartedIn(undefined);
  }, [playlistKey]);

  const openPlaylist = (playlistId: string) => {
    setStartedIn(undefined);
    void library.activate(playlistId);
  };

  const selectChannel = (id: string) => {
    setActiveChannelId(id);
    setStartedIn(playlistKey);
  };

  const stepChannel = (offset: number) => {
    const count = channels.length;
    if (count === 0) return;
    const current = channels.findIndex((channel) => channel.id === activeChannel?.id);
    const next = channels[(Math.max(current, 0) + offset + count) % count];
    if (next) selectChannel(next.id);
  };

  const playlistsBody = (
    <PlaylistManager
      playlists={library.playlists}
      activeId={library.activeId}
      onAddUrl={library.addFromUrl}
      onAddFile={library.addFromFile}
      onOpen={openPlaylist}
      onRefresh={library.refresh}
      onRename={library.rename}
      onDelete={library.remove}
    />
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader menuSections={MENU_SECTIONS} onMenuSelect={setOpenSectionId} />
      <main className="mx-auto w-full max-w-6xl pb-6 sm:px-4 sm:pt-3">
        <VideoPlayer
          channel={activeChannel}
          started={playbackStarted}
          onStart={() => setStartedIn(playlistKey)}
          canStep={channels.length > 1}
          onPrevious={() => stepChannel(-1)}
          onNext={() => stepChannel(1)}
        />
        <div className="flex flex-col gap-2.5 px-2 pt-2.5 sm:px-0 sm:pt-4">
          <ChannelToolbar
            playlistSelector={
              <PlaylistSelector
                currentName={
                  usingSample ? SAMPLE_PLAYLIST_NAME : (activePlaylist?.name ?? "Loading…")
                }
                playlists={library.playlists}
                activeId={library.activeId}
                onSelect={openPlaylist}
                onManage={() => setOpenSectionId("playlists")}
              />
            }
            showSampleBadge={usingSample}
            channelCount={channels.length}
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            search={search}
            onSearchChange={setSearch}
          />
          {isLoading ? (
            <p role="status" className="py-8 text-center text-xs text-muted-foreground">
              Loading playlist…
            </p>
          ) : (
            <>
              <ChannelGrid
                channels={visibleChannels}
                activeChannelId={activeChannel?.id}
                onSelect={selectChannel}
              />
              <ShowMoreChannels
                shown={visibleChannels.length}
                total={channels.length}
                step={GRID_STEP}
                onShowMore={() => setGrid({ key: playlistKey, count: visibleCount + GRID_STEP })}
              />
            </>
          )}
        </div>
      </main>
      <MenuPanel
        section={openSection}
        {...(openSectionId === "playlists" ? { body: playlistsBody } : {})}
        onClose={() => setOpenSectionId(undefined)}
      />
    </div>
  );
}
