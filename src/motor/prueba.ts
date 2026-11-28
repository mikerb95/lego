/**
 * Taller mínimo de prueba del motor. Solo se usa mientras
 * src/contenido/taller.ts no existe (o viene vacío).
 */
import type { Taller } from '../tipos'

export const prueba: Taller = {
  titulo: 'Robotización con LEGO',
  subtitulo: 'Taller de prueba del motor',
  minutosTotales: 12,
  bloques: [
    { id: 'abrir', titulo: 'Apertura', minutos: 5 },
    { id: 'robot', titulo: 'El robot', minutos: 7 },
  ],
  escenas: [
    {
      id: 'portada', bloque: 'abrir', kicker: 'Taller interno', titulo: 'Robotización con LEGO', minutos: 2, pasos: 0,
      notas: ['Taller de prueba: aparece mientras no exista src/contenido/taller.ts.'],
      datos: { tipo: 'portada', subtitulo: 'Cómo una IA mueve un robot de verdad' },
    },
    {
      id: 'idea', bloque: 'abrir', kicker: 'La idea', titulo: 'Un robot obedece órdenes simples', minutos: 3, pasos: 2,
      notas: ['Llegada a la idea.', 'Primer punto.', 'Segundo punto.'],
      siPreguntan: [{ p: '¿Hace falta programar?', r: 'No para empezar: la IA traduce lo que usted pide.' }],
      tecnico: [{ termino: 'Hub', texto: 'El ladrillo que tiene el procesador y la batería.' }],
      datos: { tipo: 'idea', frase: 'Pedir, traducir, mover', puntos: [{ titulo: 'Pedir', texto: 'Usted dice qué quiere.' }, { titulo: 'Mover', texto: 'El robot lo hace.' }] },
    },
    {
      id: 'terminal', bloque: 'robot', kicker: 'Por dentro', titulo: 'Cada orden es una línea de texto', minutos: 4, pasos: 2,
      notas: ['Llegada a la terminal.', 'Primer comando.', 'Segundo comando.'],
      datos: { tipo: 'terminal', lineas: [{ cmd: 'avanzar 10', salida: 'ok' }, { cmd: 'girar 90', salida: 'ok' }] },
    },
    {
      id: 'cierre', bloque: 'robot', kicker: 'Cierre', titulo: 'Lo que se lleva hoy', minutos: 3, pasos: 1,
      notas: ['Llegada al cierre.', 'La idea que queda.'],
      datos: { tipo: 'cierre', ideas: [{ titulo: 'La IA traduce', texto: 'Usted pide en palabras.' }] },
    },
  ],
}
