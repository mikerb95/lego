/** Utilidades compartidas por las pruebas: carga de talleres y reglas de pasos. */
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import type { DatosEscena, Taller } from '../src/tipos'

export const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..')

export const FUENTES = {
  taller: 'src/contenido/taller.ts',
  muestras: 'src/contenido/muestras.ts',
} as const

export type NombreTaller = keyof typeof FUENTES

/** Devuelve el taller o null si el archivo todavía no existe. */
export async function cargarTaller(nombre: NombreTaller): Promise<Taller | null> {
  const ruta = resolve(RAIZ, FUENTES[nombre])
  if (!existsSync(ruta)) return null
  const mod = await import(ruta)
  return mod.default as Taller
}

/** Pasos esperados según docs/ORQUESTACION.md. */
export function pasosEsperados(d: DatosEscena): number {
  switch (d.tipo) {
    case 'idea': return d.puntos.length
    case 'flujo': return d.nodos.length
    case 'robot': return d.partes.length
    case 'terminal': return d.lineas.length
    case 'simulador': return d.programa.length
    case 'voto': return 1
    case 'seguridad': return d.reglas.length
    case 'cierre': return d.ideas.length
    default: return 0
  }
}

export const TIPOS: DatosEscena['tipo'][] = [
  'portada', 'agenda', 'idea', 'comparacion', 'flujo', 'robot', 'terminal',
  'simulador', 'voto', 'reto', 'seguridad', 'demo', 'descanso', 'cierre',
]
