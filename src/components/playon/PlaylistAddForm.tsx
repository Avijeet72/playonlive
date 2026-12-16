import { Link2, LoaderCircle, Upload } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";

type PlaylistAddFormProps = {
  busy: boolean;
  /** Resolves to true when the playlist was added, so the address field can be cleared. */
  onAddUrl: (url: string) => Promise<boolean>;
  onAddFile: (file: File) => Promise<boolean>;
};

export function PlaylistAddForm({ busy, onAddUrl, onAddFile }: PlaylistAddFormProps) {
  const [url, setUrl] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy || url.trim() === "") return;
    if (await onAddUrl(url)) setUrl("");
  };

  return (
    <div className="flex flex-col gap-2">
      <form onSubmit={submit} className="flex gap-2">
        <label className="relative block min-w-0 flex-1">
          <span className="sr-only">Playlist address</span>
          <Link2
            className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="text"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://example.com/playlist.m3u"
            className="h-9 w-full rounded-md border border-border bg-card pl-8 pr-2 text-xs text-foreground outline-hidden placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring"
          />
        </label>
        <button
          type="submit"
          disabled={busy || url.trim() === ""}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-semibold text-primary-foreground outline-hidden transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
        >
          {busy ? <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" /> : null}
          Add
        </button>
      </form>
      <input
        ref={fileInput}
        type="file"
        data-testid="playlist-file-input"
        accept=".m3u,.m3u8,.txt,audio/x-mpegurl,audio/mpegurl,application/vnd.apple.mpegurl,text/plain"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Clear the field so that choosing the same file again still triggers a change.
          event.target.value = "";
          if (file) void onAddFile(file);
        }}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => fileInput.current?.click()}
        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground outline-hidden transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
      >
        <Upload className="size-3.5" aria-hidden="true" />
        Upload M3U file
      </button>
    </div>
  );
}
