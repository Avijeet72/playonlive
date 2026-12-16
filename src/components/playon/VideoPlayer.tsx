import { Heart, LoaderCircle, Play, RotateCw, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import type { Channel } from "@/data/channel";
import { useAutoHide } from "@/hooks/use-auto-hide";
import { useChannelServers } from "@/hooks/use-channel-servers";
import { useStreamPlayer, type PlayerErrorKind } from "@/hooks/use-stream-player";
import { cn } from "@/lib/utils";

import { PlayerControls } from "./PlayerControls";

type VideoPlayerProps = {
  channel: Channel | undefined;
  /** False until the viewer asks for playback; nothing is loaded before that. */
  started: boolean;
  onStart: () => void;
  canStep: boolean;
  onPrevious: () => void;
  onNext: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  /** Called once each time a channel actually starts playing. */
  onWatched: (channel: Channel) => void;
};

const ERROR_TEXT: Record<PlayerErrorKind, { title: string; detail: string }> = {
  "no-stream": {
    title: "No stream for this channel",
    detail: "This channel has no stream address, so there is nothing to play.",
  },
  unsupported: {
    title: "This browser cannot play this stream",
    detail: "The stream's format is not supported by this browser.",
  },
  "load-failed": {
    title: "This stream could not be played",
    detail:
      "It may be offline, in a format this browser cannot play, or its server may not allow playback on other websites.",
  },
  timeout: {
    title: "This stream took too long to start",
    detail: "It did not start within 20 seconds. It may be offline or very slow.",
  },
};

type WebkitVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

export function VideoPlayer({
  channel,
  started,
  onStart,
  canStep,
  onPrevious,
  onNext,
  isFavorite,
  onToggleFavorite,
  onWatched,
}: VideoPlayerProps) {
  const containerRef = useRef<HTMLElement>(null);
  const controlsWereVisible = useRef(true);
  const reportedChannel = useRef<string | undefined>(undefined);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const servers = useChannelServers(channel);
  const player = useStreamPlayer({
    url: servers.url,
    active: started && channel !== undefined,
    // When a server fails, the channel's next server is tried before any error is shown.
    onFail: servers.fallBack,
  });
  const { status, error } = player;
  const isPlaying = status === "playing" || status === "buffering";
  const serverCount = servers.servers.length;
  const { visible: controlsVisible, poke } = useAutoHide(status === "playing");

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    if (!channel || status !== "playing") {
      if (status === "idle" || status === "error") reportedChannel.current = undefined;
      return;
    }
    if (reportedChannel.current === channel.id) return;
    reportedChannel.current = channel.id;
    onWatched(channel);
  }, [channel, status, onWatched]);

  const toggleFullscreen = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch(() => {});
      return;
    }
    if ("requestFullscreen" in container) {
      void container.requestFullscreen().catch(() => {});
      return;
    }
    // iPhone browsers can only put the video element itself into fullscreen.
    const video: WebkitVideo | null = player.videoRef.current;
    video?.webkitEnterFullscreen?.();
  }, [player.videoRef]);

  // Starts again from the channel's first server.
  const retry = () => {
    servers.select(0);
    player.retry();
  };

  const playPause = () => {
    if (status === "idle") onStart();
    else if (status === "error") retry();
    else player.togglePlay();
    poke();
  };

  const onSurfaceClick = () => {
    if (status === "idle") {
      onStart();
      return;
    }
    if (status !== "playing" && status !== "paused" && status !== "buffering") return;
    // A tap that only brought the hidden controls back must not also pause.
    if (!controlsWereVisible.current) {
      poke();
      return;
    }
    player.togglePlay();
    poke();
  };

  const baseError = error ? ERROR_TEXT[error] : undefined;
  const errorText =
    baseError && error !== "no-stream" && serverCount > 1
      ? {
          title: "None of this channel's servers could be played",
          detail: `All ${serverCount} servers were tried. They may be offline, in a format this browser cannot play, or not allow playback on other websites.`,
        }
      : baseError;

  return (
    <section
      ref={containerRef}
      aria-label="Video player"
      data-testid="player"
      data-status={status}
      data-engine={player.engine ?? "none"}
      data-server={serverCount > 0 ? servers.index + 1 : 0}
      onPointerMove={(event) => {
        if (event.pointerType === "mouse") poke();
      }}
      onFocusCapture={poke}
      onKeyDown={poke}
      className={cn(
        "relative mx-auto aspect-video w-full max-w-4xl overflow-hidden border-y border-border bg-player sm:rounded-xl sm:border [&:fullscreen]:rounded-none [&:fullscreen]:border-0",
        !controlsVisible && "cursor-none",
      )}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,var(--player-glow),transparent_65%)]"
      />
      <video ref={player.videoRef} playsInline className="absolute inset-0 size-full object-contain" />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        onPointerDown={() => {
          controlsWereVisible.current = controlsVisible;
        }}
        onClick={onSurfaceClick}
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-20 top-0 grid place-items-center px-4 sm:bottom-24">
        {status === "idle" || status === "paused" ? (
          <button
            type="button"
            aria-label="Play channel"
            onClick={playPause}
            className="pointer-events-auto grid size-12 place-items-center rounded-full border border-border bg-secondary/80 text-foreground outline-hidden transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring sm:size-16"
          >
            <Play className="size-5 translate-x-px fill-current sm:size-7" aria-hidden="true" />
          </button>
        ) : null}

        {status === "loading" || status === "buffering" ? (
          <div
            role="status"
            className="flex flex-col items-center gap-1.5 rounded-lg bg-background/60 px-3 py-2 text-center"
          >
            <LoaderCircle className="size-6 animate-spin text-primary sm:size-8" aria-hidden="true" />
            <p className="text-[11px] text-foreground/90 sm:text-sm">
              {status === "buffering"
                ? "Buffering…"
                : serverCount > 1
                  ? `Loading server ${servers.index + 1} of ${serverCount}…`
                  : "Loading stream…"}
            </p>
          </div>
        ) : null}

        {status === "error" && errorText ? (
          <div
            role="alert"
            data-testid="player-error"
            className="pointer-events-auto flex max-w-sm flex-col items-center gap-1 text-center"
          >
            <TriangleAlert className="size-5 text-primary sm:size-6" aria-hidden="true" />
            <p className="text-xs font-semibold text-foreground sm:text-sm">{errorText.title}</p>
            <p className="text-[10px] leading-snug text-muted-foreground sm:text-xs">
              {errorText.detail}
            </p>
            {error !== "no-stream" ? (
              <button
                type="button"
                onClick={retry}
                className="mt-1 inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-secondary px-3 text-[11px] font-medium text-foreground outline-hidden transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                <RotateCw className="size-3" aria-hidden="true" />
                Try again
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      <div
        data-testid="player-controls"
        data-visible={controlsVisible}
        className={cn(
          // The fade above the buttons must not swallow taps meant for what is behind it.
          "pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-linear-to-t from-background/95 via-background/60 to-transparent px-1.5 pb-1 pt-8 transition-opacity duration-200 sm:gap-2 sm:px-3 sm:pb-2",
          controlsVisible ? "opacity-100" : "opacity-0",
        )}
      >
        {channel ? (
          <div className="flex items-end gap-2 px-1.5">
            <span className="rounded-sm bg-primary px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-primary-foreground sm:text-xs">
              {String(channel.number).padStart(2, "0")}
            </span>
            <div className="min-w-0 flex-1">
              <p
                data-testid="player-channel-name"
                className="truncate font-display text-sm font-semibold leading-tight text-foreground sm:text-lg"
              >
                {channel.name}
              </p>
              <p className="truncate text-[10px] text-muted-foreground sm:text-xs">
                {channel.category}
              </p>
            </div>
            <button
              type="button"
              aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
              aria-pressed={isFavorite}
              onClick={() => {
                onToggleFavorite();
                poke();
              }}
              className={cn(
                "grid size-9 shrink-0 place-items-center rounded-full outline-hidden transition-colors hover:bg-foreground/15 focus-visible:ring-2 focus-visible:ring-ring",
                controlsVisible && "pointer-events-auto",
                isFavorite ? "text-primary" : "text-foreground",
              )}
            >
              <Heart className={cn("size-[18px]", isFavorite && "fill-current")} aria-hidden="true" />
            </button>
          </div>
        ) : null}
        <div className={controlsVisible ? "pointer-events-auto" : undefined}>
          <PlayerControls
            isPlaying={isPlaying}
            playDisabled={status === "loading" || error === "no-stream" || channel === undefined}
            onPlayPause={playPause}
            stepDisabled={!canStep}
            onPrevious={onPrevious}
            onNext={onNext}
            isMuted={player.isMuted}
            volume={player.volume}
            onToggleMute={player.toggleMute}
            onVolumeChange={player.setVolume}
            serverCount={serverCount}
            serverIndex={servers.index}
            onNextServer={() => {
              servers.select((servers.index + 1) % serverCount);
              if (status === "error") player.retry();
              poke();
            }}
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
          />
        </div>
      </div>
    </section>
  );
}
