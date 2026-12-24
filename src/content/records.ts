/** The record shelf in Beyond. One entry per song, in the order they stand. */
export type RecordEntry = {
  title: string;
  artist: string;
  /** The id in the song's Spotify address: open.spotify.com/track/<id>. */
  track: string;
  /** Cover in public/img. */
  cover: string;
};

export const records: RecordEntry[] = [
  { title: "Intervalo", artist: "Per7ume with Rui Veloso", track: "1lJgjK9z9gcEmn08w5pWnh", cover: "record-intervalo-520.webp" },
  { title: "Já não há canções de amor", artist: "Rui Veloso", track: "3uEARRieCasHCMUL9hddJB", cover: "record-cancoes-520.webp" },
  { title: "Vienna", artist: "Billy Joel", track: "7gREIuHognJFspylIDJ94p", cover: "record-vienna-520.webp" },
  { title: "BAILE INoLVIDABLE", artist: "Bad Bunny", track: "2lTm559tuIvatlT1u0JYG2", cover: "record-baile-520.webp" },
  { title: "Trapped", artist: "Kolter", track: "7LhaYxesZoZQ8b9WJGuLDx", cover: "record-trapped-520.webp" },
  { title: "Livin’ on a Prayer", artist: "Bon Jovi", track: "0ee1DiZF94NSqqpG0XHUzH", cover: "record-prayer-520.webp" },
];
