/** Tipos mínimos de node:sqlite (SQLite incluido en Node 22+) para las pruebas con base real en memoria. */
declare module 'node:sqlite' {
  type Valor = string | number | bigint | null | Uint8Array;
  interface Sentencia {
    all(...parametros: Valor[]): Record<string, Valor>[];
    get(...parametros: Valor[]): Record<string, Valor> | undefined;
    run(...parametros: Valor[]): { changes: number | bigint; lastInsertRowid: number | bigint };
  }
  export class DatabaseSync {
    constructor(ruta: string);
    exec(sql: string): void;
    prepare(sql: string): Sentencia;
    close(): void;
  }
}
