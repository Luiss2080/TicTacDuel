// Cada elemento es una migración. Para cambiar el esquema, AGREGA uno nuevo al final;
// nunca edites uno ya publicado.
export const MIGRACIONES: string[] = [
  // v1: cuentas, perfiles de jugador con ELO, series, partidas con sus jugadas (para la repetición),
  // torneos con su llave, logros, avisos y preferencias.
  `CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, telefono TEXT, rol TEXT NOT NULL DEFAULT 'jugador', sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, avatar TEXT, creado_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS jugadores (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, nombre TEXT NOT NULL, icono TEXT NOT NULL DEFAULT 'person', color TEXT NOT NULL DEFAULT '#6D28D9', elo INTEGER NOT NULL DEFAULT 1000, titular INTEGER NOT NULL DEFAULT 0, archivado INTEGER NOT NULL DEFAULT 0, creado_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS torneos (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, nombre TEXT NOT NULL, tamano INTEGER NOT NULL CHECK (tamano IN (4, 8)), mejor_de INTEGER NOT NULL DEFAULT 1, siembra TEXT NOT NULL DEFAULT 'azar', temporizador INTEGER NOT NULL DEFAULT 0, estado TEXT NOT NULL DEFAULT 'en_curso' CHECK (estado IN ('en_curso', 'terminado')), campeon_id INTEGER REFERENCES jugadores(id) ON DELETE SET NULL, creado_en TEXT NOT NULL, terminado_en TEXT);
CREATE TABLE IF NOT EXISTS series (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, modo TEXT NOT NULL CHECK (modo IN ('duelo', 'maquina', 'torneo')), mejor_de INTEGER NOT NULL DEFAULT 1, jugador_x INTEGER REFERENCES jugadores(id) ON DELETE SET NULL, jugador_o INTEGER REFERENCES jugadores(id) ON DELETE SET NULL, dificultad TEXT, temporizador INTEGER NOT NULL DEFAULT 0, torneo_id INTEGER REFERENCES torneos(id) ON DELETE CASCADE, ronda INTEGER, posicion INTEGER, ganador TEXT, estado TEXT NOT NULL DEFAULT 'en_curso' CHECK (estado IN ('en_curso', 'terminada', 'abandonada')), creado_en TEXT NOT NULL, terminado_en TEXT);
CREATE TABLE IF NOT EXISTS partidas (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, serie_id INTEGER REFERENCES series(id) ON DELETE CASCADE, modo TEXT NOT NULL, jugador_x INTEGER REFERENCES jugadores(id) ON DELETE SET NULL, jugador_o INTEGER REFERENCES jugadores(id) ON DELETE SET NULL, dificultad TEXT, empieza TEXT NOT NULL DEFAULT 'X', jugadas TEXT NOT NULL, resultado TEXT NOT NULL CHECK (resultado IN ('X', 'O', 'empate')), linea TEXT, duracion_seg INTEGER NOT NULL DEFAULT 0, temporizador INTEGER NOT NULL DEFAULT 0, elo_x_antes INTEGER, elo_x_despues INTEGER, elo_o_antes INTEGER, elo_o_despues INTEGER, creado_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS cruces (id INTEGER PRIMARY KEY AUTOINCREMENT, torneo_id INTEGER NOT NULL REFERENCES torneos(id) ON DELETE CASCADE, ronda INTEGER NOT NULL, posicion INTEGER NOT NULL, jugador_a INTEGER REFERENCES jugadores(id) ON DELETE SET NULL, jugador_b INTEGER REFERENCES jugadores(id) ON DELETE SET NULL, ganador_id INTEGER REFERENCES jugadores(id) ON DELETE SET NULL, serie_id INTEGER REFERENCES series(id) ON DELETE SET NULL, UNIQUE (torneo_id, ronda, posicion));
CREATE TABLE IF NOT EXISTS logros (usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, clave TEXT NOT NULL, desbloqueado_en TEXT NOT NULL, PRIMARY KEY (usuario_id, clave));
CREATE TABLE IF NOT EXISTS avisos (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, clave TEXT NOT NULL, tipo TEXT NOT NULL, titulo TEXT NOT NULL, mensaje TEXT NOT NULL, ruta TEXT, creado_en TEXT NOT NULL, leido_en TEXT, archivado INTEGER NOT NULL DEFAULT 0, UNIQUE (usuario_id, clave));
CREATE TABLE IF NOT EXISTS preferencias (usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, clave TEXT NOT NULL, valor TEXT NOT NULL, PRIMARY KEY (usuario_id, clave));
CREATE INDEX IF NOT EXISTS idx_jugadores_usuario ON jugadores (usuario_id, archivado);
CREATE INDEX IF NOT EXISTS idx_partidas_usuario ON partidas (usuario_id, creado_en);
CREATE INDEX IF NOT EXISTS idx_partidas_serie ON partidas (serie_id);
CREATE INDEX IF NOT EXISTS idx_series_usuario ON series (usuario_id, estado);
CREATE INDEX IF NOT EXISTS idx_cruces_torneo ON cruces (torneo_id);
CREATE INDEX IF NOT EXISTS idx_avisos_usuario ON avisos (usuario_id, archivado, creado_en);`,
];

/** Tablas de datos de una cuenta, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['jugadores', 'torneos', 'series', 'partidas', 'cruces', 'logros'] as const;
