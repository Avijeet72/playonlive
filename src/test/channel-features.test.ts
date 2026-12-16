import { describe, expect, it } from "vitest";

import type { Channel } from "@/data/channel";
import { filterChannels } from "@/lib/channel-filter";
import { addRecent, RECENT_LIMIT, toggleFavorite, toSavedChannel } from "@/lib/channel-library";
import { mergeDuplicateChannels, nextServer } from "@/lib/channel-merge";

const channel = (id: string, name: string, category: string, streamUrl: string): Channel => ({
  id,
  number: 0,
  name,
  category,
  streamUrl,
});

describe("filterChannels", () => {
  const list = [channel("1", "World News", "News", "u1"), channel("2", "Sport One", "Sports", "u2")];
  it("filters by category and by name, ignoring letter case", () => {
    expect(filterChannels(list, "All", "")).toEqual(list);
    expect(filterChannels(list, "Sports", "").map((item) => item.id)).toEqual(["2"]);
    expect(filterChannels(list, "All", " NEWS ").map((item) => item.id)).toEqual(["1"]);
    expect(filterChannels(list, "Sports", "news")).toEqual([]);
  });
});

describe("mergeDuplicateChannels", () => {
  it("combines entries with the same name in the same group into one channel with servers", () => {
    const merged = mergeDuplicateChannels([
      channel("a", "One", "News", "u1"),
      channel("b", "Two", "News", "u2"),
      channel("c", "one", "News", "u3"),
      channel("d", "One", "Sports", "u4"),
    ]);
    expect(merged.map((item) => [item.id, item.number, item.sources])).toEqual([
      ["a", 1, ["u1", "u3"]],
      ["b", 2, undefined],
      ["d", 3, undefined],
    ]);
  });
});

describe("nextServer", () => {
  it("moves to the next untried server and stops when all were tried", () => {
    expect(nextServer(3, [0], 0)).toBe(1);
    expect(nextServer(3, [1, 2], 2)).toBe(0);
    expect(nextServer(3, [0, 1, 2], 2)).toBeUndefined();
    expect(nextServer(1, [0], 0)).toBeUndefined();
  });
});

describe("favorites and recently watched", () => {
  const one = toSavedChannel("p", channel("1", "One", "News", "u1"), 1);
  it("adds a favorite, and removes it when toggled again", () => {
    const added = toggleFavorite([], one);
    expect(added).toEqual([one]);
    expect(toggleFavorite(added, { ...one, at: 2 })).toEqual([]);
  });
  it("keeps a watched channel once, newest first, up to the limit", () => {
    let list = addRecent([], one);
    for (let index = 0; index < RECENT_LIMIT; index += 1) {
      list = addRecent(list, toSavedChannel("p", channel(`x${index}`, "X", "News", `x${index}`), 2));
    }
    expect(list).toHaveLength(RECENT_LIMIT);
    list = addRecent(addRecent([], one), { ...one, at: 5 });
    expect(list).toEqual([{ ...one, at: 5 }]);
  });
});
