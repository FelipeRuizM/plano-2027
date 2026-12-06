/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages serves this repo from /plano-2027/. A wrong base gives a blank page
// with a 404 on every asset (CLAUDE.md §2).
export default defineConfig({
  base: '/plano-2027/',
  plugins: [react(), tailwindcss()],
  test: {
    // Only pure logic is tested, so no DOM environment (CLAUDE.md §2).
    environment: 'node',
  },
})
