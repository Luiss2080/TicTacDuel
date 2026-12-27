/**
 * Reglas del Tres en Raya (las mismas del TicTacDuel en Java, ver legacy/): tablero 3x3 de 9 casillas,
 * 8 líneas ganadoras, empate solo con el tablero lleno y sin ganador, y jugadas inválidas rechazadas.
 */
export type Ficha = 'X' | 'O';
export type Celda = Ficha | null;
export type Tablero = readonly Celda[];
export type Resultado = Ficha | 'empate';

export const CASILLAS = 9;

/** Las 8 líneas: 3 filas, 3 columnas y 2 diagonales. */
export const LINEAS: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export const tableroVacio = (): Celda[] => Array<Celda>(CASILLAS).fill(null);

export const rival = (f: Ficha): Ficha => (f === 'X' ? 'O' : 'X');

/** Ganador y la línea que lo da, o null. */
export function ganador(t: Tablero): { ficha: Ficha; linea: readonly [number, number, number] } | null {
  for (const linea of LINEAS) {
    const [a, b, c] = linea;
    const f = t[a];
    if (f && f === t[b] && f === t[c]) return { ficha: f, linea };
  }
  return null;
}

export const estaLleno = (t: Tablero) => t.every((c) => c !== null);

/** Ganar en la novena casilla es victoria, no empate. */
export const esEmpate = (t: Tablero) => estaLleno(t) && !ganador(t);

export const terminado = (t: Tablero) => !!ganador(t) || estaLleno(t);

export function resultado(t: Tablero): Resultado | null {
  const g = ganador(t);
  if (g) return g.ficha;
  return estaLleno(t) ? 'empate' : null;
}

/** Casilla dentro del rango, vacía y con la partida en curso. */
export const jugadaValida = (t: Tablero, i: number) => Number.isInteger(i) && i >= 0 && i < CASILLAS && t[i] === null && !terminado(t);

export const casillasLibres = (t: Tablero) => t.flatMap((c, i) => (c === null ? [i] : []));

/** Coloca la ficha; si la jugada no es válida devuelve el mismo tablero. */
export function jugar(t: Tablero, i: number, f: Ficha): Tablero {
  if (!jugadaValida(t, i)) return t;
  const nuevo = [...t];
  nuevo[i] = f;
  return nuevo;
}

/** Reconstruye el tablero a partir de la lista de jugadas (alternando desde la ficha que empieza). */
export function tableroDesdeJugadas(jugadas: readonly number[], empieza: Ficha = 'X'): Tablero {
  let t: Tablero = tableroVacio();
  let turno = empieza;
  for (const j of jugadas) {
    const siguiente = jugar(t, j, turno);
    if (siguiente === t) break;
    t = siguiente;
    turno = rival(turno);
  }
  return t;
}

/** A quién le toca según cuántas fichas hay y quién empezó. */
export const turnoDe = (jugadas: number, empieza: Ficha = 'X'): Ficha => (jugadas % 2 === 0 ? empieza : rival(empieza));

/** Formato del legacy (onSaveInstanceState): 9 caracteres X, O o «-». */
export const serializar = (t: Tablero) => t.map((c) => c ?? '-').join('');

export function deserializar(texto: string): Tablero {
  if (texto.length !== CASILLAS || !/^[XO-]+$/.test(texto)) return tableroVacio();
  return [...texto].map((c) => (c === '-' ? null : (c as Ficha)));
}

/** Jugadas guardadas como «4,0,8». */
export const jugadasATexto = (j: readonly number[]) => j.join(',');
export const jugadasDeTexto = (s: string | null | undefined): number[] =>
  s ? s.split(',').map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < CASILLAS) : [];

/** Nombre de la casilla para lectores de pantalla: «fila 1, columna 3». */
export const nombreCasilla = (i: number) => `fila ${Math.floor(i / 3) + 1}, columna ${(i % 3) + 1}`;
