// Registro central de herramientas. La escena 3D, las rutas y los menús
// se generan a partir de esta lista.
export const TOOLS = [
  {
    id: 'lente',
    name: 'Lente',
    tagline: 'Editor de imágenes',
    description:
      'Editor de imágenes sobre canvas: capas, filtros básicos, recorte y texto.',
    accent: '#e8a24b',
    glyph: 'frame',
    stack: ['fabric.js'],
  },
  {
    id: 'codice',
    name: 'Códice',
    tagline: 'Editor de código',
    description:
      'Editor de código con resaltado de sintaxis para varios lenguajes y tema propio.',
    accent: '#5bc0eb',
    glyph: 'brackets',
    stack: ['Monaco Editor'],
  },
  {
    id: 'pulso',
    name: 'Pulso',
    tagline: 'Secuenciador de audio',
    description:
      'Step sequencer con synths y samples: patrones, tempo y groove en el navegador.',
    accent: '#f25f5c',
    glyph: 'grid',
    stack: ['Tone.js'],
  },
  {
    id: 'trazo',
    name: 'Trazo',
    tagline: 'Pizarra y diagramas',
    description:
      'Pizarra infinita para bocetos y diagramas, con formas, flechas y texto.',
    accent: '#8bd450',
    glyph: 'squiggle',
    stack: ['Canvas API'],
  },
  {
    id: 'prosa',
    name: 'Prosa',
    tagline: 'Editor de markdown',
    description:
      'Editor de markdown en vista dividida, con previsualización en vivo y export.',
    accent: '#b388eb',
    glyph: 'lines',
    stack: ['react-markdown'],
  },
  {
    id: 'folio',
    name: 'Folio',
    tagline: 'Utilidad de PDF',
    description:
      'Combinar, rotar y extraer páginas de PDFs, todo local en tu navegador.',
    accent: '#f45b69',
    glyph: 'stack',
    stack: ['pdf-lib'],
  },
]

export const toolById = (id) => TOOLS.find((t) => t.id === id)
