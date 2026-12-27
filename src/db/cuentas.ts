import type { SQLiteDatabase } from 'expo-sqlite';

import { ahoraLocal } from '../lib/format';
import { generarSal, hashClave } from '../lib/hash';
import { esRol, type Rol } from '../lib/roles';

export type Usuario = { id: number; usuario: string; nombre: string; telefono: string | null; rol: Rol; activo: number; avatar: string | null };
type FilaUsuario = Usuario & { sal: string; clave_hash: string };

const COLUMNAS = 'id, usuario, nombre, telefono, rol, activo, avatar';

export const MENSAJE_USUARIO_EXISTE = 'Ese usuario ya existe. Elige otro';

export function buscarUsuario(db: SQLiteDatabase, usuario: string): Promise<FilaUsuario | null> {
  return db.getFirstAsync<FilaUsuario>(`SELECT ${COLUMNAS}, sal, clave_hash FROM usuarios WHERE usuario = ? COLLATE NOCASE`, usuario.trim());
}

export function obtenerUsuario(db: SQLiteDatabase, id: number): Promise<Usuario | null> {
  return db.getFirstAsync<Usuario>(`SELECT ${COLUMNAS} FROM usuarios WHERE id = ?`, id);
}

export async function crearUsuario(db: SQLiteDatabase, datos: { usuario: string; nombre: string; rol: Rol; clave: string; telefono?: string | null }): Promise<number> {
  if (!esRol(datos.rol)) throw new Error('Rol no válido');
  if (await buscarUsuario(db, datos.usuario)) throw new Error(MENSAJE_USUARIO_EXISTE);
  const sal = generarSal();
  const r = await db.runAsync(
    'INSERT INTO usuarios (usuario, nombre, telefono, rol, sal, clave_hash, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)',
    datos.usuario.trim(),
    datos.nombre.trim(),
    datos.telefono?.trim() || null,
    datos.rol,
    sal,
    hashClave(datos.clave, sal),
    new Date().toISOString(),
  );
  const id = r.lastInsertRowId;
  // Cada cuenta nace con su propio perfil de jugador (el titular), que entra al ranking.
  await db.runAsync('INSERT INTO jugadores (usuario_id, nombre, icono, color, titular, creado_en) VALUES (?, ?, ?, ?, 1, ?)', id, datos.nombre.trim(), 'person', '#6D28D9', ahoraLocal());
  return id;
}

/** Devuelve el usuario si la contraseña coincide y la cuenta está activa; si no, el motivo. */
export async function verificarCredenciales(db: SQLiteDatabase, usuario: string, clave: string): Promise<{ ok: true; usuario: Usuario } | { ok: false; error: string }> {
  const fila = await buscarUsuario(db, usuario);
  if (!fila || hashClave(clave, fila.sal) !== fila.clave_hash) return { ok: false, error: 'Usuario o contraseña incorrectos' };
  if (!fila.activo) return { ok: false, error: 'Esta cuenta está desactivada. Crea una cuenta nueva' };
  const { sal: _sal, clave_hash: _hash, ...datos } = fila;
  return { ok: true, usuario: datos };
}

export async function cambiarClaveUsuario(db: SQLiteDatabase, id: number, nueva: string): Promise<void> {
  const sal = generarSal();
  await db.runAsync('UPDATE usuarios SET sal = ?, clave_hash = ? WHERE id = ?', sal, hashClave(nueva, sal), id);
}

export async function actualizarPerfil(db: SQLiteDatabase, id: number, nombre: string, telefono: string | null): Promise<void> {
  await db.runAsync('UPDATE usuarios SET nombre = ?, telefono = ? WHERE id = ?', nombre.trim(), telefono?.trim() || null, id);
  await db.runAsync('UPDATE jugadores SET nombre = ? WHERE usuario_id = ? AND titular = 1', nombre.trim(), id);
}

export async function guardarAvatar(db: SQLiteDatabase, id: number, avatar: string | null): Promise<void> {
  await db.runAsync('UPDATE usuarios SET avatar = ? WHERE id = ?', avatar, id);
}

export async function leerSesion(db: SQLiteDatabase): Promise<number | null> {
  const fila = await db.getFirstAsync<{ valor: string }>("SELECT valor FROM sesion WHERE clave = 'usuario_id'");
  return fila ? Number(fila.valor) : null;
}

export async function guardarSesion(db: SQLiteDatabase, id: number | null): Promise<void> {
  if (id == null) await db.runAsync("DELETE FROM sesion WHERE clave = 'usuario_id'");
  else await db.runAsync("INSERT INTO sesion (clave, valor) VALUES ('usuario_id', ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor", String(id));
}

/** Borra la cuenta y, en cascada, sus perfiles, partidas, series, torneos, logros y avisos. */
export async function borrarCuenta(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM usuarios WHERE id = ?', id);
    await db.runAsync("DELETE FROM sesion WHERE clave = 'usuario_id' AND valor = ?", String(id));
  });
}
