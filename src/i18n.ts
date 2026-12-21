/** The page language (from <html lang>): English at /, Italian at /it/, Spanish at /es/. */
export type Lang = "en" | "it" | "es";

export const pageLang = (): Lang => {
  const lang = document.documentElement.lang.toLowerCase().slice(0, 2);
  return lang === "it" || lang === "es" ? lang : "en";
};

/** Picks the string table for the page language. */
export const pick = <T>(table: Record<Lang, T>): T => table[pageLang()];
