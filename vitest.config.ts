import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Separate from vite.config.ts on purpose: the site build there pulls in Tailwind
// and the SEO prerender plugin, neither of which the component tests need.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    // Component styles live in Tailwind classes / material.css; tests only assert
    // behaviour and semantics, so CSS imports are not processed.
    css: false,
    restoreMocks: true,
  },
});
