/** Medallas de cada perfil, calculadas con sus partidas (no se guardan: siempre están al día). */
import { categoria } from './elo';
import { balance, humanoContraMaquina, rachas, type PartidaGuardada } from './partida';

export type Medalla = { clave: string; titulo: string; detalle: string; icono: string; color: string };

export function medallasDe(jugador: { id: number; elo: number }, partidas: readonly PartidaGuardada[], torneosGanados: number): Medalla[] {
  const m: Medalla[] = [];
  const propias = partidas.filter((p) => p.jugador_x === jugador.id || p.jugador_o === jugador.id);
  const b = balance(propias, jugador.id);
  const r = rachas(propias, jugador.id);
  const cat = categoria(jugador.elo);
  const COLOR_CATEGORIA = { bronce: '#B45309', plata: '#64748B', oro: '#D97706', diamante: '#7C3AED' } as const;
  m.push({ clave: 'categoria', titulo: `Liga ${cat.nombre}`, detalle: `${jugador.elo} puntos ELO`, icono: 'diamond', color: COLOR_CATEGORIA[cat.tono] });
  if (torneosGanados) m.push({ clave: 'campeon', titulo: torneosGanados > 1 ? `Campeón ×${torneosGanados}` : 'Campeón', detalle: 'Ganó un torneo', icono: 'trophy', color: '#F59E0B' });
  if (r.mejor >= 3) m.push({ clave: 'racha', titulo: 'En llamas', detalle: `Racha de ${r.mejor} victorias`, icono: 'flame', color: '#EA580C' });
  const contraMaquina = propias.filter((p) => p.modo === 'maquina' && humanoContraMaquina(p)?.id === jugador.id);
  const vence = contraMaquina.filter((p) => p.resultado === humanoContraMaquina(p)?.ficha && p.dificultad !== 'facil').length;
  if (vence) m.push({ clave: 'cazador', titulo: 'Cazamáquinas', detalle: `${vence} victorias contra la máquina`, icono: 'hardware-chip', color: '#0EA5E9' });
  if (contraMaquina.some((p) => p.dificultad === 'imposible' && p.resultado === 'empate')) m.push({ clave: 'muro', titulo: 'Muro de acero', detalle: 'Empató contra Imposible', icono: 'shield-checkmark', color: '#334155' });
  if (b.total >= 25) m.push({ clave: 'veterano', titulo: 'Veterano', detalle: `${b.total} partidas`, icono: 'ribbon', color: '#16A34A' });
  return m;
}

/** Cara a cara: balance del perfil contra cada rival humano. */
export function caraACara(jugadorId: number, partidas: readonly PartidaGuardada[]) {
  const mapa = new Map<number, { victorias: number; derrotas: number; empates: number }>();
  for (const p of partidas) {
    const rivalId = p.jugador_x === jugadorId ? p.jugador_o : p.jugador_o === jugadorId ? p.jugador_x : null;
    if (rivalId == null) continue;
    const fila = mapa.get(rivalId) ?? { victorias: 0, derrotas: 0, empates: 0 };
    const mia = p.jugador_x === jugadorId ? 'X' : 'O';
    if (p.resultado === 'empate') fila.empates++;
    else if (p.resultado === mia) fila.victorias++;
    else fila.derrotas++;
    mapa.set(rivalId, fila);
  }
  return [...mapa.entries()].map(([rivalId, v]) => ({ rivalId, ...v, total: v.victorias + v.derrotas + v.empates })).sort((a, b) => b.total - a.total);
}
