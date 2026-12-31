import { defineConfig } from "astro/config";
import { CODE_THEMES } from "./src/code-themes.mjs";

// With another repository name, change "base". With a custom domain, change "site" and remove "base"
export default defineConfig({
  site: "https://sr-g.github.io",
  base: "/sleep-on-lan-website",
  trailingSlash: "always",
  compressHTML: true, // the default of Astro 7 removes the spaces between inline elements
  markdown: { shikiConfig: { themes: CODE_THEMES } },
});
