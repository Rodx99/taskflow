import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
// `npm run build:demo` builds the static demo served at rodx99.github.io/taskflow/.
export default defineConfig(({ mode }) => ({
  base: mode === 'demo' ? '/taskflow/' : '/',
  plugins: [react()],
  // Bolivia's time zone (UTC−4), so date tests catch off-by-one-day bugs on any machine.
  test: { env: { TZ: 'America/La_Paz' } },
}))
