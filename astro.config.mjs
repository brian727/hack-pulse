import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://brian727.github.io",
  base: "/hack-pulse",
  vite: {
    plugins: [tailwindcss()],
  },
});