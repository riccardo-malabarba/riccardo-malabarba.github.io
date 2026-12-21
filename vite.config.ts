import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  server: { host: "::", port: 8080 },
  preview: { port: 8080 },
  build: {
    target: "es2022",
    rollupOptions: {
      // One page per language; both share the same scripts, styles and images.
      input: { en: page("index.html"), it: page("it/index.html"), es: page("es/index.html") },
      output: {
        // three.js is lazy-loaded by the hero: keep it in its own cacheable chunk.
        manualChunks: { three: ["three"] },
      },
    },
  },
  test: {
    environment: "jsdom",
  },
});
