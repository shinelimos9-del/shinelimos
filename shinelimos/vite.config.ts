import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import postcss from "postcss";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Unwraps @layer blocks from the emitted CSS so older Safari (< 15.4),
// which drops unknown at-rules entirely, still applies the styles.
// Lightning CSS (see css below) already downlevels oklch / color-mix
// for old Safari, but it keeps the @layer wrappers, and every Tailwind
// rule sits inside one — so without this the whole stylesheet is ignored
// and the page renders as raw unstyled HTML.
function unwrapCssLayers() {
  return {
    name: "unwrap-css-layers",
    generateBundle(_options, bundle) {
      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (!fileName.endsWith(".css") || chunk.type !== "asset") continue;
        const root = postcss.parse(chunk.source.toString());
        const layers = [];
        root.walkAtRules("layer", (atRule) => layers.push(atRule));
        for (const atRule of layers) {
          if (atRule.nodes) {
            // Insert one node at a time, in reverse, right after the
            // @layer block: PostCSS drops all but the first node when
            // several are inserted in a single before()/after() call.
            for (const child of [...atRule.nodes].reverse()) {
              atRule.after(child);
            }
          }
          atRule.remove();
        }
        chunk.source = root.toString();
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), unwrapCssLayers()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    // es2019 (not esnext): esbuild downlevels modern syntax (?., ??, etc.)
    // so the bundle parses on older Safari. esnext shipped untranspiled
    // JS that left the homepage blank/black on older MacBook Safari.
    target: "es2019",
    minify: "esbuild",
    cssMinify: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          gsap: ["gsap", "@gsap/react"],
          lucide: ["lucide-react"],
        },
      },
    },
  },
  css: {
    // Run Tailwind's output through Lightning CSS targeting Safari 12,
    // so it downlevels oklch / color-mix for old Safari (oklch becomes
    // rgb, color-mix goes behind @supports with a static fallback).
    // The @layer unwrapping itself is done by the plugin above.
    transformer: "lightningcss",
    lightningcss: {
      targets: { safari: 12 << 16 },
    },
  },
});
