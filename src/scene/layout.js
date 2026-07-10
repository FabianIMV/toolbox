// Regla única de encuadre: la usan la cámara y el layout de las fichas,
// así ambos ven el mismo estado sin depender del orden de efectos.
export function cameraPositionFor(aspect) {
  if (aspect < 0.75) return [1.6, 2.6, 11.5]
  if (aspect < 1.1) return [2.6, 2.7, 7.8]
  return [3.2, 2.7, 6.6]
}
