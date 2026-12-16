<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## PlayON structure
- UI pieces live in `src/components/playon/`, one component per file; `src/routes/index.tsx` only composes them and owns screen state. Why: phases add features without rewriting approved screens.
- Channel/playlist data and types live in `src/data/`; components receive data through props and never import sample data directly. Why: sample data gets swapped for real playlists without touching the UI.
- The channel grid is `grid-cols-6` with no responsive column variants; card sizes scale with `clamp()`. Why: six columns on every screen is a fixed product rule.
- The app is dark-only: dark values sit in `:root` in `src/styles.css`, there is no `.dark` block. Why: no light theme exists.
- Playback lives in `src/hooks/use-stream-player.ts`; which engine to try, and in what order, is decided by the pure functions in `src/lib/stream-plan.ts`. Why: the engine order is a product rule and must stay unit-testable.
- `hls.js` is loaded only with a dynamic `import()` inside the player hook, never statically. Why: it is browser-only and pages are server-rendered.
- Saved playlists live on the device in IndexedDB and are read and written only through `src/lib/playlist-store.ts`; `src/hooks/use-playlists.ts` is the only caller. Why: the user chose device storage, and one door keeps data from being lost by accident.
- Playlists are downloaded by the browser itself (`src/lib/playlist-fetch.ts`), never through a server proxy. Why: the user requires that browser security rules are not bypassed.
- Favorites and recently watched channels are read and written only through `src/lib/library-store.ts`, called only by `src/hooks/use-channel-library.ts`; the rules for both lists are pure functions in `src/lib/channel-library.ts`. Why: same single-door rule as playlists.
- A saved channel is identified by playlist id plus its main stream address (`channelKey`), never by its position. Why: refreshing a playlist renumbers channels.
- Combining repeated playlist entries into one channel with several servers happens in `mergeDuplicateChannels` only. Why: the combining rule is a product decision that may change.
