import { defineConfig } from "vitest/config";

export default defineConfig({
  server: { host: "::", port: 8080 },
  preview: { port: 8080 },
  build: {
    target: "es2022",
    rollupOptions: {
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
