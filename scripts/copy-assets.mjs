// Copies static assets into dist/ after tsup finishes.
// Node-based on purpose so `prepare` works on every platform (cmd/pwsh/bash).
import { copyFileSync, mkdirSync } from 'node:fs'

const distDir = new URL('../dist/', import.meta.url)
mkdirSync(distDir, { recursive: true })
copyFileSync(new URL('../src/style.css', import.meta.url), new URL('style.css', distDir))
console.log('copy-assets: src/style.css -> dist/style.css')
