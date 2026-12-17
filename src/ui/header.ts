/**
 * Header behaviour:
 * - tone: light text while a dark section is under the header
 * - a background once the page has scrolled
 * - aria-current on the nav link of the section being read
 * - the menu is a popover on narrow screens and inline on wide ones
 */
export function initHeader(): void {
  const header = document.querySelector<HTMLElement>("[data-header]");
  const menu = document.getElementById("site-menu");
  if (!header || !menu) return;

  const darkSections = Array.from(
    document.querySelectorAll<HTMLElement>("[data-hero], .section--method, .section--contact, .site-footer"),
  );
  const links = Array.from(menu.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  const targets = links
    .map((a) => ({ a, el: document.querySelector<HTMLElement>(a.hash) }))
    .filter((t): t is { a: HTMLAnchorElement; el: HTMLElement } => !!t.el);

  let queued = false;
  let current: HTMLAnchorElement | null = null;

  const update = () => {
    queued = false;
    const probe = header.offsetHeight / 2;
    const dark = darkSections.some((s) => {
      const r = s.getBoundingClientRect();
      return r.top <= probe && r.bottom >= probe;
    });
    if (dark) header.dataset.tone = "dark";
    else delete header.dataset.tone;
    header.toggleAttribute("data-scrolled", window.scrollY > 8);

    const line = window.innerHeight * 0.35;
    let active: HTMLAnchorElement | null = null;
    for (const { a, el } of targets) {
      const r = el.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) active = a;
    }
    if (active !== current) {
      current?.removeAttribute("aria-current");
      active?.setAttribute("aria-current", "true");
      current = active;
    }
  };

  const onScroll = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();

  // Inline navigation on wide screens: take the list out of the popover there.
  const wide = matchMedia("(min-width: 60rem)");
  const syncLayout = () => {
    if (wide.matches) menu.removeAttribute("popover");
    else menu.setAttribute("popover", "auto");
  };
  wide.addEventListener("change", syncLayout);
  syncLayout();

  menu.addEventListener("click", (e) => {
    if ((e.target as Element).closest("a") && menu.matches(":popover-open")) menu.hidePopover();
  });
}
