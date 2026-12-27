<div align="center">
  <img src="assets/images/marca/icon.png" width="96" alt="Logo de TicTacDuel" />
  <h1>TicTacDuel</h1>
  <p><b>Tres en raya para competir: duelos en el mismo teléfono, la máquina con minimax, torneos con llave y ranking ELO.</b></p>
  <p>React Native · Expo SDK 58 · expo-router · expo-sqlite (sin conexión) · NativeWind 4</p>
</div>

TicTacDuel 2.0 rehace la versión Java (que sigue en [`legacy/`](legacy/)) como un juego casual completo centrado
en **duelos y competencia**. Todo vive en el teléfono: no hay servidor ni cuentas en línea.

## Vista rápida

<table>
  <tr>
    <td align="center"><img src="docs/capturas/telefono-login.png" width="200" alt="Login" /><br/><sub>Login con acceso rápido</sub></td>
    <td align="center"><img src="docs/capturas/telefono-inicio.png" width="200" alt="Inicio" /><br/><sub>Inicio</sub></td>
    <td align="center"><img src="docs/capturas/telefono-partida.png" width="200" alt="Partida" /><br/><sub>Duelo con línea ganadora</sub></td>
    <td align="center"><img src="docs/capturas/telefono-torneo.png" width="200" alt="Torneo" /><br/><sub>Llave del torneo</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/capturas/telefono-ranking.png" width="200" alt="Ranking" /><br/><sub>Ranking ELO</sub></td>
    <td align="center"><img src="docs/capturas/telefono-estadisticas.png" width="200" alt="Estadísticas" /><br/><sub>Estadísticas</sub></td>
    <td align="center"><img src="docs/capturas/telefono-repeticion.png" width="200" alt="Repetición" /><br/><sub>Repetición jugada a jugada</sub></td>
    <td align="center"><img src="docs/capturas/telefono-inicio-oscuro.png" width="200" alt="Tema oscuro" /><br/><sub>Tema oscuro</sub></td>
  </tr>
</table>

Más capturas (logros, temas, historial, perfil y tablet) en [`docs/capturas/`](docs/capturas/).

## Qué trae
- **Duelo local** por turnos, al mejor de 1, 3 o 5, con temporizador opcional y revancha con lados cambiados.
- **Contra la máquina** en Fácil, Media o Imposible (minimax con poda alfa-beta) y pistas opcionales.
- **Torneos** de 4 u 8 perfiles con llave eliminatoria, sembrada por ELO o al azar.
- **Ranking ELO**, categorías, podio y ficha de cada perfil con su evolución y su cara a cara.
- **Historial** con repetición, **13 logros** con medallas y **temas** de fichas y tableros que se ganan jugando.
- Sonidos, vibración y animaciones (desactivables), estadísticas con gráficos y compartir resultado.
- Cuentas locales, respaldo en archivo, tema Claro/Oscuro/Sistema, tamaño de letra, avisos y ayuda.

## Inicio rápido
```bash
npm install
npm run web        # http://localhost:8106
npm test           # pruebas de la lógica del juego
npx tsc --noEmit && npx expo lint
```
APK local: `npm run build:apk` (EAS local) o el script de compilación del equipo.

## Credenciales de prueba
En el login, «Acceso rápido de prueba» rellena usuario y contraseña. Contraseña de todas: `duelo123`.

| Usuario | Qué trae |
|---|---|
| `valeria` | Perfiles, partidas de una semana, un torneo terminado y otro en juego |
| `diego` | Partidas contra la máquina y una serie con temporizador |
| `nuevo` | Cuenta vacía |

Detalle en [`docs/CREDENCIALES.md`](docs/CREDENCIALES.md).

## Estructura
- `app/`: pantallas (expo-router).
- `src/lib/juego/`: lógica pura y probada (tablero, minimax, ELO, series, torneos, logros, temas).
- `src/db/`: SQLite (esquema, cuentas, jugadores, partidas, torneos, logros, demo).
- `src/components/`: UI reutilizable (`ui/`, `juego/`, `inicio/`).
- `assets/images/`: imágenes propias, sin texto ni marcas ([`docs/IMAGENES-CODEX.md`](docs/IMAGENES-CODEX.md)).

Más: [`docs/ROADMAP.md`](docs/ROADMAP.md) · [`docs/AUDITORIA.md`](docs/AUDITORIA.md).
