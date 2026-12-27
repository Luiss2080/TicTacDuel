import type { SQLiteDatabase } from 'expo-sqlite';

import { aleatorio, CUENTAS_DEMO, PERFILES_DEMO } from '../lib/demo';
import { sumarDias } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { jugadaMaquina, type Dificultad } from '../lib/juego/minimax';
import { quienEmpieza } from '../lib/juego/serie';
import { ganador, jugar, resultado, rival, tableroVacio, type Ficha, type Tablero } from '../lib/juego/tablero';
import { buscarUsuario, crearUsuario } from './cuentas';
import { sincronizarLogros } from './logros';
import { crearSerie, obtenerSerie, registrarPartida, resultadosDeSerie, type NuevaSerie } from './partidas';
import { crearTorneo, crucesDe, serieDelCruce } from './torneos';

const MARCA = 'demo_sembrado';

/** Simula una partida: cada lado juega con su nivel. Devuelve las jugadas, el resultado y la línea. */
/** Las personas se equivocan de vez en cuando (la máquina no), así la demo no se llena de empates. */
const DESCUIDO: Record<Dificultad, number> = { facil: 0, media: 0.3, imposible: 0.15 };

function simular(nivelX: Dificultad, nivelO: Dificultad, empieza: Ficha, azar: () => number, maquinaO = false) {
  let t: Tablero = tableroVacio();
  let turno = empieza;
  const jugadas: number[] = [];
  while (!resultado(t)) {
    const nivel = turno === 'X' ? nivelX : nivelO;
    const humano = turno === 'X' || !maquinaO;
    const i = jugadaMaquina(t, turno, humano && azar() < DESCUIDO[nivel] ? 'facil' : nivel, azar);
    t = jugar(t, i, turno);
    jugadas.push(i);
    turno = rival(turno);
  }
  return { jugadas, empieza, resultado: resultado(t)!, linea: ganador(t)?.linea ?? null, duracion: 8 + jugadas.length * (3 + azar() * 4) };
}

/** Juega una serie completa (o `max` partidas) y la fecha en el día indicado. */
async function jugarSerie(db: SQLiteDatabase, u: number, serieId: number, niveles: [Dificultad, Dificultad], dia: string, azar: () => number, max = 99, maquinaO = false) {
  for (let n = 0; n < max; n++) {
    const s = await obtenerSerie(db, u, serieId);
    if (!s || s.estado !== 'en_curso') return;
    const empieza = quienEmpieza((await resultadosDeSerie(db, serieId)).length);
    const r = await registrarPartida(db, u, serieId, simular(niveles[0], niveles[1], empieza, azar, maquinaO));
    const hora = `${dia}T${String(15 + Math.floor(azar() * 6)).padStart(2, '0')}:${String(Math.floor(azar() * 60)).padStart(2, '0')}:00`;
    await db.runAsync('UPDATE partidas SET creado_en = ? WHERE id = ?', hora, r.partidaId);
    await db.runAsync('UPDATE series SET creado_en = ?, terminado_en = CASE WHEN terminado_en IS NULL THEN NULL ELSE ? END WHERE id = ?', hora, hora, serieId);
  }
}

/**
 * Crea las cuentas de demostración y, una sola vez, la actividad de Valeria con fechas relativas a hoy:
 * duelos y series, partidas contra la máquina en las tres dificultades, un torneo de 4 terminado, uno de 8
 * a medias y una serie sin terminar. Diego tiene pocas partidas; Andrés queda vacío para ver los estados vacíos.
 */
