import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    include: ["src/**/*.test.ts"],
    pool: "forks",
    env: { AUTH_SECRET: process.env.AUTH_SECRET ?? "dev-secret-min-32-chars-please-change-in-prod-123456" },
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      reportsDirectory: "./coverage",
      // hanya include kode scoring/interpretation kritis; UI/chart/view-model helper di luar scope
      include: [
        "src/lib/assessment/pauli/engine.ts",
        "src/lib/assessment/pauli/scoring.ts",
        "src/lib/assessment/pauli/validation.ts",
        "src/lib/assessment/pauli/patterns.ts",
        "src/lib/assessment/pauli/config.ts",
        "src/lib/assessment/epps/engine.ts",
        "src/lib/assessment/epps/norm.ts",
        "src/lib/assessment/cfit/engine.ts",
        "src/lib/assessment/ist/engine.ts",
        "src/lib/assessment/c3/engine.ts",
        "src/lib/assessment/epp/engine.ts",
        "src/features/scoring/engine.ts",
      ],
      exclude: ["src/**/*.test.ts"],
      thresholds: {
        lines: 84.2,
        branches: 73.8,
        functions: 78.6,
        statements: 82.5,
      },
    },
  },
});
