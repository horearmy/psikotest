import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    include: ["src/**/*.test.ts"],
    pool: "forks",
    env: { AUTH_SECRET: "dev-secret-min-32-chars-please-change-in-prod-123456" },
  },
});
