/**
 * Spotify's own player, loaded the first time somebody presses play. Until then the
 * page makes no request to Spotify. https://developer.spotify.com/documentation/embeds
 */
export type Player = {
  loadUri: (uri: string) => void;
  play: () => void;
  togglePlay: () => void;
  destroy: () => void;
  addListener: (event: "ready" | "playback_update", done: (e: { data: { isPaused: boolean; isBuffering: boolean } }) => void) => void;
};
type Api = { createController: (el: HTMLElement, options: { uri: string; width: string; height: number }, done: (player: Player) => void) => void };
declare global {
  interface Window { onSpotifyIframeApiReady?: (api: Api) => void; SpotifyIframeConfig?: unknown }
}

let api: Promise<Api> | undefined;
const load = () =>
  (api ??= new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    script.onerror = () => {
      script.remove();
      reject(new Error("Spotify did not load"));
    };
    document.head.append(script);
  }));

/** Puts a player inside the element. Gives up if Spotify is blocked or takes too long. */
export function createPlayer(box: HTMLElement, uri: string, onPlaying: (playing: boolean) => void) {
  // Spotify replaces the element it is given, so it gets one that React does not own.
  const frame = box.appendChild(document.createElement("div"));
  const player = new Promise<Player>((resolve, reject) => {
    setTimeout(() => reject(new Error("Spotify took too long")), 10_000);
    load().then(({ createController }) => {
      if (!frame.isConnected) return;
      createController(frame.appendChild(document.createElement("div")), { uri, width: "100%", height: 152 }, (made) => {
        made.addListener("ready", () => resolve(made));
        made.addListener("playback_update", (e) => onPlaying(!e.data.isPaused && !e.data.isBuffering));
      });
    }, reject);
  });
  player.catch(() => {
    frame.remove();
    // Spotify's script refuses to start twice, so a new try begins from nothing.
    api = undefined;
    delete window.SpotifyIframeConfig;
  });
  return player;
}

export const trackUri = (id: string) => `spotify:track:${id}`;
export const trackLink = (id: string) => `https://open.spotify.com/track/${id}`;
