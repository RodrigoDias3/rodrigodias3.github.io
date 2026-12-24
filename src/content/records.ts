/** The record shelf in Beyond. One entry per record, in the order they stand. */
export type RecordEntry = {
  title: string;
  artist: string;
  /** Why it is here, in a few words. */
  note?: string;
  /** Spotify address of the song or album, as "spotify:track:..." or "spotify:album:...". */
  uri?: string;
  /** Cover in public/img. Without one the sleeve is printed in these two colours. */
  cover?: string;
  colours: readonly [paper: string, ink: string];
};

/* STAND-INS: replace with Rodrigo's own songs before this goes to main. */
export const records: RecordEntry[] = [
  { title: "Song one", artist: "Stand-in", note: "Your song goes here", colours: ["#d2ff3a", "#0a1613"] },
  { title: "Song two", artist: "Stand-in", note: "Your song goes here", colours: ["#edf1e6", "#027f56"] },
  { title: "Song three", artist: "Stand-in", note: "Your song goes here", colours: ["#027f56", "#edf1e6"] },
  { title: "Song four", artist: "Stand-in", note: "Your song goes here", colours: ["#f2cd2e", "#0a1613"] },
  { title: "Song five", artist: "Stand-in", note: "Your song goes here", colours: ["#1d352e", "#d2ff3a"] },
  { title: "Song six", artist: "Stand-in", note: "Your song goes here", colours: ["#9db3a9", "#0a1613"] },
];
