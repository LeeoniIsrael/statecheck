import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

function pagesFiles(): Plugin {
  return {
    name: 'pages-distribution-files',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: '.nojekyll', source: '' })
      const packages = [
        'react', 'react-dom', 'scheduler',
        '@fontsource-variable/bricolage-grotesque', '@fontsource/ibm-plex-mono',
      ]
      const notices = packages.map(name =>
        name + '\n\n' + readFileSync(resolve(import.meta.dirname, 'node_modules', name, 'LICENSE'), 'utf8'),
      )
      this.emitFile({ type: 'asset', fileName: 'THIRD-PARTY-NOTICES.txt', source: notices.join('\n\n') })
    },
  }
}

export default defineConfig({
  root: resolve(import.meta.dirname, 'pages'),
  base: '/statecheck/',
  publicDir: resolve(import.meta.dirname, 'public'),
  plugins: [react(), pagesFiles()],
  build: { outDir: resolve(import.meta.dirname, 'dist-pages'), emptyOutDir: true },
})
