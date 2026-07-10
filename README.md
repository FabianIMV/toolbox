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

Seis categorías, nombres propios, nada de clones pixel-perfect:

| | Herramienta | Categoría | Motor open source |
| --- | --- | --- | --- |
| 🟠 | **Lente** | Editor de imágenes | fabric.js |
| 🔵 | **Códice** | Editor de código | Monaco Editor |
| 🔴 | **Pulso** | Secuenciador de audio | Tone.js |
| 🟢 | **Trazo** | Pizarra y diagramas | Excalidraw |
| 🟣 | **Prosa** | Editor de markdown | react-markdown |
| 🩷 | **Folio** | Utilidad de PDF | pdf-lib |

> Estado: la caja, la navegación y el deploy ya funcionan; las herramientas se
> están construyendo una por una sobre este esqueleto.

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
- [Space Grotesk](https://github.com/floriankarsten/space-grotesk) vía
  [Fontsource](https://fontsource.org/) (OFL / MIT)

## Licencia

[MIT](LICENSE)
