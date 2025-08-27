
//unit tests config
import { defineConfig } from "vitest/config"
import path from "node:path"
import { fileURLToPath } from "node:url"

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
    },
  },
  test: {
    environment: "happy-dom",
    setupFiles: ["./test/setup.ts"],
    globals: true,
    include: ["test/**/*.spec.*"],
  },
})


