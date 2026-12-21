/**
 * EN/IT/ES switch. The inline script in each page's <head> sends first-time
 * visitors to the version matching their browser language; a click here
 * stores an explicit choice, which then wins over the browser setting.
 * The section anchor is kept, so switching mid-page stays on the same section.
 */
export function initLangSwitch(): void {
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-lang-switch]")) {
    link.addEventListener("click", () => {
      try {
        localStorage.setItem("lang", link.dataset.langSwitch ?? "en");
      } catch {
        // Storage blocked: the switch still navigates, it just isn't remembered.
      }
      const base = link.getAttribute("href")?.split("#")[0] ?? "/";
      link.href = base + location.hash;
    });
  }
}
