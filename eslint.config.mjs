import { defineConfig, globalIgnores } from "eslint/config";
import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";

export default defineConfig([
  ...next,
  ...ts,
  globalIgnores(["test-results/**", "playwright-report/**", "demo/**", "film/**", "film-v2/**", "film-cdrom/**"]),
  // Native images keep temporary blobs and vendor URLs out of the optimizer.
  { rules: { "@next/next/no-img-element": "off" } },
]);
