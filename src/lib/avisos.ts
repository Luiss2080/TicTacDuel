/** Avisos dentro de la app: logros, torneos y series que quedaron a medias. */
export type TipoAviso = 'logro' | 'torneo' | 'campeon' | 'serie' | 'ranking';

export type AvisoNuevo = { clave: string; tipo: TipoAviso; titulo: string; mensaje: string; ruta: string | null };

export const TIPOS_AVISO: Record<TipoAviso, { texto: string; icono: string; tono: 'peligro' | 'aviso' | 'exito' | 'marca' }> = {
  logro: { texto: 'Logro', icono: 'medal', tono: 'exito' },
  torneo: { texto: 'Torneo', icono: 'trophy', tono: 'marca' },
  campeon: { texto: 'Campeón', icono: 'ribbon', tono: 'exito' },
  serie: { texto: 'Serie pendiente', icono: 'layers', tono: 'aviso' },
  ranking: { texto: 'Ranking', icono: 'podium', tono: 'marca' },
};

export const sinLeer = (lista: { leido_en: string | null }[]) => lista.filter((a) => !a.leido_en).length;

/** Avisos de series abiertas y torneos con cruces por jugar. */
export function avisosPendientes(d: {
  series: { id: number; x: string; o: string; mejorDe: number }[];
  torneos: { id: number; nombre: string; ronda: string; jugados: number; total: number }[];
}): AvisoNuevo[] {
  return [
    ...d.series.map((s) => ({ clave: `serie-${s.id}`, tipo: 'serie' as const, titulo: 'Tienes una serie sin terminar', mensaje: `${s.x} contra ${s.o}, al mejor de ${s.mejorDe}. Continúa donde la dejaron.`, ruta: `/partida?serie=${s.id}` })),
    ...d.torneos.map((t) => ({ clave: `torneo-${t.id}-${t.jugados}`, tipo: 'torneo' as const, titulo: `${t.nombre}: ${t.ronda}`, mensaje: `Van ${t.jugados} de ${t.total} cruces. Juega el siguiente.`, ruta: `/torneo/${t.id}` })),
  ];
}
