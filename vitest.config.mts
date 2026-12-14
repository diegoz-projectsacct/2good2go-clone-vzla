import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // every date rule must hold whatever the machine's zone is (Vercel runs in UTC)
    env: { TZ: "UTC" },
  },
});
