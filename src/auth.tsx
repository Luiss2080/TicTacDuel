import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import {
  actualizarPerfil,
  borrarCuenta as borrarCuentaDb,
  cambiarClaveUsuario,
  crearUsuario,
  guardarAvatar,
  guardarSesion,
  leerSesion,
  MENSAJE_USUARIO_EXISTE,
  obtenerUsuario,
  verificarCredenciales,
  type Usuario,
} from './db/cuentas';
import { validarTelefono } from './lib/mensajes';
import { hayErrores, validarRegistro, type ErroresRegistro } from './lib/registro';
import { NOMBRE_ROL, validarClave } from './lib/roles';

export type CampoSesion = 'usuario' | 'clave' | 'nombre' | 'telefono' | 'actual' | 'nueva';
export type Resultado = { ok: true } | { ok: false; error: string; campo?: CampoSesion; errores?: ErroresRegistro };

type Sesion = {
  /** Cargando la sesión recordada al abrir la app. */
  cargando: boolean;
  usuario: Usuario | null;
  entrar: (usuario: string, clave: string, recordar: boolean) => Promise<Resultado>;
  /** Registra una cuenta nueva (con su perfil de jugador titular) y entra. */
  registrar: (datos: { nombre: string; usuario: string; clave: string; repetir: string; telefono: string }) => Promise<Resultado>;
  salir: () => Promise<void>;
  cambiarClave: (actual: string, nueva: string) => Promise<Resultado>;
  guardarPerfil: (nombre: string, telefono: string) => Promise<Resultado>;
  /** Guarda el avatar («icono:#color») o null para volver a la inicial. */
  cambiarAvatar: (avatar: string | null) => Promise<void>;
  /** Borra la cuenta abierta y sus datos después de confirmar la contraseña. */
  borrarCuenta: (clave: string) => Promise<Resultado>;
  /** «Duelista». */
  nombreRol: string;
};

const Contexto = createContext<Sesion | null>(null);

export function useSesion(): Sesion {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useSesion debe usarse dentro de SesionProvider');
  return valor;
}

