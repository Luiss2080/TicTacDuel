import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { useSesion } from '../../src/auth';
import { AvatarJugador } from '../../src/components/juego/AvatarJugador';
import { FilaPartida } from '../../src/components/juego/FilaPartida';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, Contador, EncabezadoApp, GraficoDona, GraficoLinea, Hoja, Insignia, Pantalla, Rejilla, Separador, TituloSeccion } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { listarJugadores, ranking, torneosGanados } from '../../src/db/jugadores';
import { listarPartidas } from '../../src/db/partidas';
import { porcionesResultados } from '../../src/lib/estadisticas';
import { porcentaje } from '../../src/lib/format';
import { categoria } from '../../src/lib/juego/elo';
import { caraACara, medallasDe } from '../../src/lib/juego/medallas';
import { balance, evolucionElo, rachas } from '../../src/lib/juego/partida';
import { colores } from '../../src/theme';

/** Perfil de un jugador: ELO y su evolución, resultados, medallas, cara a cara y últimas partidas. */
export default function PerfilJugador() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario } = useSesion();
  const db = useSQLiteContext();
  const jugadorId = Number(id);
  const { datos, error, recargar } = useCarga(async () => {
    const u = usuario?.id ?? 0;
    const [jugadores, tabla, partidas, campeones] = await Promise.all([listarJugadores(db, u, true), ranking(db, u), listarPartidas(db, u, true), torneosGanados(db, u)]);
    const j = jugadores.find((x) => x.id === jugadorId) ?? null;
    const propias = partidas.filter((p) => p.jugador_x === jugadorId || p.jugador_o === jugadorId);
    return { j, jugadores, puesto: tabla.findIndex((f) => f.id === jugadorId) + 1, propias, campeon: campeones.get(jugadorId) ?? 0 };
  });

  const encabezado = <EncabezadoApp titulo={datos?.j?.nombre ?? 'Perfil'} subtitulo="Perfil de jugador" onAtras={volver(router)} />;
  if (error || datos?.j === null) return <Pantalla encabezado={encabezado}><Aviso titulo="No se encontró el perfil" icono="alert-circle" accion="Reintentar" onAccion={recargar} /></Pantalla>;
  if (!datos?.j) return <Pantalla encabezado={encabezado}><Cargando filas={5} /></Pantalla>;

  const { j, propias } = datos;
  const b = balance(propias, j.id);
  const r = rachas(propias, j.id);
  const elo = [1000, ...evolucionElo(propias, j.id)];
  const medallas = medallasDe(j, propias, datos.campeon);
  const rivales = caraACara(j.id, propias).slice(0, 5);
  const nombre = (rid: number) => datos.jugadores.find((x) => x.id === rid);

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja curva className="gap-[14px]">
          <View className="flex-row items-center gap-[14px]">
            <AvatarJugador icono={j.icono} color={j.color} tamano={70} />
            <View className="flex-1 gap-[4px]">
              <Contador valor={j.elo} className="text-[32px] font-extra text-tinta dark:text-noche-tinta" />
              <View className="flex-row flex-wrap gap-[6px]">
                <Insignia texto={categoria(j.elo).nombre} tono="marca" icono="diamond" />
                {datos.puesto ? <Insignia texto={`Puesto ${datos.puesto}`} tono="neutro" icono="podium" /> : <Insignia texto="Archivado" tono="neutro" icono="archive" />}
              </View>
            </View>
          </View>
          <View className="flex-row gap-[8px]">
            {[
              ['Partidas', b.total],
              ['Efectividad', porcentaje(b.efectividad)],
              ['Mejor racha', r.mejor],
            ].map(([t, v]) => (
              <View key={t} className="flex-1 items-center bg-crema dark:bg-noche-suave rounded-[16px] py-[10px]">
                <Text className="text-[18px] font-extra text-tinta dark:text-noche-tinta">{v}</Text>
                <Text className="text-[12px] font-negrita text-gris dark:text-noche-gris">{t}</Text>
              </View>
            ))}
          </View>
          {!j.archivado ? <BotonDegradado texto="Armar un duelo" icono="game-controller" onPress={() => router.push('/jugar?modo=duelo')} /> : null}
        </Hoja>
      </Aparece>

      {b.total ? (
        <Rejilla maximo={2} gap={16}>
          <Aparece indice={1} className="gap-[12px]">
            <TituloSeccion titulo="Resultados" />
            <Hoja className="items-center gap-[12px]">
              <GraficoDona porciones={porcionesResultados(b)} centro={String(b.total)} subCentro="partidas" />
              <View className="flex-row gap-[12px] flex-wrap justify-center">
                {porcionesResultados(b).map((p) => (
                  <View key={p.clave} className="flex-row items-center gap-[6px]">
                    <View className="w-[10px] h-[10px] rounded-[5px]" style={{ backgroundColor: p.color }} />
                    <Text className="text-[13px] font-negrita text-tinta dark:text-noche-tinta">{p.texto}: {p.valor}</Text>
                  </View>
                ))}
              </View>
            </Hoja>
          </Aparece>
          <Aparece indice={2} className="gap-[12px]">
            <TituloSeccion titulo="Evolución del ELO" subtitulo="Partida a partida" />
            <Hoja className="gap-[8px]">
              <GraficoLinea valores={elo} etiqueta="Evolución del ELO" />
              <Text className="text-[12.5px] text-gris dark:text-noche-gris">Empezó con 1000 · máximo {Math.max(...elo)} · mínimo {Math.min(...elo)}</Text>
            </Hoja>
          </Aparece>
        </Rejilla>
      ) : (
        <Aviso titulo="Todavía sin partidas" mensaje="Cuando juegue, aquí verás sus resultados y su ELO." icono="game-controller-outline" />
      )}

      <Aparece indice={3} className="gap-[12px]">
        <TituloSeccion titulo="Medallas" />
        <View className="flex-row flex-wrap gap-[10px]">
          {medallas.map((m) => (
            <View key={m.clave} className="flex-row items-center gap-[10px] bg-white dark:bg-noche-superficie rounded-[18px] px-[12px] py-[10px] shadow-hoja" accessibilityLabel={`${m.titulo}: ${m.detalle}`}>
              <View className="w-[38px] h-[38px] rounded-[19px] items-center justify-center" style={{ backgroundColor: m.color }}>
                <Ionicons name={m.icono as 'trophy'} size={20} color={colores.blanco} />
              </View>
              <View>
                <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">{m.titulo}</Text>
                <Text className="text-[12px] text-gris dark:text-noche-gris">{m.detalle}</Text>
              </View>
            </View>
          ))}
        </View>
      </Aparece>

      {rivales.length ? (
        <Aparece indice={4} className="gap-[12px]">
          <TituloSeccion titulo="Cara a cara" subtitulo="Victorias, empates y derrotas por rival" />
          <Hoja relleno={12} className="gap-[8px]">
            {rivales.map((x, i) => {
              const rival = nombre(x.rivalId);
              return (
                <View key={x.rivalId}>
                  {i ? <Separador /> : null}
                  <View className="flex-row items-center gap-[10px] py-[6px]">
                    <AvatarJugador icono={rival?.icono} color={rival?.color} tamano={34} />
                    <Text className="flex-1 text-[14.5px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{rival?.nombre ?? 'Perfil borrado'}</Text>
                    <Text className="text-[14px] font-extra text-exito">{x.victorias}</Text>
                    <Text className="text-[14px] font-extra text-aviso">{x.empates}</Text>
                    <Text className="text-[14px] font-extra text-peligro dark:text-[#F87171]">{x.derrotas}</Text>
                  </View>
                </View>
              );
            })}
          </Hoja>
        </Aparece>
      ) : null}

      {propias.length ? (
        <Aparece indice={5} className="gap-[12px]">
          <TituloSeccion titulo="Últimas partidas" accion="Historial" onAccion={() => router.push('/historial')} />
          <Hoja relleno={12}>
            {[...propias].reverse().slice(0, 6).map((p, i) => (
              <View key={p.id}>
                {i ? <Separador /> : null}
                <FilaPartida p={p} perfilId={j.id} />
              </View>
            ))}
          </Hoja>
        </Aparece>
      ) : null}
    </Pantalla>
  );
}
