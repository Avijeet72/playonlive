export type Channel = {
  id: string;
  number: number;
  name: string;
  category: string;
  /** Missing when the channel has no stream address. */
  streamUrl?: string;
  /** Logo address from the playlist, when it gives one. */
  logo?: string;
};