/** Acceso local: las cuentas viven solo en este teléfono (SQLite, contraseña con hash y sal). */
export function SesionProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [cargando, setCargando] = useState(true);
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const id = await leerSesion(db);
        const guardado = id != null ? await obtenerUsuario(db, id) : null;
        if (guardado?.activo) setUsuario(guardado);
      } catch (e) {
        console.error(e);
      } finally {
        setCargando(false);
      }
    })();
  }, [db]);

  // Límite de intentos: tras 5 fallos seguidos el ingreso se bloquea 30 segundos.
  const fallos = useRef({ cuenta: 0, hasta: 0 });
  const entrar = useCallback<Sesion['entrar']>(
    async (nombre, clave, recordar) => {
      if (!nombre.trim()) return { ok: false, error: 'Completa este campo', campo: 'usuario' };
      if (!clave) return { ok: false, error: 'Completa este campo', campo: 'clave' };
      const espera = Math.ceil((fallos.current.hasta - Date.now()) / 1000);
      if (espera > 0) return { ok: false, error: `Demasiados intentos. Espera ${espera} s y vuelve a probar` };
      try {
        const r = await verificarCredenciales(db, nombre, clave);
        if (!r.ok) {
          fallos.current.cuenta += 1;
          if (fallos.current.cuenta >= 5) fallos.current = { cuenta: 0, hasta: Date.now() + 30_000 };
          return r;
        }
        fallos.current.cuenta = 0;
        await guardarSesion(db, recordar ? r.usuario.id : null);
        setUsuario(r.usuario);
        return { ok: true };
      } catch (e) {
        console.error(e);
        return { ok: false, error: 'No se pudo ingresar. Intenta de nuevo' };
      }
    },
    [db],
  );

  const registrar = useCallback<Sesion['registrar']>(
    async ({ nombre, usuario: nombreUsuario, clave, repetir, telefono }) => {
      // Todos los errores juntos, para que la persona los corrija de una vez.
      const errores = validarRegistro({ nombre, usuario: nombreUsuario, telefono, clave, repetir });
      if (hayErrores(errores)) return { ok: false, error: 'Revisa los campos marcados', errores };
      try {
        const id = await crearUsuario(db, { usuario: nombreUsuario, nombre, rol: 'jugador', clave, telefono });
        await guardarSesion(db, id);
        setUsuario(await obtenerUsuario(db, id));
        return { ok: true };
      } catch (e) {
        if (e instanceof Error && e.message === MENSAJE_USUARIO_EXISTE) return { ok: false, error: e.message, campo: 'usuario' };
        console.error(e);
        return { ok: false, error: 'No se pudo guardar. Intenta de nuevo' };
      }
    },
    [db],
  );

  const salir = useCallback(async () => {
    await guardarSesion(db, null);
    setUsuario(null);
  }, [db]);

  const cambiarClave = useCallback<Sesion['cambiarClave']>(
    async (actual, nueva) => {
      if (!usuario) return { ok: false, error: 'No hay sesión' };
      if (!actual) return { ok: false, error: 'Escribe tu contraseña actual', campo: 'actual' };
      const errorClave = validarClave(nueva);
      if (errorClave) return { ok: false, error: errorClave, campo: 'nueva' };
      if (actual === nueva) return { ok: false, error: 'La nueva tiene que ser distinta de la actual', campo: 'nueva' };
      try {
        const r = await verificarCredenciales(db, usuario.usuario, actual);
        if (!r.ok) return { ok: false, error: 'La contraseña actual no es correcta', campo: 'actual' };
        await cambiarClaveUsuario(db, usuario.id, nueva);
        return { ok: true };
      } catch (e) {
        console.error(e);
        return { ok: false, error: 'No se pudo guardar. Intenta de nuevo' };
      }
    },
    [db, usuario],
  );

  const guardarPerfil = useCallback<Sesion['guardarPerfil']>(
    async (nombre, telefono) => {
      if (!usuario) return { ok: false, error: 'No hay sesión' };
      if (!nombre.trim()) return { ok: false, error: 'Completa este campo', campo: 'nombre' };
      const errorTelefono = validarTelefono(telefono);
      if (errorTelefono) return { ok: false, error: errorTelefono, campo: 'telefono' };
      try {
        await actualizarPerfil(db, usuario.id, nombre, telefono);
        setUsuario(await obtenerUsuario(db, usuario.id));
        return { ok: true };
      } catch (e) {
        console.error(e);
        return { ok: false, error: 'No se pudo guardar. Intenta de nuevo' };
      }
    },
    [db, usuario],
  );

  const cambiarAvatar = useCallback<Sesion['cambiarAvatar']>(
    async (avatar) => {
      if (!usuario) return;
      await guardarAvatar(db, usuario.id, avatar);
      setUsuario({ ...usuario, avatar });
    },
    [db, usuario],
  );

  const borrarCuenta = useCallback<Sesion['borrarCuenta']>(
    async (clave) => {
      if (!usuario) return { ok: false, error: 'No hay sesión' };
      if (!clave) return { ok: false, error: 'Escribe tu contraseña para confirmar', campo: 'actual' };
      try {
        const r = await verificarCredenciales(db, usuario.usuario, clave);
        if (!r.ok) return { ok: false, error: 'La contraseña no es correcta', campo: 'actual' };
        await borrarCuentaDb(db, usuario.id);
        setUsuario(null);
        return { ok: true };
      } catch (e) {
        console.error(e);
        return { ok: false, error: 'No se pudo borrar. Intenta de nuevo' };
      }
    },
    [db, usuario],
  );

  const valor = useMemo<Sesion>(
    () => ({
      cargando,
      usuario,
      entrar,
      registrar,
      salir,
      cambiarClave,
      guardarPerfil,
      cambiarAvatar,
      borrarCuenta,
      nombreRol: usuario ? NOMBRE_ROL[usuario.rol] : '',
    }),
    [cargando, usuario, entrar, registrar, salir, cambiarClave, guardarPerfil, cambiarAvatar, borrarCuenta],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}
