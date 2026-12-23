import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  // semua tes memakai satu database tes yang sama, jadi dijalankan berurutan
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://localhost:5173',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npm run start:test --prefix ../part4',
      port: 3003,
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -- --port 5173 --strictPort',
      url: 'http://localhost:5173',
      reuseExistingServer: false,
    },
  ],
})
