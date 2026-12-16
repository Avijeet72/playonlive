export type Channel = {
  id: string;
  number: number;
  name: string;
  category: string;
  /** Missing when the channel has no stream address. */
  streamUrl?: string;
  /** Every address of a channel that has more than one server; the first is `streamUrl`. */
  sources?: string[];
  /** Logo address from the playlist, when it gives one. */
  logo?: string;
};
