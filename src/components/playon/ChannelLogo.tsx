import { useState } from "react";

import { monogram } from "@/lib/monogram";

type ChannelLogoProps = {
  name: string;
  logo: string | undefined;
  /** Classes for the initials shown when there is no logo or it fails to load. */
  textClassName: string;
};

// Shows the playlist's logo for a channel, and the channel's initials whenever the
// logo is missing or cannot be loaded.
export function ChannelLogo({ name, logo, textClassName }: ChannelLogoProps) {
  const [failedLogo, setFailedLogo] = useState<string | undefined>(undefined);

  if (logo && failedLogo !== logo) {
    return (
      <img
        src={logo}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        onError={() => setFailedLogo(logo)}
        className="absolute inset-0 size-full object-contain p-[12%]"
      />
    );
  }
  return (
    <span aria-hidden="true" className={textClassName}>
      {monogram(name)}
    </span>
  );
}
