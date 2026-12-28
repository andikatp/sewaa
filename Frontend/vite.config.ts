import path from "node:path";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  devtools: {
    apply: "serve",
  },
  plugins: [
    react(),
    tailwindcss(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "@base-ui/react"],
  },
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "@base-ui/react",
      "@base-ui/react/button",
      "@base-ui/react/field",
      "@base-ui/react/dialog",
    ],
  },
});