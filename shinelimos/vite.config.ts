import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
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
});
