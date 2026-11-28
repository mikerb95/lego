import type { Renderizador } from '../tipos'
import { conAcento, h, raiz, revelar } from './portada'

/** Idea central: frase grande arriba y un punto nuevo por paso. */
const idea: Renderizador<'idea'> = (escena) => {
  const el = raiz('idea')
  const { frase, puntos } = escena.datos
  const columnas = puntos.length <= 4 ? Math.max(puntos.length, 1) : Math.ceil(puntos.length / 2)

  const tarjetas = puntos.map((p, i) =>
    h('article', 'tl-tarjeta tl-idea-punto tl-rev', [
      h('span', 'tl-idea-n', [String(i + 1).padStart(2, '0')]),
      h('h3', '', [p.titulo]),
      h('p', '', [p.texto]),
    ]),
  )
  const grilla = h('div', 'tl-idea-grilla', tarjetas)
  grilla.style.setProperty('--cols', String(columnas))
  if (puntos.length > 4) el.classList.add('densa')

  el.append(
        h('div', 'tl-idea-cuerpo', [frase ? h('p', 'tl-idea-frase', conAcento(frase)) : null, grilla]),
  )
  return { el, paso: (n) => revelar(tarjetas, n) }
}

export default idea
