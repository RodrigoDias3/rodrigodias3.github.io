/**
 * Spotify's own player, loaded the first time somebody presses play. Until then the
 * page makes no request to Spotify. https://developer.spotify.com/documentation/embeds
 */
export type Player = {
  loadUri: (uri: string) => void;
  play: () => void;
  togglePlay: () => void;
  destroy: () => void;
  addListener: (event: "ready" | "playback_update", done: (e: { data: { isPaused: boolean } }) => void) => void;
};
type Api = { createController: (el: HTMLElement, options: { uri: string; width: string; height: number }, done: (player: Player) => void) => void };
declare global {
  interface Window { onSpotifyIframeApiReady?: (api: Api) => void }
}

let api: Promise<Api> | undefined;
const load = () =>
  (api ??= new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    script.onerror = () => {
      api = undefined;
      script.remove();
      reject(new Error("Spotify did not load"));
    };
    document.head.append(script);
  }));

/** Puts a player inside the element and starts the song. */
export async function createPlayer(box: HTMLElement, uri: string, onPlaying: (playing: boolean) => void) {
  const { createController } = await load();
  // Spotify replaces the element it is given, so it gets one that React does not own.
  const slot = box.appendChild(document.createElement("div"));
  return new Promise<Player>((resolve) =>
    createController(slot, { uri, width: "100%", height: 152 }, (player) => {
      player.addListener("ready", () => player.play());
      player.addListener("playback_update", (e) => onPlaying(!e.data.isPaused));
      resolve(player);
    }),
  );
}

/** "spotify:track:123" as an address people can open. */
export const spotifyLink = (uri: string) => `https://open.spotify.com/${uri.split(":").slice(1).join("/")}`;
