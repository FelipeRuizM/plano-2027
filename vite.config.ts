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
    // The zone the brief assumed for Kelowna: UTC−8 in winter, daylight saving from
    // 2027-03-14. America/Vancouver itself has stayed on UTC−7 since March 2026 (tzdata
    // 2026b), so it would no longer test daylight saving (D-29).
    env: { TZ: 'America/Los_Angeles' },
  },
})