export async function sembrarDemo(db: SQLiteDatabase, hoy = hoyISO()): Promise<void> {
  const ids: Record<string, number> = {};
  for (const c of CUENTAS_DEMO) {
    const existente = await buscarUsuario(db, c.usuario);
    ids[c.usuario] = existente ? existente.id : await crearUsuario(db, c);
  }
  if (await db.getFirstAsync('SELECT valor FROM sesion WHERE clave = ?', MARCA)) return;
  await db.runAsync('INSERT INTO sesion (clave, valor) VALUES (?, ?)', MARCA, hoy);

  const azar = aleatorio(2026);
  const u = ids.valeria;
  const titular = (await db.getFirstAsync<{ id: number }>('SELECT id FROM jugadores WHERE usuario_id = ? AND titular = 1', u))!.id;
  await db.runAsync("UPDATE jugadores SET icono = 'trophy', color = '#6D28D9' WHERE id = ?", titular);
  const perfiles: { id: number; nivel: Dificultad }[] = [{ id: titular, nivel: 'media' }];
  for (const p of PERFILES_DEMO) {
    const r = await db.runAsync('INSERT INTO jugadores (usuario_id, nombre, icono, color, creado_en) VALUES (?, ?, ?, ?, ?)', u, p.nombre, p.icono, p.color, `${sumarDias(hoy, -15)}T10:00:00`);
    perfiles.push({ id: r.lastInsertRowId, nivel: p.nivel });
  }
  const nivel = (id: number) => perfiles.find((p) => p.id === id)!.nivel;
  const serie = (d: NuevaSerie) => crearSerie(db, u, d);

  // Dos semanas de duelos entre perfiles y partidas contra la máquina.
  for (let dia = 13; dia >= 1; dia--) {
    const fecha = sumarDias(hoy, -dia);
    const a = perfiles[Math.floor(azar() * perfiles.length)].id;
    let b = perfiles[Math.floor(azar() * perfiles.length)].id;
    if (b === a) b = perfiles[(perfiles.findIndex((p) => p.id === a) + 1) % perfiles.length].id;
    const mejorDe = dia % 4 === 0 ? 3 : 1;
    await jugarSerie(db, u, await serie({ modo: 'duelo', mejorDe, x: a, o: b, temporizador: dia % 3 === 0 ? 10 : 0 }), [nivel(a), nivel(b)], fecha, azar);
    if (dia % 2 === 1) {
      const dificultad: Dificultad = dia > 9 ? 'facil' : dia > 4 ? 'media' : 'imposible';
      await jugarSerie(db, u, await serie({ modo: 'maquina', mejorDe: 1, x: titular, o: null, dificultad, temporizador: 0 }), ['media', dificultad], fecha, azar, 99, true);
    }
  }

  // Torneo relámpago de 4, terminado.
  const t4 = await crearTorneo(db, u, { nombre: 'Copa del barrio', jugadores: perfiles.slice(0, 4).map((p) => p.id), mejorDe: 1, siembra: 'elo', temporizador: 0 }, azar);
  for (let i = 0; i < 3; i++) {
    const c = (await crucesDe(db, t4)).find((x) => x.ganador_id == null && x.jugador_a != null && x.jugador_b != null);
    if (!c) break;
    await jugarSerie(db, u, await serieDelCruce(db, u, t4, c.ronda, c.posicion), [nivel(c.jugador_a!), nivel(c.jugador_b!)], sumarDias(hoy, -6), azar);
  }

  // Torneo de 8 a medias: tres cruces de cuartos jugados.
  const t8 = await crearTorneo(db, u, { nombre: 'Liga de verano', jugadores: perfiles.map((p) => p.id), mejorDe: 3, siembra: 'azar', temporizador: 15 }, azar);
  for (let i = 0; i < 3; i++) {
    const c = (await crucesDe(db, t8)).find((x) => x.ganador_id == null && x.jugador_a != null && x.jugador_b != null);
    if (!c) break;
    await jugarSerie(db, u, await serieDelCruce(db, u, t8, c.ronda, c.posicion), [nivel(c.jugador_a!), nivel(c.jugador_b!)], sumarDias(hoy, -1), azar);
  }

  // Hoy: un duelo terminado y una serie al mejor de 5 a medias (aparece en Avisos).
  await jugarSerie(db, u, await serie({ modo: 'duelo', mejorDe: 1, x: titular, o: perfiles[1].id, temporizador: 0 }), ['media', 'media'], hoy, azar);
  await jugarSerie(db, u, await serie({ modo: 'duelo', mejorDe: 5, x: perfiles[2].id, o: titular, temporizador: 0 }), [nivel(perfiles[2].id), 'media'], hoy, azar, 2);

  // Diego: algunas partidas contra la máquina y un perfil de amigo.
  const d = ids.diego;
  const diegoId = (await db.getFirstAsync<{ id: number }>('SELECT id FROM jugadores WHERE usuario_id = ? AND titular = 1', d))!.id;
  await db.runAsync("UPDATE jugadores SET icono = 'flash', color = '#EA580C' WHERE id = ?", diegoId);
  const amigo = (await db.runAsync("INSERT INTO jugadores (usuario_id, nombre, icono, color, creado_en) VALUES (?, 'Nico', 'happy', '#0EA5E9', ?)", d, `${sumarDias(hoy, -3)}T10:00:00`)).lastInsertRowId;
  for (const [i, dificultad] of (['facil', 'facil', 'media'] as Dificultad[]).entries()) {
    const s = await crearSerie(db, d, { modo: 'maquina', mejorDe: 1, x: diegoId, o: null, dificultad, temporizador: 0 });
    await jugarSerie(db, d, s, ['media', dificultad], sumarDias(hoy, -3 + i), azar, 99, true);
  }
  const s = await crearSerie(db, d, { modo: 'duelo', mejorDe: 3, x: diegoId, o: amigo, temporizador: 5 });
  await jugarSerie(db, d, s, ['media', 'facil'], sumarDias(hoy, -1), azar);

  await sincronizarLogros(db, u);
  await sincronizarLogros(db, d);
}
