# toolbox_

Una caja de herramientas 3D que, al abrirse, revela un set de mini-aplicaciones
funcionales — cada una construida 100% con librerías open source, con identidad
visual propia.

![La caja abriéndose](docs/box-opening.gif)

## La caja

La landing es una escena 3D construida con [Three.js](https://threejs.org/) vía
[React Three Fiber](https://docs.pmnd.rs/react-three-fiber): un cofre de madera
con herrajes de latón y un grabado geométrico en la tapa. Al tocarlo se abre y
las herramientas flotan en abanico (o en grilla, en pantallas angostas).

| Cerrada | Abierta |
| --- | --- |
| ![Caja cerrada](docs/box-closed.png) | ![Caja abierta](docs/box-open.png) |

<details>
<summary>Vista mobile y página de herramienta</summary>

| Mobile (grilla 3×2) | Página de herramienta |
| --- | --- |
| ![Caja abierta en mobile](docs/box-open-mobile.png) | ![Página de Pulso](docs/tool-page.png) |

</details>

Detalles técnicos de la escena:

- **Cero assets externos**: la madera, el metal cepillado y el grabado de la
  tapa son texturas procedurales dibujadas en canvas; los reflejos usan el
  `RoomEnvironment` procedural de three.js en lugar de HDRIs descargados.
- **Code splitting real**: cada herramienta es su propio chunk
  (`React.lazy`) — abrir una no descarga las demás. El vendor de three va
  separado del shell de la app.
- **Responsive**: la cámara se aleja y las fichas pasan de abanico a grilla
  3×2 según el ancho visible.
- **Accesible**: el dock inferior es el equivalente DOM de la escena — todas
  las acciones 3D (abrir la caja, entrar a una herramienta) se pueden hacer
  con teclado y lector de pantalla; se respeta `prefers-reduced-motion`.

## Las herramientas

Seis categorías, nombres propios, nada de clones pixel-perfect — y las seis
funcionando:

| | Herramienta | Categoría | Motor open source | Qué hace |
| --- | --- | --- | --- | --- |
| 🟠 | **Lente** | Editor de imágenes | fabric.js | Abrir imagen, brillo/contraste/saturación/B&N, capas de texto, exportar PNG |
| 🔵 | **Códice** | Editor de código | Monaco Editor | El motor de VS Code con tema propio, 7 lenguajes, bundleado local (sin CDN) |
| 🔴 | **Pulso** | Secuenciador de audio | Tone.js | Step sequencer 16 pasos × 7 pistas, synths 100% procedurales, tempo variable |
| 🟢 | **Trazo** | Pizarra y diagramas | Canvas API | Dibujo libre con lápiz/goma, colores, deshacer, exportar PNG |
| 🟣 | **Prosa** | Editor de markdown | react-markdown | Split-view con GFM (tablas, tareas), autoguardado local, descarga .md |
| 🩷 | **Folio** | Utilidad de PDF | pdf-lib | Combinar, rotar y extraer páginas — todo local, nada sale del navegador |

<details>
<summary>Capturas de las herramientas</summary>

| | |
| --- | --- |
| ![Pulso](docs/tools/pulso.png) | ![Códice](docs/tools/codice.png) |
| ![Prosa](docs/tools/prosa.png) | ![Lente](docs/tools/lente.png) |
| ![Trazo](docs/tools/trazo.png) | ![Folio](docs/tools/folio.png) |

</details>

## Desarrollo

```bash
npm install
npm run dev      # servidor local
npm run build    # build de producción en dist/
npm run preview  # servir el build
```

## Deploy

Cada push a `main` dispara el workflow de GitHub Actions
([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)) que buildea y
publica a GitHub Pages. Requiere un ajuste único en el repo:
**Settings → Pages → Source → GitHub Actions**.

## Stack y créditos

- [React](https://react.dev/) + [Vite](https://vite.dev/) (MIT)
- [Three.js](https://threejs.org/) (MIT)
- [@react-three/fiber](https://github.com/pmndrs/react-three-fiber) y
  [@react-three/drei](https://github.com/pmndrs/drei) (MIT)
- [React Router](https://reactrouter.com/) (MIT)
- [fabric.js](http://fabricjs.com/) (MIT) — Lente
- [Monaco Editor](https://github.com/microsoft/monaco-editor) (MIT) — Códice
- [Tone.js](https://tonejs.github.io/) (MIT) — Pulso
- [react-markdown](https://github.com/remarkjs/react-markdown) y
  [remark-gfm](https://github.com/remarkjs/remark-gfm) (MIT) — Prosa
- [pdf-lib](https://pdf-lib.js.org/) (MIT) — Folio
- [Space Grotesk](https://github.com/floriankarsten/space-grotesk) vía
  [Fontsource](https://fontsource.org/) (OFL / MIT)

## Licencia

[MIT](LICENSE)
