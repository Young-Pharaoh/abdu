/**
 * Runs `setup` now and again whenever the router swaps in a page that contains `selector`.
 * The signal aborts when that page is left, so anything attached outside of it must use the signal.
 */
export function onPage(selector: string, setup: (signal: AbortSignal) => void) {
  let page: AbortController | undefined;
  const run = () => {
    page?.abort();
    if (!document.querySelector(selector)) return;
    page = new AbortController();
    setup(page.signal);
  };
  document.addEventListener("astro:after-swap", run);
  run();
}
