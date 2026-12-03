import { defineConfig } from 'vite'

// GitHub Pages serves this repo at /think-in-spanish/, not the domain root —
// `base` only needs to change for that production build; `npm run dev` and
// `npm run preview` stay at the root path.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/think-in-spanish/' : '/',
}))
