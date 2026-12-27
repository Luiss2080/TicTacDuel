import type { Dificultad } from './minimax';

/** Lo que se sabe de la cuenta para decidir los logros (lo arma src/db/logros.ts con las partidas). */
export type ResumenLogros = {
  partidas: number;
  /** Victorias humanas contra la máquina, por dificultad. */
  victoriasMaquina: Record<Dificultad, number>;
  empatesImposible: number;
  /** Series al mejor de 3 o 5 que terminaron con ganador. */
  seriesGanadas: number;
  torneosTerminados: number;
  /** Alguna victoria con solo 3 fichas propias (5 jugadas en total). */
  victoriaRelampago: boolean;
  /** Mejor racha de victorias seguidas de un mismo perfil. */
  mejorRacha: number;
  victoriasConTiempo: number;
  perfiles: number;
  eloMaximo: number;
};

export type Logro = {
  clave: string;
  titulo: string;
  detalle: string;
  icono: string;
  /** Progreso de 0 a meta. */
  progreso: (r: ResumenLogros) => number;
  meta: number;
};

const n = (v: boolean) => (v ? 1 : 0);

export const LOGROS: Logro[] = [
  { clave: 'primera_partida', titulo: 'Primer duelo', detalle: 'Juega tu primera partida', icono: 'flag', meta: 1, progreso: (r) => r.partidas },
  { clave: 'diez_partidas', titulo: 'Calentando', detalle: 'Juega 10 partidas', icono: 'flame', meta: 10, progreso: (r) => r.partidas },
  { clave: 'cincuenta_partidas', titulo: 'Veterano', detalle: 'Juega 50 partidas', icono: 'ribbon', meta: 50, progreso: (r) => r.partidas },
  { clave: 'vence_facil', titulo: 'Primer robot', detalle: 'Gana a la máquina en Fácil', icono: 'hardware-chip', meta: 1, progreso: (r) => r.victoriasMaquina.facil },
  { clave: 'vence_media', titulo: 'Cazamáquinas', detalle: 'Gana a la máquina en Media', icono: 'flash', meta: 1, progreso: (r) => r.victoriasMaquina.media },
  { clave: 'empata_imposible', titulo: 'Muro de acero', detalle: 'Empata contra la máquina Imposible', icono: 'shield-checkmark', meta: 1, progreso: (r) => r.empatesImposible },
  { clave: 'serie_ganada', titulo: 'Rey de la serie', detalle: 'Gana una serie al mejor de 3 o 5', icono: 'layers', meta: 1, progreso: (r) => r.seriesGanadas },
  { clave: 'torneo', titulo: 'Organizador', detalle: 'Termina un torneo', icono: 'trophy', meta: 1, progreso: (r) => r.torneosTerminados },
  { clave: 'relampago', titulo: 'Relámpago', detalle: 'Gana usando solo 3 fichas', icono: 'thunderstorm', meta: 1, progreso: (r) => n(r.victoriaRelampago) },
  { clave: 'racha3', titulo: 'Imparable', detalle: 'Gana 3 partidas seguidas con un mismo perfil', icono: 'trending-up', meta: 3, progreso: (r) => r.mejorRacha },
  { clave: 'contrarreloj', titulo: 'Contrarreloj', detalle: 'Gana una partida con temporizador', icono: 'stopwatch', meta: 1, progreso: (r) => r.victoriasConTiempo },
  { clave: 'club', titulo: 'Club de duelistas', detalle: 'Crea 4 perfiles de jugador', icono: 'people', meta: 4, progreso: (r) => r.perfiles },
  { clave: 'oro', titulo: 'Liga de oro', detalle: 'Llega a 1150 puntos ELO con un perfil', icono: 'star', meta: 1150, progreso: (r) => r.eloMaximo },
];

/** Claves de los logros cumplidos con este resumen. */
export const logrosCumplidos = (r: ResumenLogros) => LOGROS.filter((l) => l.progreso(r) >= l.meta).map((l) => l.clave);

/** Logros que se cumplen ahora y antes no estaban guardados. */
export const logrosNuevos = (r: ResumenLogros, yaGuardados: readonly string[]) => logrosCumplidos(r).filter((c) => !yaGuardados.includes(c));

/** Avance de 0 a 1 para la barra. */
export const avanceLogro = (l: Logro, r: ResumenLogros) => Math.min(1, Math.max(0, l.progreso(r) / l.meta));

export const RESUMEN_VACIO: ResumenLogros = {
  partidas: 0,
  victoriasMaquina: { facil: 0, media: 0, imposible: 0 },
  empatesImposible: 0,
  seriesGanadas: 0,
  torneosTerminados: 0,
  victoriaRelampago: false,
  mejorRacha: 0,
  victoriasConTiempo: 0,
  perfiles: 0,
  eloMaximo: 0,
};
