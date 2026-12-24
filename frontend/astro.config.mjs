import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://abdu.online",
  trailingSlash: "always",
  build: { format: "directory" },
  devToolbar: { enabled: false },
});
