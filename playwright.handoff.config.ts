import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './examples',
  testMatch: 'signup-recovery.spec.ts',
  workers: 1,
  use: {
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'node examples/serve-fixture.mjs',
    url: 'http://127.0.0.1:4175/signup.html',
  },
})
