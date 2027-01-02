// The other game's site may load this page in the background before the player
// opens it (DailySwitch in
// @jeremyyap/shared). Until they do, it's only the
// loading screen: logging in doesn't work in the background, and the solve
// timer and the day's puzzle shouldn't start early.
declare global {
  interface Document {
    readonly prerendering?: boolean;
  }
}

export function whenOpened(start: () => void) {
  if (document.prerendering) {
    document.addEventListener("prerenderingchange", start, { once: true });
  } else {
    start();
  }
}
