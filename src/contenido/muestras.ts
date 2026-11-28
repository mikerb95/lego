/**
 * Galería de muestras: una escena realista de cada tipo de DatosEscena.
 * La usa galeria.html para revisar cada renderizador por separado.
 * Dueño: lego-df. Reglas de pasos y notas en docs/ORQUESTACION.md.
 */
import type { Taller } from '../tipos'

const muestras: Taller = {
  titulo: 'Robotización con LEGO',
  subtitulo: 'Galería de escenas de prueba',
  firma: 'Equipo de desarrollo',
  minutosTotales: 77,
  bloques: [
    { id: 'abrir', titulo: 'Por qué robotizar', minutos: 15 },
    { id: 'robot', titulo: 'Conozca el robot', minutos: 25 },
    { id: 'practica', titulo: 'Manos a la obra', minutos: 33 },
    { id: 'cerrar', titulo: 'Cierre', minutos: 4 },
  ],
  escenas: [
    {
      id: 'portada',
      bloque: 'abrir',
      kicker: 'Capacitación interna',
      titulo: 'Un robot de LEGO entiende lo que usted le pide',
      minutos: 2,
      pasos: 0,
      notas: [
        'Bienvenida. En 90 minutos van a pasar de ver un robot de juguete a darle órdenes en lenguaje natural. El robot está aquí, en la mesa, y responde de verdad.',
      ],
      datos: {
        tipo: 'portada',
        subtitulo: 'Cómo una IA convierte una frase en movimiento',
        firma: 'Equipo de desarrollo',
      },
    },
    {
      id: 'agenda',
      bloque: 'abrir',
      kicker: 'Agenda',
      titulo: 'Cuatro bloques, una sola idea',
      minutos: 2,
      pasos: 0,
      notas: [
        'El orden importa: primero el porqué, luego las piezas, después la práctica en equipos. El descanso cae justo antes de la práctica para llegar con energía.',
      ],
      datos: { tipo: 'agenda' },
    },
    {
      id: 'idea',
      bloque: 'abrir',
      kicker: 'La idea',
      titulo: 'Robotizar es quitar pasos, no personas',
      minutos: 6,
      pasos: 3,
      notas: [
        'La mayoría de los procesos que robotizamos son repetitivos y predecibles. La pregunta no es qué puede hacer el robot, sino qué deja de hacer la persona.',
        'Repetición: si una tarea se hace igual cien veces, es candidata. El robot no se aburre ni se distrae en la vez 99.',
        'Precisión: un motor gira los grados que se le piden. Esa consistencia es lo que permite confiar en el resultado.',
        'Criterio: lo que no se repite, lo que requiere juicio, sigue siendo de la persona. El robot libera tiempo para eso.',
      ],
      siPreguntan: [
        { p: '¿Esto reemplaza empleos?', r: 'Reemplaza tareas. En los casos que veremos, la persona pasa de ejecutar a supervisar y decidir.' },
      ],
      datos: {
        tipo: 'idea',
        frase: 'Lo repetible se automatiza. Lo que requiere criterio se queda con usted.',
        puntos: [
          { titulo: 'Repetición', texto: 'La misma tarea, cien veces, sin variar.' },
          { titulo: 'Precisión', texto: 'Grados, segundos y distancias exactas.' },
          { titulo: 'Criterio', texto: 'Las decisiones siguen siendo humanas.' },
        ],
      },
    },
    {
      id: 'comparacion',
      bloque: 'abrir',
      kicker: 'Antes y después',
      titulo: 'Con IA, el robot se programa hablando',
      minutos: 5,
      pasos: 0,
      notas: [
        'A la izquierda, cómo se programaba un robot educativo hace pocos años: bloques, cables, compilar y probar. A la derecha, lo que hacemos hoy: una frase en español y la IA traduce a comandos. El robot es el mismo; cambia la puerta de entrada.',
      ],
      tecnico: [
        { termino: 'Tool calling', texto: 'La IA no mueve el motor: elige una herramienta y sus parámetros, y el servidor la ejecuta.' },
      ],
      datos: {
        tipo: 'comparacion',
        izquierda: {
          titulo: 'Programación clásica',
          items: ['Arrastrar bloques o escribir código', 'Conectar por cable o Bluetooth', 'Probar, fallar y volver a cargar', 'Solo quien sabe programar'],
        },
        derecha: {
          titulo: 'Con lenguaje natural',
          items: ['Escribir lo que se quiere en español', 'Todo por la web, desde cualquier equipo', 'Corregir con otra frase', 'Cualquiera del equipo'],
        },
      },
    },
    {
      id: 'flujo',
      bloque: 'robot',
      kicker: 'Cómo funciona',
      titulo: 'Una frase recorre cuatro piezas antes de mover un motor',
      minutos: 6,
      pasos: 4,
      notas: [
        'Este es el camino completo de una orden. Vale la pena entenderlo porque cada pieza puede fallar por separado y así se diagnostica.',
        'Usted escribe "avanza 20 centímetros y gira a la derecha". No hace falta sintaxis especial.',
        'La IA interpreta la intención y la parte en acciones concretas: avanzar, girar. Si algo es ambiguo, pregunta.',
        'Cada acción se convierte en una llamada a herramienta con números: motores A y D, 360 grados, velocidad 50.',
        'El hub recibe el comando y gira los motores. El sensor confirma y la respuesta vuelve por el mismo camino.',
      ],
      datos: {
        tipo: 'flujo',
        nodos: [
          { titulo: 'Persona', texto: 'Escribe una orden en español', icono: '💬' },
          { titulo: 'IA', texto: 'Entiende y planifica los pasos', icono: '🧠' },
          { titulo: 'Herramienta', texto: 'Traduce a comandos con números', icono: '🔧' },
          { titulo: 'Motor', texto: 'Gira los grados pedidos', icono: '⚙️' },
        ],
      },
    },
    {
      id: 'robot',
      bloque: 'robot',
      kicker: 'Anatomía',
      titulo: 'Cinco piezas hacen todo el trabajo',
      minutos: 6,
      pasos: 5,
      notas: [
        'El robot parece complejo, pero se reduce a un cerebro, dos ruedas y un par de sentidos. Vamos pieza por pieza.',
        'El hub es el cerebro: batería, procesador y seis puertos. Todo lo demás se conecta aquí.',
        'El motor A mueve la rueda izquierda. Si gira igual que la derecha, el robot avanza en línea recta.',
        'El motor D mueve la rueda derecha. Si gira distinto que la izquierda, el robot dobla.',
        'El sensor ultrasónico, en el puerto 4, mide hasta dos metros. Con él el robot se detiene antes de chocar.',
        'La pantalla de luces muestra caras o flechas. Es la forma más simple de que el robot "responda".',
      ],
      datos: {
        tipo: 'robot',
        partes: [
          { id: 'hub', titulo: 'Hub', texto: 'Cerebro, batería y seis puertos.' },
          { id: 'motorA', titulo: 'Motor A', texto: 'Rueda izquierda.' },
          { id: 'motorD', titulo: 'Motor D', texto: 'Rueda derecha.' },
          { id: 'sensor4', titulo: 'Sensor ultrasónico', texto: 'Mide obstáculos hasta 2 metros.' },
          { id: 'pantalla', titulo: 'Pantalla', texto: 'Matriz de luces de 5 por 5.' },
        ],
      },
    },
    {
      id: 'terminal',
      bloque: 'robot',
      kicker: 'La terminal',
      titulo: 'Tres comandos bastan para un recorrido',
      minutos: 5,
      pasos: 3,
      notas: [
        'Debajo de la IA hay una terminal con comandos simples. Conocerla sirve para entender qué hace la IA y para tener un plan B si el chat falla.',
        'estado devuelve batería, motores conectados y lectura de sensores. Es lo primero que se revisa siempre.',
        'avanzar recibe centímetros. El servidor calcula cuántos grados necesita cada rueda según su diámetro.',
        'girar recibe grados. Positivo es a la derecha, negativo a la izquierda.',
      ],
      tecnico: [
        { termino: 'Grados vs centímetros', texto: 'Una rueda de 5,6 cm de diámetro recorre unos 17,6 cm por vuelta completa.' },
      ],
      datos: {
        tipo: 'terminal',
        lineas: [
          { cmd: 'estado', salida: 'batería 87 %  ·  motores A D  ·  distancia 64 cm', nota: 'Siempre primero' },
          { cmd: 'avanzar 20', salida: 'ok  ·  A +409°  D +409°  ·  0,8 s' },
          { cmd: 'girar 90', salida: 'ok  ·  A +180°  D -180°  ·  0,6 s', nota: 'Positivo es derecha' },
        ],
      },
    },
    {
      id: 'simulador',
      bloque: 'practica',
      kicker: 'Simulador',
      titulo: 'Antes de mover el robot, se prueba en la cuadrícula',
      minutos: 5,
      pasos: 5,
      notas: [
        'El robot empieza abajo a la izquierda mirando hacia arriba. La meta está arriba a la derecha y hay un obstáculo en el camino. Pensemos el recorrido juntos.',
        'Avanza 40 cm, dos casillas de 20 cm. Todavía no hay obstáculo enfrente.',
        'Gira a la derecha. Ahora mira hacia la meta, pero el obstáculo está en esa fila más adelante.',
        'Avanza dos casillas y se detiene justo antes del obstáculo.',
        'Gira a la izquierda para esquivarlo por arriba.',
        'Avanza una casilla. Faltan tres comandos para llegar a la meta; ese es el reto que les toca completar.',
      ],
      datos: {
        tipo: 'simulador',
        programa: ['avanzar 40', 'girar 90', 'avanzar 40', 'girar -90', 'avanzar 20'],
        cuadricula: { columnas: 6, filas: 5 },
        inicio: { x: 0, y: 4, rumbo: 0 },
        meta: { x: 5, y: 0 },
        obstaculos: [{ x: 3, y: 2 }, { x: 1, y: 0 }],
      },
    },
    {
      id: 'voto',
      bloque: 'practica',
      kicker: 'Pregunta a la sala',
      titulo: '¿Qué hace el robot si le pide "avanza un poco"?',
      minutos: 3,
      pasos: 1,
      notas: [
        'Pida que levanten la mano por cada opción. Lo interesante es la discusión: "un poco" no es un número y el motor necesita números.',
        'La IA pregunta cuánto, o elige un valor prudente y lo dice. Nunca inventa en silencio, porque el prompt del sistema se lo prohíbe.',
      ],
      datos: {
        tipo: 'voto',
        enunciado: 'Le escribe al chat: "avanza un poco". ¿Qué pasa?',
        opciones: [
          { id: 'a', texto: 'No se mueve: la orden no es válida' },
          { id: 'b', texto: 'Avanza una distancia al azar' },
          { id: 'c', texto: 'La IA aclara o propone una distancia corta' },
          { id: 'd', texto: 'Avanza hasta chocar' },
        ],
        correcta: 'c',
        explicacion: 'La IA convierte lo vago en un número y lo dice antes de actuar, por ejemplo 10 cm.',
      },
    },
    {
      id: 'reto',
      bloque: 'practica',
      kicker: 'Reto en equipos',
      titulo: 'Lleve el robot a la meta con tres frases o menos',
      minutos: 12,
      pasos: 0,
      notas: [
        'Equipos de tres. Cada equipo usa el simulador y, si queda tiempo, una prueba real supervisada. Gana quien llega con menos frases, no el más rápido. Pase por las mesas: el error típico es olvidar hacia dónde mira el robot después de girar.',
      ],
      siPreguntan: [
        { p: '¿Podemos usar la terminal en vez del chat?', r: 'Sí, pero cuenta cada comando como una frase.' },
      ],
      datos: {
        tipo: 'reto',
        consigna: 'Desde la casilla de inicio hasta la meta, sin tocar obstáculos.',
        minutos: 12,
        criterios: ['Llega a la meta', 'No toca ningún obstáculo', 'Usa tres frases o menos', 'El equipo explica su plan antes de ejecutar'],
        pista: 'Anote hacia dónde mira el robot después de cada giro.',
      },
    },
    {
      id: 'seguridad',
      bloque: 'practica',
      kicker: 'Antes de tocar el robot',
      titulo: 'Tres reglas cuidan el robot y a las personas',
      minutos: 3,
      pasos: 3,
      notas: [
        'El robot es pequeño, pero un brazo motorizado puede pellizcar y una caída de la mesa lo rompe. Estas reglas aplican también a robots industriales, a otra escala.',
        'Verde: mirar el estado y leer sensores siempre está permitido. No mueve nada.',
        'Ámbar: mover en el simulador o con distancias cortas, con alguien mirando la mesa.',
        'Rojo: nunca mover el robot físico sin aviso. La persona a cargo da la orden de "libre".',
      ],
      datos: {
        tipo: 'seguridad',
        reglas: [
          { nivel: 'verde', titulo: 'Leer está bien', texto: 'Estado, batería y sensores, cuando quiera.' },
          { nivel: 'ambar', titulo: 'Mover con testigo', texto: 'Distancias cortas y alguien mirando la mesa.' },
          { nivel: 'rojo', titulo: 'Nunca sin aviso', texto: 'El robot físico se mueve solo con permiso.' },
        ],
      },
    },
    {
      id: 'demo',
      bloque: 'robot',
      kicker: 'Demo en vivo',
      titulo: 'El robot responde desde el navegador',
      minutos: 8,
      pasos: 0,
      notas: [
        'Abra robot.classify.in.net en el proyector. Escriba los pedidos en orden: el primero solo lee, los siguientes mueven. Si la página no responde en 10 segundos, pase al plan B sin disculparse: el video muestra exactamente lo mismo.',
      ],
      tecnico: [
        { termino: 'Presupuesto', texto: 'El chat usa Claude Opus 5.5 con un tope de USD 5 por sesión.' },
      ],
      datos: {
        tipo: 'demo',
        modo: 'chat',
        pedidos: ['¿Cuánta batería te queda?', 'Avanza 10 centímetros', 'Gira a la derecha y muestra una sonrisa'],
        planB: 'Video grabado de la misma demo en docs/robot.md',
      },
    },
    {
      id: 'descanso',
      bloque: 'practica',
      kicker: 'Pausa',
      titulo: 'Diez minutos para estirar las piernas',
      minutos: 10,
      pasos: 0,
      notas: [
        'Durante el descanso deje el simulador abierto: suele haber quien se queda probando. A la vuelta empieza el reto.',
      ],
      datos: { tipo: 'descanso', minutos: 10 },
    },
    {
      id: 'cierre',
      bloque: 'cerrar',
      kicker: 'Para llevarse',
      titulo: 'Lo que se repite se puede pedir con palabras',
      minutos: 4,
      pasos: 3,
      notas: [
        'Tres ideas para recordar mañana, cuando vuelvan a su trabajo diario.',
        'La IA es la intérprete, no la que actúa. Siempre hay una herramienta concreta detrás.',
        'Los números mandan. Lo vago se convierte en un valor explícito antes de mover nada.',
        'La seguridad va primero, en un robot de juguete y en una planta industrial.',
      ],
      datos: {
        tipo: 'cierre',
        ideas: [
          { titulo: 'La IA interpreta', texto: 'Una herramienta concreta hace el trabajo.' },
          { titulo: 'Los números mandan', texto: 'Nada se mueve con una orden vaga.' },
          { titulo: 'Seguridad primero', texto: 'Leer siempre; mover con permiso.' },
        ],
        siguiente: 'Próxima sesión: el robot que ordena piezas por color.',
      },
    },
  ],
}

export default muestras
