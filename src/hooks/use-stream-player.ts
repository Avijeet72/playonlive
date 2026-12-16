import type Hls from "hls.js";
import { useCallback, useEffect, useRef, useState } from "react";

import { detectStreamKind, planEngines, type PlaybackEngine } from "@/lib/stream-plan";

export type PlayerStatus = "idle" | "loading" | "playing" | "paused" | "buffering" | "error";
export type PlayerErrorKind = "no-stream" | "unsupported" | "load-failed" | "timeout";

/** How long one engine may take to produce playable video before it counts as failed. */
export const START_TIMEOUT_MS = 20_000;

type Options = {
  /** Stream address of the current channel, if it has one. */
  url: string | undefined;
  /** False until the viewer has asked for playback; nothing is loaded before that. */
  active: boolean;
  /**
   * Called when the address could not be played by any engine. Return true when another
   * address will be supplied instead (the channel's next server): no error is shown then.
   */
  onFail?: () => boolean;
};

export function useStreamPlayer({ url, active, onFail }: Options) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onFailRef = useRef(onFail);
  useEffect(() => {
    onFailRef.current = onFail;
  });
  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [error, setError] = useState<PlayerErrorKind | undefined>(undefined);
  const [engine, setEngine] = useState<PlaybackEngine | undefined>(undefined);
  const [retryCount, setRetryCount] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    setEngine(undefined);
    if (!video || !active) {
      setStatus("idle");
      setError(undefined);
      return;
    }
    if (!url) {
      setStatus("error");
      setError("no-stream");
      return;
    }

    let cancelled = false;
    let hls: Hls | undefined;
    let detachNative: (() => void) | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const clearTimer = () => {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
    };

    const stopEngine = () => {
      clearTimer();
      detachNative?.();
      detachNative = undefined;
      hls?.destroy();
      hls = undefined;
      video.removeAttribute("src");
      video.load();
    };

    const onPlaying = () => {
      clearTimer();
      setStatus("playing");
    };
    const onPause = () => {
      // readyState 0 means the source is being swapped, not that the viewer paused.
      if (video.readyState === 0) return;
      setStatus((previous) =>
        previous === "playing" || previous === "buffering" ? "paused" : previous,
      );
    };
    const onEnded = () => setStatus("paused");
    const onWaiting = () =>
      setStatus((previous) => (previous === "playing" ? "buffering" : previous));
    const onCanPlay = () => {
      clearTimer();
      // Ready but not running: the browser refused to start playback on its own.
      setStatus((previous) =>
        (previous === "loading" || previous === "buffering") && video.paused ? "paused" : previous,
      );
    };

    video.addEventListener("playing", onPlaying);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onEnded);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("canplay", onCanPlay);

    setStatus("loading");
    setError(undefined);

    const start = async () => {
      const kind = detectStreamKind(url);
      let HlsCtor: typeof Hls | undefined;
      if (kind !== "file") {
        try {
          HlsCtor = (await import("hls.js")).default;
        } catch {
          HlsCtor = undefined;
        }
        if (cancelled) return;
      }

      const engines = planEngines(kind, {
        nativeHls: video.canPlayType("application/vnd.apple.mpegurl") !== "",
        hlsJs: HlsCtor?.isSupported() ?? false,
      });
      let nextIndex = 0;

      const startNext = (reason: PlayerErrorKind) => {
        if (cancelled) return;
        stopEngine();
        const next = engines[nextIndex];
        nextIndex += 1;
        if (next === undefined) {
          if (onFailRef.current?.() === true) return;
          setStatus("error");
          setError(reason);
          return;
        }

        setStatus("loading");
        setEngine(next);
        timer = setTimeout(() => startNext("timeout"), START_TIMEOUT_MS);

        if (next === "native") {
          const onError = () => startNext("load-failed");
          video.addEventListener("error", onError);
          detachNative = () => video.removeEventListener("error", onError);
          video.src = url;
          video.load();
          video.play().catch(() => {});
          return;
        }

        if (!HlsCtor) {
          startNext("unsupported");
          return;
        }
        const { Events, ErrorTypes } = HlsCtor;
        const instance = new HlsCtor();
        hls = instance;
        let triedMediaRecovery = false;
        instance.on(Events.MANIFEST_PARSED, () => {
          video.play().catch(() => {});
        });
        instance.on(Events.ERROR, (_event, data) => {
          if (!data.fatal) return;
          if (data.type === ErrorTypes.MEDIA_ERROR && !triedMediaRecovery) {
            triedMediaRecovery = true;
            instance.recoverMediaError();
            return;
          }
          startNext("load-failed");
        });
        instance.loadSource(url);
        instance.attachMedia(video);
      };

      startNext("unsupported");
    };

    void start();

    return () => {
      cancelled = true;
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("canplay", onCanPlay);
      stopEngine();
    };
  }, [url, active, retryCount]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    video.muted = isMuted;
  }, [volume, isMuted]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, []);

  const retry = useCallback(() => setRetryCount((count) => count + 1), []);

  const setVolume = useCallback((value: number) => {
    const clamped = Math.min(1, Math.max(0, value));
    setVolumeState(clamped);
    setIsMuted(clamped === 0);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((muted) => !muted);
    // Unmuting at zero volume would still be silent, so bring the volume back up.
    setVolumeState((current) => (current === 0 ? 0.5 : current));
  }, []);

  return {
    videoRef,
    status,
    error,
    engine,
    volume,
    isMuted,
    togglePlay,
    retry,
    setVolume,
    toggleMute,
  };
}
