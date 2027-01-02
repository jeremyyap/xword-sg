// Gets Cryptic SG ready once this puzzle is solved, as that's when the
// links between the games appear. Both sites have a copy of this file, and
// answer with headers that allow it (terraform/main.tf).

const OTHER_GAME = "https://cryptic.jeremyy.dev/";

export async function preloadOtherGame() {
  if (document.querySelector('script[type="speculationrules"]')) {
    return;
  }

  // Chrome and Edge load the page in the background and show it at once. There
  // is no "prefetch" rule, because Safari 27.3 can get stuck on a blank page
  // after one.
  const rules = document.createElement("script");
  rules.type = "speculationrules";
  rules.textContent = JSON.stringify({
    prerender: [{ source: "list", urls: [OTHER_GAME] }],
  });
  document.head.append(rules);

  // Other browsers get the page's scripts and fonts into their cache, which the
  // two sites share.
  try {
    const page = await (await fetch(OTHER_GAME)).text();
    for (const [, file] of page.matchAll(/(?:src|href)="\/(assets\/[^"]+)"/g)) {
      void fetch(OTHER_GAME + file, { mode: "no-cors" }).catch(() => {});
    }
  } catch {
    // It's only a head start: the link works without it.
  }
}
