<div align="center">
  <img src="assets/images/marca/icon.png" width="96" alt="Logo de TicTacDuel: un tablero de tres en raya con una línea ganadora" />
  <h1>TicTacDuel</h1>
  <p><b>Tres en raya para competir: duelos en el mismo teléfono, la máquina con minimax, torneos con llave y ranking ELO.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="Estado: en desarrollo" />
  <img src="https://img.shields.io/badge/expo-SDK%2058-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo SDK 58" />
  <img src="https://img.shields.io/badge/react%20native-0.88-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/typescript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/tests-43%20pasan-339933?style=for-the-badge&logo=jest&logoColor=white" alt="43 pruebas con Jest, todas en verde" />
  <img src="https://img.shields.io/badge/licencia-MIT-yellow?style=for-the-badge" alt="Licencia MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/TicTacDuel" alt="Último commit" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

TicTacDuel 2.0 es un juego casual de tres en raya centrado en **duelos y competencia**, hecho con React Native, Expo y expo-router (reescritura de la versión Java original, que ya no está en esta rama y queda en el historial de git). Todo vive en el teléfono: perfiles, partidas, torneos y logros se guardan en SQLite local, sin servidor ni cuentas en línea. Incluye duelo local, máquina con minimax, torneos de 4 u 8 con llave, ranking ELO, historial con repetición, 13 logros y temas que se ganan jugando. **No** es todavía un juego en línea: no hay partidas a distancia ni sincronización (ver [limitaciones](#-lo-que-todavía-no-existe)).

## 🎬 Vista rápida

<p align="center">
  <img src="docs/capturas/telefono-inicio.png" width="45%" alt="Inicio de TicTacDuel con los puntos ELO de Valeria, su racha, accesos a Duelo, Contra la máquina, Torneo y Ranking, y la barra inferior" />
</p>

<sub>Capturas reales de la exportación web de la app con datos de demostración (Chromium headless, 390×844 a doble densidad). La app es móvil: todas las capturas tienen formato de teléfono.</sub>

| Duelo con línea ganadora | Llave del torneo |
|---|---|
| <img src="docs/capturas/telefono-partida.png" width="300" alt="Partida terminada: Valeria gana con tres X en la fila superior, línea ganadora, marcador y cambio de ELO" /> | <img src="docs/capturas/telefono-torneo.png" width="300" alt="Liga de verano de 8 jugadores con cuartos de final resueltos, semifinales y botón Jugar el cruce" /> |
| **Ranking ELO** | **Estadísticas** |
| <img src="docs/capturas/telefono-ranking.png" width="300" alt="Ranking con podio de tres perfiles y tabla completa con victorias, empates y derrotas" /> | <img src="docs/capturas/telefono-estadisticas.png" width="300" alt="Estadísticas con partidas totales, duración media, barras por día y gráfico de quién gana más" /> |
| **Logros y medallas** | **Temas de fichas y tableros** |
| <img src="docs/capturas/telefono-logros.png" width="300" alt="12 de 13 logros desbloqueados con su progreso y el premio de cada uno" /> | <img src="docs/capturas/telefono-temas.png" width="300" alt="Temas de fichas: clásicas, redondeadas y geométricas, con vista previa del tablero" /> |

**Más pantallas (390×844)**

| Acceso rápido | Repetición | Tema oscuro |
|---|---|---|
| <img src="docs/capturas/telefono-login.png" width="260" alt="Pantalla de inicio de sesión con usuario, contraseña y acceso rápido de prueba para Valeria, Diego y Andrés" /> | <img src="docs/capturas/telefono-repeticion.png" width="260" alt="Repetición de un duelo jugada a jugada con controles y lista de jugadas" /> | <img src="docs/capturas/telefono-inicio-oscuro.png" width="260" alt="Inicio de la app con el tema oscuro" /> |

Más capturas (historial, perfil, tablet y login oscuro) en [`docs/capturas/`](docs/capturas/); esas no se regeneraron en esta revisión.

Flujo principal:

```text
Bienvenida → login (o acceso rápido de demostración) → Inicio
   → Jugar: elegir dos perfiles, serie (1, 3 o 5) y tiempo → partida → resultado y ELO
   → Torneos: llave de 4 u 8 → jugar cada cruce → campeón
   → Ranking · Estadísticas · Logros · Temas · Historial → Repetición jugada a jugada
```

## ✨ Características

| Característica | Detalle |
|---|---|
| Duelo local | Por turnos en el mismo teléfono, al mejor de 1, 3 o 5, con temporizador opcional (5, 10 o 15 s) y revancha con lados cambiados. |
| Contra la máquina | Fácil, Media o Imposible (minimax con poda alfa-beta) y pistas opcionales. |
| Torneos | De 4 u 8 perfiles con llave eliminatoria, sembrada por ELO o al azar. |
| Ranking ELO | Categorías, podio y ficha de cada perfil con su evolución y su cara a cara. |
| Historial y repetición | Todas las partidas con filtros y repetición jugada a jugada. |
| Logros y temas | 13 logros con medallas; fichas y tableros se desbloquean jugando (sin compras). |
| Estadísticas | Partidas por día, reparto de resultados y duración media. |
| Cuentas locales | Registro e inicio de sesión en el teléfono, respaldo en archivo, borrado de cuenta. |
| Ajustes | Tema Claro/Oscuro/Sistema, tamaño de letra, sonidos, vibración, avisos y ayuda. |

## 🏗️ Arquitectura

```mermaid
flowchart LR
    subgraph APP["App Expo (React Native 0.88 + expo-router)"]
        UI["Pantallas app/<br/>NativeWind 4"]
        LG["Lógica pura src/lib/juego<br/>tablero, minimax, ELO, series, torneos, logros"]
        UI --> LG
    end
    UI --> DB[("SQLite local<br/>expo-sqlite")]
    LG --> DB
```

<details>
<summary>Estructura de carpetas</summary>

```text
app/                  pantallas (expo-router)
src/lib/juego/        lógica pura y probada
src/db/               SQLite: esquema, cuentas, jugadores, partidas, torneos, logros, demo
src/components/       UI reutilizable (ui/, juego/, inicio/)
assets/images/        imágenes propias, sin texto ni marcas
docs/                 capturas, credenciales de prueba, auditoría y hoja de ruta
```
</details>

## 🚀 Inicio rápido

```bash
npm install
npm run web        # versión web en http://localhost:8106
npm start          # Expo (Android/iOS con Expo Go o emulador)
```

- El modo de demostración (cuentas y partidas de ejemplo) está activo en desarrollo y en una exportación web hecha con `EXPO_PUBLIC_DEMO=1`.
- La versión web de SQLite necesita las cabeceras COOP/COEP que ya añade `metro.config.js`; si sirves una exportación estática, tu servidor debe enviarlas.
- APK local: `npm run build:apk` (EAS local).

### Credenciales de prueba

En el login, «Acceso rápido de prueba» rellena usuario y contraseña (datos de demostración locales; la contraseña de todas está en [`docs/CREDENCIALES.md`](docs/CREDENCIALES.md)).

| Usuario | Qué trae |
|---|---|
| `valeria` | 8 perfiles, partidas de una semana, un torneo terminado y otro en juego |
| `diego` | Partidas contra la máquina y una serie con temporizador |
| `nuevo` | Cuenta vacía, para ver los estados vacíos |

## 🔧 Variables de entorno

| Variable | Uso |
|---|---|
| `EXPO_PUBLIC_DEMO` | Con valor `1` activa el modo de demostración fuera de desarrollo. |

No hay `.env` versionado.

## 🧪 Pruebas

```bash
npm test                        # Jest (jest-expo)
npm run typecheck               # tsc --noEmit
npm run lint                    # expo lint
```

Última ejecución de `npm test`: **8 suites y 43 pruebas, todas pasan** (275 s en una máquina lenta). `tsc --noEmit` terminó sin errores. `npm run lint` no se ejecutó en esta revisión.

## 🔒 Seguridad

Los datos no salen del teléfono. Las cuentas son locales (sin servidor), y el acceso rápido solo existe en desarrollo o con `EXPO_PUBLIC_DEMO=1`. No hay claves ni tokens en el repositorio.

## 🚧 Lo que todavía no existe

- Partidas en línea, cuentas en la nube y sincronización entre dispositivos.
- Compras o anuncios (tampoco se planean: los temas se ganan jugando).
- Las cuentas locales no protegen los datos frente a quien tenga acceso al teléfono desbloqueado.

Más: [`docs/ROADMAP.md`](docs/ROADMAP.md) · [`docs/AUDITORIA.md`](docs/AUDITORIA.md) · [`docs/IMAGENES-CODEX.md`](docs/IMAGENES-CODEX.md).

## 🤝 Contribuir

Abre una rama, haz commits pequeños con conventional commits y ejecuta `npm test` y `npm run typecheck` antes de proponer cambios.

## 📄 Licencia

MIT (ver `package.json`).

<div align="center"><sub>Hecho por Luiss2080 · TicTacDuel</sub></div>
