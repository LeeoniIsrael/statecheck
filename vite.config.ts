import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [tanstackStart(), react()],
  test: {
    environment: 'node',
    include: ['tests/**/*.server.test.ts'],
    // Start registers server-function IDs while transforming modules on each run.
    fsModuleCache: false,
  },
})
