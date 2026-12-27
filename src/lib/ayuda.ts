/** Centro de ayuda: reglas, preguntas frecuentes y mensajes de soporte con seguimiento. */
export type Pregunta = { id: string; icono: string; pregunta: string; respuesta: string };

export const PREGUNTAS: Pregunta[] = [
  { id: 'reglas', icono: 'grid', pregunta: '¿Cómo se juega?', respuesta: 'Dos jugadores colocan por turnos su ficha (X u O) en un tablero de 3x3. Gana quien alinea tres fichas en una fila, una columna o una diagonal. Si el tablero se llena sin línea, es empate. Ganar con la novena ficha cuenta como victoria.' },
  { id: 'duelo', icono: 'people', pregunta: '¿Cómo armo un duelo en el mismo teléfono?', respuesta: 'Toca «Duelo», elige el perfil de cada jugador, cuántas partidas (una, mejor de 3 o mejor de 5) y si quieres temporizador. Pasen el teléfono en cada turno: el tablero muestra a quién le toca.' },
  { id: 'serie', icono: 'layers', pregunta: '¿Qué es «mejor de 3» o «mejor de 5»?', respuesta: 'La serie la gana quien llega primero a 2 victorias (mejor de 3) o a 3 (mejor de 5). Los empates no suman y quien empieza se alterna en cada partida. Si todo sale empate, la serie termina igualada al llegar al tope de partidas.' },
  { id: 'tiempo', icono: 'stopwatch', pregunta: '¿Qué pasa si se acaba el tiempo del turno?', respuesta: 'Con temporizador, cada turno tiene 5, 10 o 15 segundos. Si se agota, la app coloca la ficha en una casilla libre al azar y el turno pasa al rival. Así nadie se queda pensando para siempre.' },
  { id: 'maquina', icono: 'hardware-chip', pregunta: '¿Qué tan buena es la máquina?', respuesta: 'En Fácil juega casi al azar. En Media gana y bloquea cuando lo ve, y a veces se equivoca. En Imposible usa minimax: calcula todas las partidas posibles y nunca pierde; lo mejor que puedes lograr es un empate.' },
  { id: 'elo', icono: 'podium', pregunta: '¿Cómo funcionan los puntos ELO?', respuesta: 'Cada perfil empieza con 1000 puntos. Ganarle a alguien con más puntos te da más que ganarle a alguien con menos; perder contra alguien más débil te quita más. Contra la máquina se juega contra un puntaje fijo: 800 en Fácil, 1100 en Media y 1500 en Imposible.' },
  { id: 'torneo', icono: 'trophy', pregunta: '¿Cómo funciona un torneo?', respuesta: 'Elige 4 u 8 perfiles y si la llave se arma al azar o por ELO (el mejor contra el peor). Cada cruce es una serie; en los torneos no hay empate: se sigue hasta que alguien gane. El ganador avanza hasta la final.' },
  { id: 'temas', icono: 'color-palette', pregunta: '¿Cómo consigo más fichas y tableros?', respuesta: 'Cada tema se desbloquea con un logro (por ejemplo, jugar 10 partidas o ganarle a la máquina en Media). No hay compras: todo se gana jugando. Elígelos en «Temas».' },
  { id: 'repeticion', icono: 'play-circle', pregunta: '¿Puedo volver a ver una partida?', respuesta: 'Sí. En el historial toca una partida para ver la repetición jugada a jugada, con avance automático o paso a paso.' },
  { id: 'datos', icono: 'shield-checkmark', pregunta: '¿Dónde se guardan mis datos?', respuesta: 'Solo en este teléfono, sin internet. Puedes guardar un respaldo en un archivo y restaurarlo desde Ajustes.' },
];

export const TEMAS_RECLAMO = [
  { valor: 'juego', texto: 'Algo del juego', icono: 'game-controller' },
  { valor: 'ranking', texto: 'Ranking o ELO', icono: 'podium' },
  { valor: 'sugerencia', texto: 'Una sugerencia', icono: 'bulb' },
  { valor: 'otro', texto: 'Otro tema', icono: 'ellipsis-horizontal-circle' },
] as const;

export const textoTema = (v: string) => TEMAS_RECLAMO.find((t) => t.valor === v)?.texto ?? 'Otro tema';

export type EstadoReclamo = 'abierto' | 'en_revision' | 'resuelto';

export const ESTADOS_RECLAMO: Record<EstadoReclamo, { texto: string; tono: 'aviso' | 'marca' | 'exito'; icono: string; paso: number }> = {
  abierto: { texto: 'Enviado', tono: 'aviso', icono: 'paper-plane', paso: 0 },
  en_revision: { texto: 'En revisión', tono: 'marca', icono: 'eye', paso: 1 },
  resuelto: { texto: 'Resuelto', tono: 'exito', icono: 'checkmark-circle', paso: 2 },
};

export const esEstadoReclamo = (v: string): v is EstadoReclamo => v in ESTADOS_RECLAMO;

export const DETALLE_MIN = 10;
export const DETALLE_MAX = 500;

export function validarReclamo(d: { tema: string; detalle: string }): Partial<Record<'tema' | 'detalle', string>> {
  const e: Partial<Record<'tema' | 'detalle', string>> = {};
  if (!TEMAS_RECLAMO.some((t) => t.valor === d.tema)) e.tema = 'Elige un tema';
  const largo = d.detalle.trim().length;
  if (largo < DETALLE_MIN) e.detalle = `Cuéntanos qué pasó (al menos ${DETALLE_MIN} caracteres)`;
  else if (largo > DETALLE_MAX) e.detalle = `Máximo ${DETALLE_MAX} caracteres`;
  return e;
}
