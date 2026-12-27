import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { AvatarJugador } from '../src/components/juego/AvatarJugador';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, Hoja, Insignia, Pantalla, Pulsa, Separador, TituloSeccion } from '../src/components/ui';
import { useCarga } from '../src/components/useCarga';
import { ranking, type FilaRanking } from '../src/db/jugadores';
import { porcentaje } from '../src/lib/format';
import { categoria } from '../src/lib/juego/elo';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';

type Orden = 'elo' | 'victorias' | 'efectividad';
const efectividad = (f: FilaRanking) => (f.partidas ? f.victorias / f.partidas : 0);
const PODIO = [
  { color: '#F59E0B', alto: 96 },
  { color: '#94A3B8', alto: 76 },
  { color: '#B45309', alto: 60 },
];

/** Ranking local por puntos ELO, victorias o efectividad, con podio de los tres primeros. */
export default function Ranking() {
  const { usuario } = useSesion();
  const db = useSQLiteContext();
  const [orden, setOrden] = useState<Orden>('elo');
  const { datos, error, recargar, refrescar, refrescando } = useCarga(() => ranking(db, usuario?.id ?? 0));
  const lista = [...(datos ?? [])].sort((a, b) => (orden === 'victorias' ? b.victorias - a.victorias : orden === 'efectividad' ? efectividad(b) - efectividad(a) : 0) || b.elo - a.elo);
  const valor = (f: FilaRanking) => (orden === 'victorias' ? `${f.victorias} V` : orden === 'efectividad' ? porcentaje(efectividad(f)) : String(f.elo));
  const podio = [lista[1], lista[0], lista[2]];

  return (
    <Pantalla
      barra="ranking"
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
      encabezado={<EncabezadoApp titulo="Ranking" subtitulo="Puntos tipo ELO de este teléfono" acciones={<BotonRedondo icono="people-outline" etiqueta="Jugadores" onPress={() => router.push('/jugadores')} />} />}
    >
      {error ? (
        <Aviso titulo="No se pudo cargar el ranking" icono="alert-circle" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={5} />
      ) : lista.length < 2 ? (
        <Aviso titulo="El ranking necesita rivales" mensaje="Crea perfiles para las personas que juegan contigo y empiecen a sumar puntos." imagen={imagenes.vacios.ranking} accion="Crear perfiles" iconoAccion="person-add" onAccion={() => router.push('/jugadores')} />
      ) : (
        <>
          <Aparece>
            <Hoja className="gap-[16px]">
              <Chips<Orden> etiqueta="Ordenar por" valor={orden} onCambiar={setOrden} opciones={[{ valor: 'elo', texto: 'ELO', icono: 'diamond' }, { valor: 'victorias', texto: 'Victorias', icono: 'trophy' }, { valor: 'efectividad', texto: 'Efectividad', icono: 'analytics' }]} />
              <View className="flex-row items-end justify-center gap-[10px]">
                {podio.map((f, i) => {
                  if (!f) return <View key={i} className="flex-1" />;
                  const puesto = i === 1 ? 0 : i === 0 ? 1 : 2;
                  return (
                    <Pulsa key={f.id} onPress={() => router.push(`/jugador/${f.id}`)} accessibilityLabel={`Puesto ${puesto + 1}: ${f.nombre}, ${valor(f)}`} className="flex-1 items-center gap-[6px] max-w-[140px]">
                      <AvatarJugador icono={f.icono} color={f.color} tamano={puesto === 0 ? 62 : 50} />
                      <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{f.nombre}</Text>
                      <View className="w-full rounded-t-[16px] items-center pt-[8px]" style={{ height: PODIO[puesto].alto, backgroundColor: PODIO[puesto].color }}>
                        <Text className="text-white text-[22px] font-extra">{puesto + 1}</Text>
                        <Text className="text-white text-[12.5px] font-extra">{valor(f)}</Text>
                      </View>
                    </Pulsa>
                  );
                })}
              </View>
            </Hoja>
          </Aparece>
          <Aparece indice={1} className="gap-[12px]">
            <TituloSeccion titulo="Tabla completa" subtitulo="Toca un perfil para ver sus estadísticas" />
            <Hoja relleno={12}>
              {lista.map((f, i) => (
                <View key={f.id}>
                  {i ? <Separador /> : null}
                  <Pulsa onPress={() => router.push(`/jugador/${f.id}`)} accessibilityLabel={`Puesto ${i + 1}: ${f.nombre}, ${f.elo} puntos, ${f.victorias} victorias de ${f.partidas}`} className="flex-row items-center gap-[12px] py-[8px] min-h-[58px]">
                    <Text className="w-[26px] text-center text-[15px] font-extra text-gris dark:text-noche-gris">{i + 1}</Text>
                    <AvatarJugador icono={f.icono} color={f.color} tamano={40} />
                    <View className="flex-1 gap-[3px]">
                      <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{f.nombre}{f.titular ? ' (tú)' : ''}</Text>
                      <View className="flex-row gap-[6px] flex-wrap">
                        <Insignia texto={categoria(f.elo).nombre} tono="neutro" />
                        <Text className="text-[12.5px] text-gris dark:text-noche-gris">{f.victorias} V · {f.empates} E · {f.partidas - f.victorias - f.empates} D</Text>
                      </View>
                    </View>
                    <Text className="text-[17px] font-extra text-marca dark:text-noche-marca">{valor(f)}</Text>
                  </Pulsa>
                </View>
              ))}
            </Hoja>
            <Text className="text-[12.5px] text-gris dark:text-noche-gris text-center px-[16px] leading-[18px]">Las partidas contra la máquina también mueven el ELO: 800 en Fácil, 1100 en Media y 1500 en Imposible.</Text>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
