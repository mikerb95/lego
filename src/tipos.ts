/**
 * CONTRATO COMPARTIDO entre las sesiones. Solo lo cambia el orquestador (lego-45).
 * Si necesitas un cambio, pídelo por mensaje a lego-45 en vez de editarlo.
 *
 * Forma copiada de eko (src/lib/talleres/tipos.ts) y simplificada: sin backend,
 * sin celulares. Cada escena tiene `pasos`: cada clic revela el siguiente paso
 * dentro de la misma escena; sin pasos pendientes, pasa a la siguiente.
 */

export interface Bloque { id: string; titulo: string; minutos: number }

export interface PuntoTecnico { termino?: string; texto: string }

/** Datos propios de cada tipo de escena (unión discriminada por `tipo`). */
export type DatosEscena =
  | { tipo: 'portada'; subtitulo: string; firma?: string }
  | { tipo: 'agenda' } // lee los bloques del taller
  /** Idea central: frase grande y puntos que aparecen uno por paso. */
  | { tipo: 'idea'; frase?: string; puntos: { titulo: string; texto: string }[] }
  /** Dos columnas que se contrastan (antes / después, manual / robot). */
  | { tipo: 'comparacion'; izquierda: { titulo: string; items: string[] }; derecha: { titulo: string; items: string[] } }
  /** Cadena de nodos que se encienden por paso (persona → IA → herramienta → motor). */
  | { tipo: 'flujo'; nodos: { titulo: string; texto: string; icono?: string }[] }
  /** Anatomía del robot: puntos del dibujo que se señalan uno por paso. */
  | { tipo: 'robot'; partes: { id: 'hub' | 'pantalla' | 'motorA' | 'motorB' | 'motorC' | 'motorD' | 'sensor1' | 'sensor2' | 'sensor3' | 'sensor4' | 'parlante'; titulo: string; texto: string }[] }
  /** Terminal animada: cada paso escribe un comando y muestra su salida (simulada). */
  | { tipo: 'terminal'; lineas: { cmd: string; salida: string; nota?: string }[] }
  /** Robot en una cuadrícula vista desde arriba que ejecuta un programa de terminal. */
  | { tipo: 'simulador'; programa: string[]; cuadricula?: { columnas: number; filas: number }; inicio?: { x: number; y: number; rumbo: 0 | 90 | 180 | 270 }; meta?: { x: number; y: number }; obstaculos?: { x: number; y: number }[] }
  /** Pregunta a la sala (mano alzada). El último paso revela la correcta. */
  | { tipo: 'voto'; enunciado: string; opciones: { id: string; texto: string }[]; correcta?: string; explicacion?: string }
  /** Reto en equipos con cronómetro y criterios de éxito. */
  | { tipo: 'reto'; consigna: string; minutos: number; criterios: string[]; pista?: string }
  /** Reglas de seguridad tipo semáforo. */
  | { tipo: 'seguridad'; reglas: { nivel: 'verde' | 'ambar' | 'rojo'; titulo: string; texto: string }[] }
  /** Demo en vivo contra robot.classify.in.net, con QR y plan B si no responde. */
  | { tipo: 'demo'; modo: 'chat' | 'control' | 'terminal'; pedidos: string[]; planB: string }
  | { tipo: 'descanso'; minutos: number }
  | { tipo: 'cierre'; ideas: { titulo: string; texto: string }[]; siguiente?: string }

export type TipoEscena = DatosEscena['tipo']

export interface Escena {
  id: string
  bloque: string
  kicker: string
  titulo: string
  minutos: number
  /** Clics dentro de la escena (0 = ninguno). Debe cuadrar con los datos (ver docs/ORQUESTACION.md). */
  pasos: number
  /** Notas del presentador: una por paso más la de llegada (pasos + 1). Contenido de valor, no instrucciones de clic. */
  notas: string[]
  siPreguntan?: { p: string; r: string }[]
  tecnico?: PuntoTecnico[]
  datos: DatosEscena
}

export interface Taller {
  titulo: string
  subtitulo: string
  firma?: string
  minutosTotales: number
  bloques: Bloque[]
  escenas: Escena[]
}

/** Lo que devuelve el renderizador de un tipo de escena. */
export interface VistaEscena {
  /** Nodo raíz, se monta dentro de un lienzo de 1600x900. */
  el: HTMLElement
  /** Llamado con el paso actual (0 = llegada) al entrar y en cada clic, también hacia atrás. */
  paso?(n: number): void
  /** Limpieza al salir (timers, animaciones). */
  salir?(): void
}

export interface Contexto { taller: Taller; presentador: boolean }

export type Renderizador<T extends TipoEscena = TipoEscena> =
  (escena: Escena & { datos: Extract<DatosEscena, { tipo: T }> }, ctx: Contexto) => VistaEscena
