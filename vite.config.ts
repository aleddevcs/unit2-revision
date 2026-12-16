/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { buildBundle, contentDirs, loadContent } from "./scripts/content.mjs";

const CONTENT_ID = "virtual:content";
const RESOLVED_CONTENT_ID = "\0virtual:content";

/**
 * Makes `import content from "virtual:content"` give the site its questions and topics, read from /content.
 * - Mistakes in the content files stop the build, with plain-English messages.
 * - Embargoed questions are always left out of a build. On the teacher's PC, `npm run preview-embargoed` starts
 *   the dev server with them included for checking, under a warning banner. `npm run build` never includes them.
 * - Model and wrong solutions are never read here.
 */
function contentPlugin(): Plugin {
  let previewEmbargoed = false;
  let root = ".";
  return {
    name: "unit2-content",
    configResolved(config) {
      // Only the dev server, and only when started in this mode on purpose.
      previewEmbargoed = config.command === "serve" && !config.isProduction && config.mode === "preview-embargoed";
      root = config.root;
    },
    resolveId(id) {
      return id === CONTENT_ID ? RESOLVED_CONTENT_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_CONTENT_ID) return undefined;
      const content = loadContent(root);
      if (content.errors.length) {
        this.error(`There are mistakes in the content files:\n  ${content.errors.join("\n  ")}`);
      }
      return `export default ${JSON.stringify(buildBundle(content, { includeEmbargoed: previewEmbargoed }))};`;
    },
    configureServer(server) {
      // Reload the page when a content file changes.
      for (const { dir } of contentDirs(root)) server.watcher.add(dir);
      const reload = (file: string) => {
        if (!contentDirs(root).some(({ dir }) => file.startsWith(dir))) return;
        const module = server.moduleGraph.getModuleById(RESOLVED_CONTENT_ID);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("change", reload);
      server.watcher.on("add", reload);
      server.watcher.on("unlink", reload);
    },
  };
}

// The site is served from https://<user>.github.io/unit2-revision/
export default defineConfig({
  base: "/unit2-revision/",
  plugins: [react(), contentPlugin()],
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
    testTimeout: 30_000,
  },
});
