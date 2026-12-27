/**
 * Listas largas por tramos: se pintan las primeras filas y el resto se agrega al llegar al final
 * (o con «Ver más»). Así una lista de 1.000 personas o movimientos no congela la pantalla al abrirla.
 */
export const TAMANO_TRAMO = 30;

/** Cuántas filas mostrar: nunca más que el total ni menos de un tramo (si hay). */
export const filasVisibles = (total: number, tramos: number, tamano = TAMANO_TRAMO) => Math.min(total, Math.max(1, tramos) * tamano);

export const quedan = (total: number, tramos: number, tamano = TAMANO_TRAMO) => total - filasVisibles(total, tramos, tamano);

/** El desplazamiento llegó cerca del final del contenido (a menos de `margen` px). */
export const cercaDelFinal = (e: { contentOffset: { y: number }; layoutMeasurement: { height: number }; contentSize: { height: number } }, margen = 400) =>
  e.contentOffset.y + e.layoutMeasurement.height >= e.contentSize.height - margen;
