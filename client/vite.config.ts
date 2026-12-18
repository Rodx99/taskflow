import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// `npm run build:demo` builds the static demo served at rodx99.github.io/taskflow/.
export default defineConfig(({ mode }) => ({
  base: mode === 'demo' ? '/taskflow/' : '/',
  plugins: [react()],
}))
