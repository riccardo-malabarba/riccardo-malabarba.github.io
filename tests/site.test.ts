import { readFileSync, existsSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { formspreeUrl } from "../src/ui/contact-form";

const PAGES = [
  { file: "index.html", lang: "en", url: "https://riccardo-malabarba.github.io/" },
  { file: "it/index.html", lang: "it", url: "https://riccardo-malabarba.github.io/it/" },
  { file: "es/index.html", lang: "es", url: "https://riccardo-malabarba.github.io/es/" },
] as const;

const parse = (file: string) => new DOMParser().parseFromString(readFileSync(file, "utf8"), "text/html");

describe.each(PAGES)("$file", ({ file, lang, url }) => {
  const html = readFileSync(file, "utf8");
  let doc: Document;

  beforeAll(() => {
    doc = parse(file);
  });

  it("has one h1, its language and the core SEO tags", () => {
    expect(doc.documentElement.lang).toBe(lang);
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    expect(doc.title).toMatch(/Riccardo Malabarba/);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute("content")?.length).toBeGreaterThan(80);
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(url);
    const og = doc.querySelector('meta[property="og:image"]')?.getAttribute("content") ?? "";
    expect(existsSync(`public${new URL(og).pathname}`), og).toBe(true);
  });

  it("links every language version, itself included", () => {
    const alternates = [...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map((l) => l.getAttribute("href"));
    for (const p of PAGES) expect(alternates).toContain(p.url);
    expect(doc.querySelector(`[data-lang-switch="${lang}"]`)?.getAttribute("aria-current")).toBe("true");
  });

  it("has valid JSON-LD", () => {
    const ld = doc.querySelector('script[type="application/ld+json"]')?.textContent ?? "";
    expect(JSON.parse(ld)["@type"]).toBe("Person");
  });

  it("does not publish a personal email address", () => {
    expect(html).not.toMatch(/mailto:/i);
    expect(html).not.toMatch(/@gmail\./i);
  });

  it("opens external links safely", () => {
    for (const a of doc.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]')) {
      expect(a.getAttribute("rel"), a.href).toMatch(/noopener/);
      expect(a.getAttribute("href"), a.textContent ?? "").toMatch(/^https:\/\//);
    }
  });

  it("points every in-page link at an existing id", () => {
    for (const a of doc.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')) {
      const id = a.getAttribute("href")!.slice(1);
      expect(doc.getElementById(id), `#${id}`).not.toBeNull();
    }
  });

  it("lists talks newest first with machine-readable dates", () => {
    const dates = [...doc.querySelectorAll(".talk time")].map((t) => t.getAttribute("datetime") ?? "");
    expect(dates.length).toBeGreaterThan(3);
    expect([...dates].sort().reverse()).toEqual(dates);
  });

  it("gives every image alt text, dimensions and an existing file", () => {
    for (const img of doc.querySelectorAll("img")) {
      expect(img.hasAttribute("alt")).toBe(true);
      expect(img.getAttribute("width")).toBeTruthy();
      expect(img.getAttribute("height")).toBeTruthy();
    }
    const srcs = [...doc.querySelectorAll("img, source")].flatMap((el) =>
      (el.getAttribute("srcset") ?? el.getAttribute("src") ?? "").split(",").map((s) => s.trim().split(" ")[0]),
    );
    for (const src of srcs.filter(Boolean)) {
      expect(existsSync(`public${src}`), src).toBe(true);
    }
  });

  it("labels every form control", () => {
    for (const input of doc.querySelectorAll('form input:not([type="hidden"]), form textarea')) {
      expect(doc.querySelector(`label[for="${input.id}"]`), input.id).not.toBeNull();
    }
  });

  it("has a contact topic radio for every data-topic link", () => {
    for (const link of doc.querySelectorAll<HTMLElement>("[data-topic]")) {
      expect(doc.getElementById(`topic-${link.dataset.topic}`), link.dataset.topic).not.toBeNull();
    }
  });
});

describe.each(PAGES.slice(1))("$file matches the English page", ({ file }) => {
  const en = parse("index.html");
  const other = parse(file);
  const ids = (d: Document) => [...d.querySelectorAll("[id]")].map((e) => e.id);
  const attr = (d: Document, sel: string, name: string) => [...d.querySelectorAll(sel)].map((e) => e.getAttribute(name));

  it("has the same structure, so anchors and the switch land on the same section", () => {
    expect(ids(other)).toEqual(ids(en));
    expect(attr(other, "form [name]", "name")).toEqual(attr(en, "form [name]", "name"));
    expect(attr(other, "[data-topic]", "data-topic")).toEqual(attr(en, "[data-topic]", "data-topic"));
    expect(attr(other, "[data-lang-switch]", "href")).toEqual(attr(en, "[data-lang-switch]", "href"));
    expect(other.querySelectorAll(".practice__item")).toHaveLength(en.querySelectorAll(".practice__item").length);
  });

  it("lists the same talks and figures", () => {
    expect(attr(other, ".talk time", "datetime")).toEqual(attr(en, ".talk time", "datetime"));
    expect(attr(other, ".talk__row", "href")).toEqual(attr(en, ".talk__row", "href"));
    expect(attr(other, "[data-count]", "data-count")).toEqual(attr(en, "[data-count]", "data-count"));
    expect(attr(other, "img", "src")).toEqual(attr(en, "img", "src"));
  });

  it("runs the same language redirect, set to its own language", () => {
    const script = (d: Document) => d.querySelector("head script:not([type])")?.textContent ?? "";
    const lang = other.documentElement.lang;
    expect(script(other)).toEqual(script(en).replace('var here = "en"', `var here = "${lang}"`));
  });
});

describe("formspreeUrl", () => {
  it("accepts a form id or a full URL", () => {
    expect(formspreeUrl("xabcdefg")).toBe("https://formspree.io/f/xabcdefg");
    expect(formspreeUrl("https://formspree.io/f/xabcdefg")).toBe("https://formspree.io/f/xabcdefg");
  });

  it("rejects empty or placeholder values", () => {
    expect(formspreeUrl(undefined)).toBeNull();
    expect(formspreeUrl("")).toBeNull();
    expect(formspreeUrl("your_formspree_endpoint_here")).toBeNull();
    expect(formspreeUrl("not a url")).toBeNull();
  });
});

describe("hero graph", () => {
  it("connects teams only through systems", async () => {
    const { NODES, EDGES } = await import("../src/hero/graph-data");
    for (const [a, b] of EDGES) {
      expect(NODES[a].kind === "team" && NODES[b].kind === "team", `${NODES[a].name} ↔ ${NODES[b].name}`).toBe(false);
    }
    // Every node takes part in at least one link.
    NODES.forEach((_, i) => expect(EDGES.some(([a, b]) => a === i || b === i)).toBe(true));
  });

  it("finishes connecting before the hero ends", async () => {
    const { EDGE_COUNT, edgeOnAt, literacyAt } = await import("../src/hero/graph-data");
    expect(edgeOnAt(EDGE_COUNT - 1)).toBeLessThan(0.95);
    expect(literacyAt(0)).toBe(0);
    expect(literacyAt(1)).toBe(1);
  });

  it("lands each system before its first link starts", async () => {
    const { NODES, EDGES, EDGE_START, EDGE_STEP, arrivalAt } = await import("../src/hero/graph-data");
    NODES.forEach((n, i) => {
      if (!n.start) return;
      const first = EDGES.findIndex(([a, b]) => a === i || b === i);
      expect(arrivalAt(i, EDGE_START + first * EDGE_STEP), n.name).toBe(1);
    });
  });
});
