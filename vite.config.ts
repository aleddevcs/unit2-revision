/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The site is served from https://<user>.github.io/unit2-revision/
export default defineConfig({
  base: "/unit2-revision/",
  plugins: [react()],
  worker: { format: "es" },
  build: { target: "es2022" },
  server: {
    // In dev we set the isolation headers directly. `vite preview` deliberately
    // doesn't, so it exercises the coi-serviceworker path just like GitHub Pages.
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
    },
  },
  // Explicitly no headers in preview (it would otherwise copy server.headers).
  preview: { headers: {} },
  test: {
    include: ["src/**/*.test.ts"],
  },
});
