/** Preferencias de la cuenta, guardadas en SQLite como pares clave → valor de texto. */
import { TEMAS_FICHAS, TEMAS_TABLERO, type EstiloFichas, type EstiloTablero } from './juego/temas';

export type TamanoTexto = 'normal' | 'grande' | 'muy_grande';
export type Movimiento = 'sistema' | 'reducido';
export type Tema = 'claro' | 'oscuro' | 'sistema';
/** Segundos por turno (0 = sin temporizador). */
export type Segundos = 0 | 5 | 10 | 15;

export type Preferencias = {
  /** Avisos dentro de la app (logros, torneos, revanchas pendientes). */
  notificaciones: boolean;
  sonido: boolean;
  vibracion: boolean;
  texto: TamanoTexto;
  movimiento: Movimiento;
  tema: Tema;
  /** Estilo de fichas y de tablero elegidos (deben estar desbloqueados). */
  fichas: EstiloFichas;
  tablero: EstiloTablero;
  /** Temporizador que se propone al armar un duelo. */
  temporizador: Segundos;
  /** Mostrar el botón de pista (jugada sugerida por minimax) contra la máquina. */
  pistas: boolean;
  agruparHistorial: boolean;
};

export const PREFERENCIAS_INICIALES: Preferencias = {
  notificaciones: true,
  sonido: true,
  vibracion: true,
  texto: 'normal',
  movimiento: 'sistema',
  tema: 'sistema',
  fichas: 'clasica',
  tablero: 'claro',
  temporizador: 0,
  pistas: true,
  agruparHistorial: true,
};

export const ESCALAS: Record<TamanoTexto, number> = { normal: 1, grande: 1.12, muy_grande: 1.25 };

export const OPCIONES_TEXTO: { valor: TamanoTexto; texto: string }[] = [
  { valor: 'normal', texto: 'Normal' },
  { valor: 'grande', texto: 'Grande' },
  { valor: 'muy_grande', texto: 'Muy grande' },
];

export const OPCIONES_TEMA: { valor: Tema; texto: string; icono: 'sunny' | 'moon' | 'phone-portrait' }[] = [
  { valor: 'claro', texto: 'Claro', icono: 'sunny' },
  { valor: 'oscuro', texto: 'Oscuro', icono: 'moon' },
  { valor: 'sistema', texto: 'Sistema', icono: 'phone-portrait' },
];

export const OPCIONES_TEMPORIZADOR: { valor: Segundos; texto: string }[] = [
  { valor: 0, texto: 'Sin tiempo' },
  { valor: 5, texto: '5 s' },
  { valor: 10, texto: '10 s' },
  { valor: 15, texto: '15 s' },
];

/** Tema que se ve: «Sistema» sigue al teléfono (o al navegador); sin dato del sistema, claro. */
export const temaEfectivo = (tema: Tema, sistema: string | null | undefined): 'claro' | 'oscuro' => (tema === 'sistema' ? (sistema === 'dark' ? 'oscuro' : 'claro') : tema);

const booleano = (v: string | undefined, def: boolean) => (v === '1' ? true : v === '0' ? false : def);

function uno<T extends string | number>(v: string | undefined, validos: readonly T[], def: T): T {
  const hallado = validos.find((x) => String(x) === v);
  return hallado ?? def;
}

/** Lee las filas guardadas; un valor desconocido o dañado vuelve al inicial. */
export function leerPreferencias(filas: { clave: string; valor: string }[]): Preferencias {
  const m = new Map(filas.map((f) => [f.clave, f.valor]));
  const ini = PREFERENCIAS_INICIALES;
  return {
    notificaciones: booleano(m.get('notificaciones'), ini.notificaciones),
    sonido: booleano(m.get('sonido'), ini.sonido),
    vibracion: booleano(m.get('vibracion'), ini.vibracion),
    texto: uno(m.get('texto'), ['normal', 'grande', 'muy_grande'] as const, ini.texto),
    movimiento: uno(m.get('movimiento'), ['sistema', 'reducido'] as const, ini.movimiento),
    tema: uno(m.get('tema'), ['claro', 'oscuro', 'sistema'] as const, ini.tema),
    fichas: uno(m.get('fichas'), TEMAS_FICHAS.map((t) => t.clave), ini.fichas),
    tablero: uno(m.get('tablero'), TEMAS_TABLERO.map((t) => t.clave), ini.tablero),
    temporizador: uno(m.get('temporizador'), [0, 5, 10, 15] as const, ini.temporizador),
    pistas: booleano(m.get('pistas'), ini.pistas),
    agruparHistorial: booleano(m.get('agruparHistorial'), ini.agruparHistorial),
  };
}

/** Convierte un cambio en filas para guardar. */
export function aFilas(p: Partial<Preferencias>): { clave: string; valor: string }[] {
  return Object.entries(p).map(([clave, v]) => ({ clave, valor: typeof v === 'boolean' ? (v ? '1' : '0') : String(v) }));
}
