import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

// Puts the player's styles in its page and preloads its fonts, so that the
// page has its colours and its loading screen from the first paint, without
// waiting for another file.
const inlineStyles: Plugin = {
  name: "inline-styles",
  transformIndexHtml: {
    order: "post",
    handler(html, { bundle, path }) {
      if (!bundle || path !== "/index.html") {
        return html;
      }
      const fonts = Object.keys(bundle)
        .filter((file) => /-latin-(wght|400)-normal-.*\.woff2$/.test(file))
        .map(
          (file) =>
            `<link rel="preload" as="font" type="font/woff2" crossorigin href="/${file}">`,
        );
      return html.replace(
        /<link rel="stylesheet"[^>]* href="\/([^"]+)">/g,
        (_, file: string) => {
          const css = bundle[file];
          if (css?.type !== "asset") {
            throw new Error(`${file} isn't in the build`);
          }
          return [...fonts.splice(0), `<style>${css.source}</style>`].join(
            "\n    ",
          );
        },
      );
    },
  },
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), inlineStyles],
  build: {
    rollupOptions: {
      // The player, and the builder at /builder/ (its own entry, so
      // its code never loads for players).
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        builder: resolve(import.meta.dirname, "builder/index.html"),
      },
    },
  },
  server: {
    // The saves API is same-origin in production (CloudFront /api/*), so
    // send it to the live site during development.
    proxy: {
      "/api": { target: "https://xword.jeremyy.dev", changeOrigin: true },
    },
  },
});
