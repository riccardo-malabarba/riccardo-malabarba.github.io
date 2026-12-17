import { readFileSync, existsSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { formspreeUrl } from "../src/ui/contact-form";

const html = readFileSync("index.html", "utf8");
let doc: Document;

beforeAll(() => {
  doc = new DOMParser().parseFromString(html, "text/html");
});

describe("index.html", () => {
  it("has one h1 and the core SEO tags", () => {
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    expect(doc.title).toMatch(/Riccardo Malabarba/);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute("content")?.length).toBeGreaterThan(80);
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe("https://riccardo-malabarba.github.io/");
    expect(doc.querySelector('meta[property="og:image"]')).not.toBeNull();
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
    for (const input of doc.querySelectorAll("form input, form textarea")) {
      expect(doc.querySelector(`label[for="${input.id}"]`), input.id).not.toBeNull();
    }
  });

  it("has a contact topic radio for every data-topic link", () => {
    for (const link of doc.querySelectorAll<HTMLElement>("[data-topic]")) {
      expect(doc.getElementById(`topic-${link.dataset.topic}`), link.dataset.topic).not.toBeNull();
    }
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
});
