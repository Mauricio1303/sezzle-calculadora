import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "jsdom",
    coverage: {
      include: ["src/**/*.ts", "src/**/*.tsx"],
      reporter: ["text", "html", "json-summary"],
    },
  },
  server: {
    port: 5174,
    proxy: {
      "/calcular": "http://127.0.0.1:8080",
    },
  },
});
