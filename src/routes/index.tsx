import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";

import { AppHeader } from "@/components/playon/AppHeader";
import { ChannelGrid } from "@/components/playon/ChannelGrid";
import { ChannelToolbar } from "@/components/playon/ChannelToolbar";
import { MenuPanel } from "@/components/playon/MenuPanel";
import { PlaylistManager } from "@/components/playon/PlaylistManager";
import { PlaylistSelector } from "@/components/playon/PlaylistSelector";
import { SavedChannelList, type SavedChannelItem } from "@/components/playon/SavedChannelList";
import { ShowMoreChannels } from "@/components/playon/ShowMoreChannels";
import { VideoPlayer } from "@/components/playon/VideoPlayer";
import type { Channel } from "@/data/channel";
import { MENU_SECTIONS, type MenuSectionId } from "@/data/menu-sections";
import {
  SAMPLE_CHANNELS,
  SAMPLE_PLAYLIST_ID,
  SAMPLE_PLAYLIST_NAME,
} from "@/data/sample-channels";
import type { SavedChannel } from "@/data/saved-channel";
import { useChannelLibrary } from "@/hooks/use-channel-library";
import { usePlaylists } from "@/hooks/use-playlists";
import { ALL_CATEGORIES, categoriesOf, filterChannels } from "@/lib/channel-filter";
import { channelKey, toSavedChannel } from "@/lib/channel-library";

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

type Filters = { key: string | undefined; category: string; search: string };

