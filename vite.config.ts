import { defineConfig } from 'vite'
export default defineConfig({
  build: { rollupOptions: { input: { proyector: 'index.html', presentador: 'presentador.html', galeria: 'galeria.html' } } },
})
