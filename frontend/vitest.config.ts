import { defineConfig } from 'vitest/config'
import preact from '@preact/preset-vite'

export default defineConfig({
  plugins: [preact()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    // jotai imports 'react': inline it so the preset's react → preact/compat
    // alias applies (otherwise MenuShared.test crashes on React's null dispatcher).
    server: { deps: { inline: ['jotai'] } },
  },
})
