/** The page language (from <html lang>): English at /, Italian at /it/. */
export type Lang = "en" | "it";

export const pageLang = (): Lang => (document.documentElement.lang.toLowerCase().startsWith("it") ? "it" : "en");

/** Picks the string table for the page language. */
export const pick = <T>(table: Record<Lang, T>): T => table[pageLang()];
