import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3187";
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 40000,
  use: { baseURL, viewport: { width: 1280, height: 920 }, reducedMotion: "reduce" },
  webServer: {
    command: "node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3187",
    url: baseURL,
    reuseExistingServer: false,
    env: {
      DEMO_ACCESS_CODE: "", SESSION_SECRET: "", AGENTROUTER_API_KEY: "",
      GROQ_API_KEY: "", CLOTHSY_API_KEY: "",
    },
  },
});
