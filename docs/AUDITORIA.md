# Auditoría de TicTacDuel 2.0 (React Native)

## Cumplimiento de documentos

| Documento / pedido | Requisito | Estado | Dónde |
|---|---|---|---|
| Legacy (Java) | Tablero 3x3, X empieza, turnos alternos | Cumple | `src/lib/juego/tablero.ts`, `app/partida.tsx` |
| Legacy | Detecta las 8 líneas ganadoras y el empate con tablero lleno | Cumple (con pruebas) | `tablero.ts`, `juego.test.ts` |
| Legacy | Marcador de sesión (victorias X, O y empates) | Cumple, ahora por serie y guardado | `Marcador.tsx`, `db/partidas.ts` |
| Legacy | Reiniciar / nueva partida | Cumple (siguiente partida, revancha) | `usePartida.ts` |
| Legacy | Formato de tablero de 9 caracteres | Cumple (`serializar`/`deserializar`) | `tablero.ts` |
| Pedido | Cuentas con login estilo CrucePass y acceso rápido de prueba | Cumple | `app/login.tsx`, `lib/demo.ts` |
| Pedido | Perfiles con avatar e íconos | Cumple (16 íconos, 10 colores, foto de cuenta) | `jugadores.tsx`, `HojaPerfil.tsx` |
| Pedido | Duelo local por turnos con temporizador opcional | Cumple (5/10/15 s; al agotarse juega al azar) | `jugar.tsx`, `usePartida.ts` |
| Pedido | Mejor de 3/5 y revancha | Cumple (desempates si hay empates, lados cambiados en la revancha) | `serie.ts`, `db/partidas.ts` |
| Pedido | Contra la máquina fácil/media/imposible (minimax) | Cumple (alfa-beta, Imposible nunca pierde: probado) | `minimax.ts`, `juego.test.ts` |
| Pedido | Torneos locales de 4 u 8 con llave | Cumple (sembrado por ELO o al azar, muerte súbita) | `torneo.ts`, `app/torneo/[id].tsx` |
| Pedido | Ranking tipo ELO | Cumple (K=32/24, piso 100, máquina con ELO fijo) | `elo.ts`, `app/ranking.tsx` |
| Pedido | Historial con repetición jugada a jugada | Cumple | `historial.tsx`, `repeticion/[id].tsx` |
| Pedido | Logros y medallas | Cumple (13 logros, medallas por perfil) | `logros.ts`, `medallas.ts`, `app/logros.tsx` |
| Pedido | Temas de fichas y tableros desbloqueables, sin pagos | Cumple (5 + 5) | `temas.ts`, `app/temas.tsx` |
| Pedido | Sonidos y vibración desactivables | Cumple | `efectos.ts`, `useEfectos.ts`, `preferencias.tsx` |
| Pedido | Animaciones de jugada y línea ganadora | Cumple, respetan «reducir movimiento» | `Ficha.tsx`, `TableroJuego.tsx` |
| Pedido | Estadísticas con gráficos | Cumple (por día, dona, mapa de aperturas, barras por nivel) | `app/estadisticas.tsx` |
| Pedido | Compartir resultado | Cumple (texto con tablero) | `compartir.ts` |
| Pedido | Pruebas de la lógica (ganador, empate, minimax, ELO) | Cumple | `src/lib/__tests__/` |
| BRIEF6/3/4 | Hoja blanca primero, radios 24/18/999, campos píldora, botones degradados | Cumple | `src/components/ui/` |
| BRIEF6 | Diálogos propios (nunca `Alert.alert`) y estados vacíos ilustrados | Cumple | `Dialogos`, `assets/images/vacios/` |
| BRIEF6 | Redes con íconos reales y diálogo «Muy pronto» | Cumple | `Redes.tsx` |
| BRIEF6 | Cambiar contraseña, olvidaste tu contraseña, términos, acerca de, ayuda, avisos | Cumple | `ajustes.tsx`, `login.tsx`, `legal.tsx`, `ayuda.tsx`, `notificaciones.tsx` |
| BRIEF6 | Preferencias Claro/Oscuro/Sistema y tamaño de letra; tema oscuro real en web | Cumple | `preferencias.tsx` |
| BRIEF6 | Cerrar sesión, borrar cuenta, respaldo con document-picker | Cumple | `ajustes.tsx`, `BorrarCuenta.tsx`, `respaldo.tsx` |
| BRIEF6 | Límite de intentos de ingreso | Cumple (5 fallos, 30 s) | `src/auth.tsx` |
| BRIEF6 | Responsive 412×915 y 820×1180 | Cumple | `docs/capturas/` |
| BRIEF6 | Sin emojis, textos en tú, archivos ≤300 líneas, Tailwind | Cumple (revisado con script) | todo `app/` y `src/` |
| BRIEF9 | Fechas locales con `hoyISO()` | Cumple | `src/lib/format.ts` |
| BRIEF5 | «Error conocido» de SQLiteProvider: `onInit` estable | Cumple (`prepararBase` es función de módulo) | `app/_layout.tsx` |

## Hallazgos y arreglos de la pasada final
- La línea ganadora animada pasaba props nativas al SVG de la web (aviso en consola): ahora se anima un número.
- Al reabrir una serie terminada se veía un tablero vacío: ahora muestra el tablero final, revancha y repetición.
- La llave del torneo desalineaba los títulos de ronda: el título queda arriba y los cruces se reparten debajo.
- La demo era casi toda empates (personas simuladas jugando perfecto): ahora se equivocan a veces.
- Los accesos del inicio iban de a uno en el teléfono: ahora van de a dos (y de a cuatro en la tablet).
- Se quitaron los mensajes de soporte heredados de la referencia: no tenían a quién llegar en una app sin servidor.
