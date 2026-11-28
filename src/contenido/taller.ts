/**
 * Presentación "Robotización con LEGO": muestra del trabajo hecho, 10 minutos.
 * Dueño: lego-c9. Guion en docs/guion.md; reglas de pasos y notas en docs/ORQUESTACION.md.
 *
 * Configuración real del robot (leída con `estado`): ruedas con motores grandes en A y D,
 * ultrasónico en el puerto 4, puertos 1 a 3 vacíos, B y C en error. NO tiene sensor de color.
 */
import type { Taller } from '../tipos'

// Salida real de `estado`, partida en tres líneas para que ninguna se corte en la terminal (unos 60 caracteres por línea).
const ESTADO = 'estado → batería 7.92 V\n1:vacío  2:vacío  3:vacío  4:ultrasónico\nA:motor grande  B:error  C:error  D:motor grande'

const taller: Taller = {
  titulo: 'Robotización con LEGO',
  subtitulo: 'Un robot real que se maneja desde el navegador: con IA, con control remoto o con comandos',
  minutosTotales: 10,
  bloques: [
    { id: 'que', titulo: 'Qué construimos', minutos: 1.5 },
    { id: 'como', titulo: 'Cómo funciona', minutos: 4.5 },
    { id: 'seguridad', titulo: 'Seguridad', minutos: 1 },
    { id: 'demo', titulo: 'Demo en vivo', minutos: 2 },
    { id: 'cierre', titulo: 'Cierre', minutos: 1 },
  ],
  escenas: [
    // ── Qué construimos (1.5) ──
    {
      id: 'portada',
      bloque: 'que',
      kicker: 'Proyecto del equipo',
      titulo: 'Robotización con LEGO',
      minutos: 0.5,
      pasos: 0,
      notas: [
        'Con el robot encendido sobre la mesa: "En diez minutos les mostramos lo que construimos: un robot LEGO que cualquiera del equipo maneja desde el navegador, incluso hablándole en español." Antes de empezar, confirme en la terminal que `estado` responde.',
      ],
      datos: { tipo: 'portada', subtitulo: 'Un robot real que se maneja desde el navegador: con IA, con control remoto o con comandos' },
    },
    {
      id: 'que-construimos',
      bloque: 'que',
      kicker: 'En una frase',
      titulo: 'Construimos un robot que se maneja desde el navegador',
      minutos: 1,
      pasos: 3,
      notas: [
        'El proyecto en una frase: un robot físico, una página web y una IA que lo opera con herramientas. Todo funciona hoy y se puede ver en vivo al final.',
        'Es un robot LEGO real, no una simulación: dos motores, un sensor de distancia, pantalla y parlante.',
        'Se maneja desde cualquier navegador, por tres vías: chat, control remoto o terminal. Varias personas pueden estar conectadas a la vez y todas ven lo mismo.',
        'En el chat responde Claude Opus 5.5, que decide qué herramientas usar. Cada acción queda a la vista con un visto o una equis.',
      ],
      datos: {
        tipo: 'idea',
        frase: 'Un robot real, una página web y una IA que lo opera.',
        puntos: [
          { titulo: 'Un robot real', texto: 'LEGO con dos ruedas, sensor de distancia, pantalla y parlante.' },
          { titulo: 'Desde el navegador', texto: 'Chat, control remoto o terminal, para varias personas a la vez.' },
          { titulo: 'IA con herramientas', texto: 'Claude Opus 5.5 decide qué hacer y cada acción se ve en vivo.' },
        ],
      },
    },

    // ── Cómo funciona (4.5) ──
    {
      id: 'robot',
      bloque: 'como',
      kicker: 'El robot',
      titulo: 'Dos ruedas, un sentido y un cerebro conectado',
      minutos: 1,
      pasos: 4,
      notas: [
        'Señale cada pieza en el robot real mientras aparece en pantalla. Las siluetas punteadas son puertos libres: el diseño deja espacio para crecer.',
        'El hub corre el programa, tiene la batería y recibe las órdenes por la red. Hoy marca 7,92 V.',
        'Motor A: un motor grande que mueve una rueda y cuenta cuántos grados giró. De esa cuenta salen los centímetros.',
        'Motor D: la otra rueda. Con una hacia adelante y otra hacia atrás, el robot gira en el sitio.',
        'Sensor 4, ultrasónico: mide la distancia con un eco. Es lo que le permite a la IA saber a cuánto está la pared antes de moverse.',
      ],
      datos: {
        tipo: 'robot',
        partes: [
          { id: 'hub', titulo: 'Hub', texto: 'Corre el programa, guarda la batería y recibe las órdenes por la red.' },
          { id: 'motorA', titulo: 'Motor A', texto: 'Mueve una rueda y cuenta grados: de ahí salen los centímetros.' },
          { id: 'motorD', titulo: 'Motor D', texto: 'La otra rueda. Con las dos, avanza, retrocede y gira en el sitio.' },
          { id: 'sensor4', titulo: 'Sensor 4: ultrasónico', texto: 'Mide la distancia con un eco antes de moverse.' },
        ],
      },
    },
    {
      id: 'flujo',
      bloque: 'como',
      kicker: 'Por dentro',
      titulo: 'Un pedido en español termina en un motor que gira',
      minutos: 1.5,
      pasos: 6,
      notas: [
        'Este es el recorrido de un pedido, de punta a punta. Lo clave: la IA no toca el robot, pide herramientas, y el servidor revisa cada una antes de ejecutarla.',
        'Una persona escribe lo que quiere, con su nombre. Si hay varios pedidos, entran en una cola y se atienden de a uno.',
        'El panel web es el mismo para todos: muestra el chat, el gasto y el estado en vivo, sin recargar la página.',
        'El servidor guarda la clave del equipo, aplica los topes (100 cm y 360° por orden, velocidad de 5 a 60 %) y lleva la cuenta del presupuesto.',
        'Claude Opus 5.5 arma un plan y pide herramientas: leer el sensor, avanzar, girar, pitar, escribir en la pantalla.',
        'El robot ejecuta con los motores A y D o lee el ultrasónico del puerto 4.',
        'El resultado vuelve a la IA, que sigue o responde. En el panel cada paso queda marcado con un visto si salió bien o una equis si falló.',
      ],
      datos: {
        tipo: 'flujo',
        nodos: [
          { titulo: 'Persona', texto: 'Escribe en español, con su nombre.', icono: '💬' },
          { titulo: 'Panel web', texto: 'El mismo para todos, en vivo.', icono: '🖥️' },
          { titulo: 'Servidor', texto: 'Clave, topes, cola y presupuesto.', icono: '🛡️' },
          { titulo: 'Claude Opus 5.5', texto: 'Planea y pide herramientas.', icono: '🧠' },
          { titulo: 'Robot', texto: 'Motores A y D, ultrasónico en 4.', icono: '🤖' },
          { titulo: 'Respuesta', texto: 'Cada paso con ✓ o ✗.', icono: '✓' },
        ],
      },
    },
    {
      id: 'modos',
      bloque: 'como',
      kicker: 'Tres modos',
      titulo: 'Tres formas de manejarlo, con los mismos límites',
      minutos: 1,
      pasos: 3,
      notas: [
        'Construimos tres formas de manejar el mismo robot, de la más natural a la más precisa. Las tres pasan por el mismo servidor, así que comparten topes y botón PARAR.',
        'Chat: se dice lo que se quiere en español y la IA elige las órdenes. Lleva un contador de gasto con tope de USD 5.',
        'Control remoto: flechas y velocidad, como un carro a control. Se mueve mientras se mantiene apretado y frena al soltar. No usa IA.',
        'Terminal: 14 comandos exactos, desde avanzar y girar hasta repetir. Lo que se escribe es lo que hace, sin interpretación.',
      ],
      datos: {
        tipo: 'idea',
        frase: 'Mismo robot, mismos topes, mismo botón PARAR.',
        puntos: [
          { titulo: 'Chat con IA', texto: 'Se pide en español y Claude elige las órdenes. Tope de USD 5.' },
          { titulo: 'Control remoto', texto: 'Flechas y velocidad. Soltar es frenar.' },
          { titulo: 'Terminal', texto: '14 comandos exactos, incluido repetir.' },
        ],
      },
    },
    {
      id: 'terminal',
      bloque: 'como',
      kicker: 'Modo terminal',
      titulo: 'La terminal hace exactamente lo que se escribe',
      minutos: 1,
      pasos: 3,
      notas: [
        'Tres órdenes reales del robot. Las dos primeras son salidas leídas hoy; la tercera muestra cómo una sola línea se convierte en un programa.',
        '`estado` muestra la batería y qué hay en cada puerto. B y C en error son puertos sin nada conectado: así se ve de un vistazo.',
        '`sensor 4` lee el ultrasónico: 32,1 cm hasta lo que tiene enfrente en este momento.',
        '`repetir 4: avanzar 20; derecha 90` dibuja un cuadrado: ocho órdenes en una línea. Esta salida imita el formato real; no se ejecutó para no mover el robot fuera de la demo.',
      ],
      datos: {
        tipo: 'terminal',
        lineas: [
          { cmd: 'estado', salida: `${ESTADO}\nlisto (1 orden)`, nota: 'Batería y puertos de un vistazo' },
          { cmd: 'sensor 4', salida: 'sensor 4 → sensor 4 (ultrasónico, modo 0) = 32.1\nlisto (1 orden)', nota: 'Distancia en centímetros' },
          { cmd: 'repetir 4: avanzar 20; derecha 90', salida: 'avanzar 20 → avanzó 20 cm\nderecha 90 → giró 90°\n(cuatro veces)\nlisto (8 órdenes)', nota: 'Una línea, un cuadrado' },
        ],
      },
    },

    // ── Seguridad (1) ──
    {
      id: 'seguridad',
      bloque: 'seguridad',
      kicker: 'Seguridad',
      titulo: 'Cualquiera puede frenarlo, en cualquier momento',
      minutos: 1,
      pasos: 4,
      notas: [
        'Un robot que maneja una IA necesita frenos que no dependan de la IA. Estos son los que construimos.',
        'PARAR es global: el botón rojo o la tecla Esc frenan todo, lo use quien lo use, y el panel muestra quién lo pulsó.',
        'En el control remoto, si se pierde la señal o se cierra la pestaña, el robot frena solo.',
        'Topes en el servidor: 100 cm y 360° por orden, velocidad entre 5 y 60 %. Valen igual para el chat, el control y la terminal.',
        'La IA tiene un presupuesto de USD 5 con contador visible, y los pedidos entran en cola, de a uno, a la vista de todos.',
      ],
      datos: {
        tipo: 'seguridad',
        reglas: [
          { nivel: 'verde', titulo: 'PARAR global, también con Esc', texto: 'Cualquiera frena todo y queda registrado quién fue.' },
          { nivel: 'verde', titulo: 'Freno por pérdida de señal', texto: 'Si el control remoto se desconecta, el robot se detiene solo.' },
          { nivel: 'ambar', titulo: 'Topes por orden', texto: '100 cm, 360° y velocidad de 5 a 60 %, en los tres modos.' },
          { nivel: 'ambar', titulo: 'Presupuesto y cola', texto: 'USD 5 con contador para la IA, un pedido a la vez.' },
        ],
      },
    },

    // ── Demo en vivo (2) ──
    {
      id: 'demo',
      bloque: 'demo',
      kicker: 'Demo en vivo',
      titulo: 'El robot responde en vivo',
      minutos: 2,
      pasos: 0,
      notas: [
        'Proyecte el chat y diga cada pedido antes de escribirlo. Mientras responde, señale las líneas de herramientas: cada flecha es un pedido de la IA y cada visto es algo que el robot hizo de verdad. Antes del último pedido, despeje el frente del robot y tenga el dedo cerca de Esc. Plan B: si el robot no responde, vuelva a la escena de la terminal, que tiene las salidas reales de estado y del sensor, y explique qué herramientas habría pedido la IA.',
      ],
      datos: {
        tipo: 'demo',
        modo: 'chat',
        pedidos: [
          '¿Qué tienes conectado?',
          'Escribe HOLA en tu pantalla y pita',
          'Acércate a la pared y detente a 20 cm',
        ],
        planB: 'Si el robot no responde, se muestra la terminal con las salidas reales de estado y sensor 4, y se explica qué herramientas habría pedido la IA.',
      },
    },

    // ── Cierre (1) ──
    {
      id: 'cierre',
      bloque: 'cierre',
      kicker: 'Cierre',
      titulo: 'Lo que ya funciona',
      minutos: 1,
      pasos: 3,
      notas: [
        'Tres logros para cerrar. Todo lo que vieron está funcionando hoy, no es un prototipo en papel.',
        'Un robot real manejado desde el navegador por varias personas a la vez, con tres modos.',
        'Una IA que actúa con herramientas, y cada acción se ve con su visto o su equis.',
        'Frenos y límites que no dependen de la IA: PARAR global, freno por señal, topes y presupuesto. La línea de qué sigue es genérica: ajustar con el equipo antes de presentar.',
      ],
      datos: {
        tipo: 'cierre',
        ideas: [
          { titulo: 'Un robot real, desde el navegador', texto: 'Tres modos y varias personas a la vez, cada una con su nombre.' },
          { titulo: 'IA que actúa a la vista', texto: 'Claude Opus 5.5 con herramientas, cada paso con ✓ o ✗.' },
          { titulo: 'Frenos que no dependen de la IA', texto: 'PARAR global, freno por señal, topes y presupuesto de USD 5.' },
        ],
        siguiente: 'Seguir probándolo en equipo y sumar nuevas capacidades.',
      },
    },
  ],
}

export default taller