function Index() {
  const library = usePlaylists();
  const saved = useChannelLibrary();
  // The sample channels stand in only while no playlist is saved on this device.
  const usingSample = library.ready && library.playlists.length === 0;
  const channels = usingSample ? SAMPLE_CHANNELS : library.channels;
  const activePlaylist = library.playlists.find((playlist) => playlist.id === library.activeId);
  const playlistKey = usingSample ? SAMPLE_PLAYLIST_ID : library.activeId;
  const isLoading = !library.ready || library.channelsLoading;

  const [activeChannelId, setActiveChannelId] = useState<string | undefined>(undefined);
  const [openSectionId, setOpenSectionId] = useState<MenuSectionId | undefined>(undefined);
  // Search, category, playback and the "show more" position belong to one playlist:
  // another playlist opens unfiltered, with the player stopped and the first cards.
  const [filters, setFilters] = useState<Filters>({
    key: undefined,
    category: ALL_CATEGORIES,
    search: "",
  });
  const [startedIn, setStartedIn] = useState<string | undefined>(undefined);
  const [grid, setGrid] = useState<{ key: string; count: number }>({ key: "", count: GRID_STEP });

  const category = filters.key === playlistKey ? filters.category : ALL_CATEGORIES;
  const search = filters.key === playlistKey ? filters.search : "";
  const categories = useMemo(() => categoriesOf(channels), [channels]);
  const filtered = useMemo(
    () => filterChannels(channels, category, search),
    [channels, category, search],
  );

  const gridKey = `${playlistKey ?? ""}\u0000${category}\u0000${search}`;
  const visibleCount = grid.key === gridKey ? grid.count : GRID_STEP;
  const visibleChannels = filtered.length > visibleCount ? filtered.slice(0, visibleCount) : filtered;

  const openSection = MENU_SECTIONS.find((section) => section.id === openSectionId);
  const activeChannel = channels.find((channel) => channel.id === activeChannelId) ?? channels[0];
  const playbackStarted = playlistKey !== undefined && startedIn === playlistKey;

  const favoriteKeys = useMemo(
    () =>
      new Set(
        saved.favorites.filter((item) => item.playlistId === playlistKey).map((item) => item.key),
      ),
    [saved.favorites, playlistKey],
  );
  const favoriteIds = useMemo(
    () =>
      new Set(
        visibleChannels
          .filter((channel) => favoriteKeys.has(channelKey(channel)))
          .map((channel) => channel.id),
      ),
    [visibleChannels, favoriteKeys],
  );

  const selectChannel = (id: string) => {
    setActiveChannelId(id);
    setStartedIn(playlistKey);
  };

  // Previous and Next move through the channels that are currently shown.
  const stepChannel = (offset: number) => {
    const count = filtered.length;
    if (count === 0) return;
    const current = filtered.findIndex((channel) => channel.id === activeChannel?.id);
    const from = current === -1 ? (offset > 0 ? -1 : 0) : current;
    const next = filtered[(from + offset + count) % count];
    if (next) selectChannel(next.id);
  };

  const openPlaylist = (playlistId: string) => {
    setStartedIn(undefined);
    void library.activate(playlistId);
  };

  const deletePlaylist = async (playlistId: string) => {
    if (playlistId === library.activeId) setStartedIn(undefined);
    const result = await library.remove(playlistId);
    if (result.ok) saved.forgetPlaylist(playlistId);
    return result;
  };

  const { recordWatched } = saved;
  const onWatched = useCallback(
    (channel: Channel) => {
      if (playlistKey !== undefined) recordWatched(toSavedChannel(playlistKey, channel, Date.now()));
    },
    [playlistKey, recordWatched],
  );

  // Only channels whose playlist still exists are listed.
  const describe = (items: SavedChannel[]): SavedChannelItem[] =>
    items.flatMap((item) => {
      if (item.playlistId === SAMPLE_PLAYLIST_ID) {
        return usingSample ? [{ ...item, playlistName: SAMPLE_PLAYLIST_NAME }] : [];
      }
      const playlist = library.playlists.find((entry) => entry.id === item.playlistId);
      return playlist ? [{ ...item, playlistName: playlist.name }] : [];
    });

  // Opens a saved channel, switching to its playlist first when needed.
  const openSaved = async (item: SavedChannel): Promise<boolean> => {
    let list = channels;
    if (item.playlistId !== playlistKey) {
      const loaded = await library.activate(item.playlistId);
      if (!loaded) return false;
      list = loaded;
    }
    const found = list.find((channel) => channelKey(channel) === item.key);
    if (!found) return false;
    setFilters({ key: item.playlistId, category: ALL_CATEGORIES, search: "" });
    setActiveChannelId(found.id);
    setStartedIn(item.playlistId);
    setOpenSectionId(undefined);
    return true;
  };

  const panelBody =
    openSectionId === "playlists" ? (
      <PlaylistManager
        playlists={library.playlists}
        activeId={library.activeId}
        onAddUrl={library.addFromUrl}
        onAddFile={library.addFromFile}
        onOpen={openPlaylist}
        onRefresh={library.refresh}
        onRename={library.rename}
        onDelete={deletePlaylist}
      />
    ) : openSectionId === "favorites" ? (
      <SavedChannelList
        items={describe(saved.favorites)}
        emptyText="No favorites yet. Use the heart in the player to add the channel you are on."
        onOpen={openSaved}
        onRemove={saved.removeFavorite}
        removeLabel="Remove from favorites"
      />
    ) : openSectionId === "recent" ? (
      <SavedChannelList
        items={describe(saved.recents)}
        emptyText="Nothing watched yet. Channels appear here once they start playing."
        onOpen={openSaved}
        onRemove={saved.removeRecent}
        removeLabel="Remove from list"
        action={
          <button
            type="button"
            onClick={saved.clearRecents}
            className="h-7 rounded-full border border-border bg-card px-3 text-[11px] font-medium text-foreground outline-hidden transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
          >
            Clear list
          </button>
        }
      />
    ) : undefined;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader menuSections={MENU_SECTIONS} onMenuSelect={setOpenSectionId} />
      <main className="mx-auto w-full max-w-6xl pb-6 sm:px-4 sm:pt-3">
        <VideoPlayer
          channel={activeChannel}
          started={playbackStarted}
          onStart={() => setStartedIn(playlistKey)}
          canStep={filtered.length > 1}
          onPrevious={() => stepChannel(-1)}
          onNext={() => stepChannel(1)}
          isFavorite={activeChannel !== undefined && favoriteKeys.has(channelKey(activeChannel))}
          onToggleFavorite={() => {
            if (activeChannel && playlistKey !== undefined) {
              saved.toggle(toSavedChannel(playlistKey, activeChannel, Date.now()));
            }
          }}
          onWatched={onWatched}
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
            channelCount={filtered.length}
            totalCount={channels.length}
            categories={categories}
            activeCategory={category}
            onCategoryChange={(next) => setFilters({ key: playlistKey, category: next, search })}
            search={search}
            onSearchChange={(next) => setFilters({ key: playlistKey, category, search: next })}
          />
          {isLoading ? (
            <p role="status" className="py-8 text-center text-xs text-muted-foreground">
              Loading playlist…
            </p>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <p className="text-xs text-muted-foreground">No channels match your search.</p>
              <button
                type="button"
                onClick={() =>
                  setFilters({ key: playlistKey, category: ALL_CATEGORIES, search: "" })
                }
                className="h-8 rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground outline-hidden transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                Show all channels
              </button>
            </div>
          ) : (
            <>
              <ChannelGrid
                channels={visibleChannels}
                activeChannelId={activeChannel?.id}
                favoriteIds={favoriteIds}
                onSelect={selectChannel}
              />
              <ShowMoreChannels
                shown={visibleChannels.length}
                total={filtered.length}
                step={GRID_STEP}
                onShowMore={() => setGrid({ key: gridKey, count: visibleCount + GRID_STEP })}
              />
            </>
          )}
        </div>
      </main>
      <MenuPanel
        section={openSection}
        {...(panelBody ? { body: panelBody } : {})}
        onClose={() => setOpenSectionId(undefined)}
      />
    </div>
  );
}
