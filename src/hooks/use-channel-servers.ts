import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { Channel } from "@/data/channel";
import { nextServer, serversOf } from "@/lib/channel-merge";

type ServerState = { channelId: string | undefined; index: number; tried: number[] };

// Which of a channel's servers is in use. A new channel always starts on its first server.
export function useChannelServers(channel: Channel | undefined) {
  const servers = useMemo(() => serversOf(channel), [channel]);
  const [state, setState] = useState<ServerState>({ channelId: undefined, index: 0, tried: [] });
  const current: ServerState =
    state.channelId === channel?.id && state.index < servers.length
      ? state
      : { channelId: channel?.id, index: 0, tried: [] };

  const latest = useRef({ current, count: servers.length });
  useEffect(() => {
    latest.current = { current, count: servers.length };
  });

  /** The server in use failed: move to the next untried one. False when none is left. */
  const fallBack = useCallback((): boolean => {
    const { current: now, count } = latest.current;
    const tried = [...now.tried, now.index];
    const next = nextServer(count, tried, now.index);
    if (next === undefined) return false;
    setState({ channelId: now.channelId, index: next, tried });
    return true;
  }, []);

  /** The viewer picks a server: every server may be tried again from there. */
  const select = useCallback((index: number) => {
    setState({ channelId: latest.current.current.channelId, index, tried: [] });
  }, []);

  return { servers, index: current.index, url: servers[current.index], fallBack, select };
}
