/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import dts from 'vite-plugin-dts'
import { resolve } from 'node:path'
import { readFileSync, readdirSync } from 'node:fs'
import type { Plugin } from 'vite'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'

const root = import.meta.dirname

// Publishes the theme for apps that run their own Tailwind v4 build:
// dist/theme.css is src/theme.css with its token imports inlined, plus an
// @source so the app's Tailwind also generates every class the components
// use (Tailwind skips node_modules unless told). dist/tokens.json is every
// token resolved per mode, for charts, canvas and tooling. dist/docs/ is
// the agent docs plus USING.md, the guide for projects that use the system.
function publishTheme(): Plugin {
  const read = (p: string) => readFileSync(resolve(root, p), 'utf-8')
  return {
    name: 'anm-publish-theme',
    apply: 'build',
    generateBundle() {
      const theme = read('src/theme.css').replace(/@import '\.\/(tokens\/[\w.-]+\.css)';\n/g, (_, file) => read(`src/${file}`) + '\n')
      if (/^@import/m.test(theme)) throw new Error('src/theme.css: an @import was not inlined')
      this.emitFile({ type: 'asset', fileName: 'theme.css', source: `@source './index.js';\n\n${theme}` })
      this.emitFile({ type: 'asset', fileName: 'tokens.json', source: read('src/tokens/tokens.json') })
      // The agent docs (npm run docs:build) ship too, so a project reads the
      // docs for the version it has installed. Site links become relative.
      const site = 'https://aangnm.github.io/anm-design-system/'
      const local = (s: string) => s.replaceAll(`${site}components/`, './components/').replaceAll(`${site}llms-full.txt`, './llms-full.txt').replaceAll(`${site}USING.md`, './USING.md')
      for (const f of ['llms.txt', 'llms-full.txt', 'USING.md']) this.emitFile({ type: 'asset', fileName: `docs/${f}`, source: local(read(`public/${f}`)) })
      for (const f of readdirSync(resolve(root, 'public/components'))) this.emitFile({ type: 'asset', fileName: `docs/components/${f}`, source: read(`public/components/${f}`) })
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    publishTheme(),
    dts({
      include: ['src'],
      exclude: ['src/**/*.stories.tsx'],
      bundleTypes: false,
    }),
  ],
  resolve: {
    alias: {
      '@': resolve(root, 'src'),
    },
  },
  build: {
    lib: {
      entry: resolve(root, 'src/index.ts'),
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
    },
    sourcemap: true,
    cssCodeSplit: false,
  },
  // `npm test`: every Storybook story runs as a test in headless Chromium,
  // with an axe accessibility check (a11y.test = 'error' in .storybook/preview),
  // in each of the three themes.
  test: {
    // One project per theme, so every check (render, interactions, axe incl.
    // colour contrast) runs in dark, light and high contrast.
    projects: (['dark', 'light', 'high-contrast'] as const).map((theme) => ({
      extends: true,
      define: { 'import.meta.env.VITE_SB_THEME': JSON.stringify(theme) },
      plugins: [storybookTest({ configDir: resolve(root, '.storybook') })],
      test: {
        name: `storybook-${theme}`,
        // Three themes run in parallel; give a slow machine room.
        testTimeout: 30000,
        browser: {
          enabled: true,
          headless: true,
          // Reduced motion (Figma v1.9): enter animations and transitions run
          // in 1ms, so axe never measures an overlay mid-fade. It also keeps
          // the global reduced-motion rule in theme.css under test.
          provider: playwright({ contextOptions: { reducedMotion: 'reduce' } }),
          instances: [{ browser: 'chromium' as const }],
        },
      },
    })),
  },
})
