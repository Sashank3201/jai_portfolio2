// defineConfig comes from vitest/config (a superset of Vite's) so the `test`
// block is typed. Vitest 4 dropped the /// <reference types="vitest" /> form.
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Port 3000 is a hard requirement — screenshot.mjs targets it. strictPort
  // makes a silent fallback to 3001 fail loudly instead.
  server: { port: 3000, strictPort: true },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
  },
});
