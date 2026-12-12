import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './browser',
  workers: 1,
  snapshotPathTemplate: (process.env.VISUAL_BASELINE_DIR || '{testDir}/../../out/visual') +
    '/{projectName}/{testName}-{arg}{ext}',
  outputDir: '../out/browser-results',
  use: {
    baseURL: process.env.PREVIEW_URL || 'http://127.0.0.1:8838',
    reducedMotion: 'reduce',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  projects: [
    { name: 'phone', use: { viewport: { width: 375, height: 812 } } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
  ],
});
