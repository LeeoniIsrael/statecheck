import { defineConfig } from '@playwright/test'

const desktop = { viewport: { width: 1440, height: 960 } }
const mobile = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' } as const
const http = 'http://127.0.0.1:4173/'
const pages = 'http://127.0.0.1:4174/statecheck/'

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: {
    browserName: 'chromium',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [
    { name: 'desktop', use: { ...desktop, baseURL: http } },
    { name: 'mobile', use: { ...mobile, baseURL: http } },
    { name: 'pages-desktop', use: { ...desktop, baseURL: pages } },
    { name: 'pages-mobile', use: { ...mobile, baseURL: pages } },
  ],
  webServer: [
    { command: 'npm run preview -- --port 4173 --strictPort', url: http },
    { command: 'npm run preview:pages -- --port 4174 --strictPort', url: pages },
  ],
})
