const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Wraps each word of [data-words] elements in a span, for the scroll-driven reading highlight. */
export function splitWords(root: ParentNode = document): void {
  for (const el of root.querySelectorAll<HTMLElement>("[data-words]")) {
    const words = (el.textContent ?? "").trim().split(/\s+/);
    el.textContent = "";
    words.forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "w";
      span.textContent = word;
      el.append(span);
      if (i < words.length - 1) el.append(" ");
    });
  }
}

/** Counts [data-count] numbers up from zero the first time they scroll into view. */
export function initCounters(root: ParentNode = document): void {
  const els = Array.from(root.querySelectorAll<HTMLElement>("[data-count]"));
  if (!els.length || reduceMotion() || !("IntersectionObserver" in window)) return;

  // "always": Italian would otherwise print 2000 without a separator (CLDR minimum grouping).
  const format = new Intl.NumberFormat(document.documentElement.lang || "en", { useGrouping: "always" });
  const finals = new Map(els.map((el) => [el, el.textContent ?? ""]));

  const run = (el: HTMLElement) => {
    const to = Number(el.dataset.count);
    const duration = 1400;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 4);
      // End on the text written in the HTML, so the final figure is always the one the page states.
      el.textContent = t < 1 ? format.format(Math.round(to * eased)) : (finals.get(el) ?? String(to));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        io.unobserve(entry.target);
        run(entry.target as HTMLElement);
      }
    },
    { threshold: 0.6 },
  );

  for (const el of els) {
    // Only reset numbers that are still below the fold, so nothing visible flickers.
    if (el.getBoundingClientRect().top > window.innerHeight) {
      el.textContent = "0";
      io.observe(el);
    }
  }
}

/** Links with data-topic (e.g. "Invite me to speak") preselect the matching contact topic. */
export function initTopicLinks(): void {
  document.addEventListener("click", (e) => {
    const link = (e.target as Element).closest<HTMLElement>("[data-topic]");
    const radio = link && document.getElementById(`topic-${link.dataset.topic}`);
    if (radio instanceof HTMLInputElement) radio.checked = true;
  });
}
