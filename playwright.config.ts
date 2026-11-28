import { defineConfig, devices } from '@playwright/test'

/**
 * QA de la presentación (dueño: lego-df).
 * - estatico: reglas de contenido y de estilo, sin navegador.
 * - navegador-1600 / navegador-1280: recorren index.html y galeria.html.
 * El servidor de desarrollo lo deja corriendo lego-0c en el puerto 5180; aquí solo se reutiliza.
 */
export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e/.resultados',
  fullyParallel: false,
  workers: 2,
  timeout: 240_000,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5180',
    trace: 'off',
    // Sin animaciones: las capturas y las medidas muestran el estado final de cada paso.
    reducedMotion: 'reduce',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5180',
    reuseExistingServer: true,
    timeout: 60_000,
  },
  projects: [
    { name: 'estatico', testMatch: /reglas\.spec\.ts/ },
    {
      name: 'navegador-1600',
      testMatch: /recorrido\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1600, height: 900 } },
    },
    {
      name: 'navegador-1280',
      testMatch: /recorrido\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 720 } },
    },
  ],
})
