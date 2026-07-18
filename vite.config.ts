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
    // Code splitting for faster load times
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "recharts"],
        },
      },
    },
    chunkSizeWarningLimit: 600,
    // Source maps for debugging (disable in final prod)
    sourcemap: false,
    // Minify
    minify: "esbuild",
    // Target modern browsers
    target: "es2020",
  },
});
