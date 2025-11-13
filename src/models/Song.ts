export type Song = {
  id?: number;
  title: string;
  artist: string;
  image: any;
  source: any | null;
  // legacy/alias: some parts of the app use `audio` instead of `source`.
  // Keep both in the type to avoid TS errors when accessing `song.audio`.
  audio?: any | null;
};
