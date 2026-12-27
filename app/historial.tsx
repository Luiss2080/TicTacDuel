import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { nombreLado } from '../src/components/juego/AvatarJugador';
import { FilaPartida } from '../src/components/juego/FilaPartida';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Separador, useDialogos } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { useTramos, VerMas } from '../src/components/useTramos';
import { borrarPartida, listarPartidas, type PartidaConNombres } from '../src/db/partidas';
import { compartir, textoResultado } from '../src/lib/compartir';
import { hoyISO } from '../src/lib/format';
import { agruparPorFecha, sinTildes } from '../src/lib/historial';
import type { Modo } from '../src/lib/juego/partida';
import { jugadasDeTexto } from '../src/lib/juego/tablero';
import { usePreferencias } from '../src/preferencias';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';

type Filtro = 'todos' | Modo;
type Final = 'todos' | 'ganadas' | 'empates';

/** Historial de partidas con filtros por modo y resultado, buscador, agrupado por fecha y menú por fila. */
export default function Historial() {
  const { usuario } = useSesion();
  const { prefs } = usePreferencias();
  const { opciones, confirmar, toast } = useDialogos();
  const db = useSQLiteContext();
  const { datos, error, recargar, refrescar, refrescando } = useCarga(() => listarPartidas(db, usuario?.id ?? 0));
  const [modo, setModo] = useState<Filtro>('todos');
  const [final, setFinal] = useState<Final>('todos');
  const [busqueda, setBusqueda] = useState('');

  const lista = useMemo(() => {
    const q = sinTildes(busqueda.trim());
    return (datos ?? [])
      .filter((p) => modo === 'todos' || p.modo === modo)
      .filter((p) => final === 'todos' || (final === 'empates' ? p.resultado === 'empate' : p.resultado !== 'empate'))
      .filter((p) => !q || sinTildes(`${nombreLado(p.nombre_x)} ${nombreLado(p.nombre_o)} ${p.torneo ?? ''}`).includes(q))
      .map((p) => ({ ...p, fecha: p.creado_en }));
  }, [busqueda, datos, final, modo]);
  const { visibles, quedan, verMas } = useTramos(lista, `${modo}|${final}|${busqueda}`);
  const grupos = prefs.agruparHistorial ? agruparPorFecha(visibles, hoyISO()) : [{ titulo: '', items: visibles }];

  function menu(p: PartidaConNombres) {
    const x = nombreLado(p.nombre_x);
    const o = nombreLado(p.nombre_o);
    opciones(`${x} contra ${o}`, [
      { icono: 'play-circle', texto: 'Ver la repetición', onPress: () => router.push(`/repeticion/${p.id}`) },
      { icono: 'share-social', texto: 'Compartir el resultado', onPress: () => void compartir(textoResultado({ x, o, resultado: p.resultado, jugadas: jugadasDeTexto(p.jugadas), empieza: p.empieza, victoriasX: p.resultado === 'X' ? 1 : 0, victoriasO: p.resultado === 'O' ? 1 : 0 })) },
      ...(p.modo === 'torneo'
        ? []
        : [{ icono: 'trash' as const, texto: 'Borrar del historial', peligro: true, onPress: async () => {
            if (!usuario || !(await confirmar({ titulo: '¿Borrar la partida?', mensaje: 'Sale del historial y de las estadísticas. Los puntos ELO ya ganados no cambian.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true }))) return;
            await borrarPartida(db, usuario.id, p.id);
            toast({ texto: 'Partida borrada', icono: 'trash' });
            await recargar();
          } }]),
    ]);
  }

  return (
    <Pantalla
      alFinal={verMas}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
      encabezado={<EncabezadoApp titulo="Historial" subtitulo={datos ? `${datos.length} partidas` : 'Tus partidas'} onAtras={volver(router)} />}
    >
      <Aparece>
        <Hoja className="gap-[12px]">
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por jugador o torneo" />
          <Chips<Filtro> etiqueta="Modo" valor={modo} onCambiar={setModo} opciones={[{ valor: 'todos', texto: 'Todas' }, { valor: 'duelo', texto: 'Duelos', icono: 'people' }, { valor: 'maquina', texto: 'Máquina', icono: 'hardware-chip' }, { valor: 'torneo', texto: 'Torneos', icono: 'trophy' }]} />
          <Chips<Final> etiqueta="Resultado" valor={final} onCambiar={setFinal} opciones={[{ valor: 'todos', texto: 'Cualquiera' }, { valor: 'ganadas', texto: 'Con ganador' }, { valor: 'empates', texto: 'Empates' }]} />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={5} />
      ) : !datos.length ? (
        <Aviso titulo="Todavía no hay partidas" mensaje="Cada partida que juegues queda aquí con su repetición." imagen={imagenes.vacios.historial} accion="Jugar ahora" iconoAccion="game-controller" onAccion={() => router.push('/jugar')} />
      ) : !lista.length ? (
        <Aviso titulo="Sin resultados" mensaje="No hay partidas con ese filtro." imagen={imagenes.vacios.busqueda} accion="Quitar filtros" onAccion={() => { setModo('todos'); setFinal('todos'); setBusqueda(''); }} />
      ) : (
        <>
          {grupos.map((g, gi) => (
            <Aparece key={g.titulo || 'todo'} indice={gi + 1} className="gap-[8px]">
              {g.titulo ? <Text className="text-[13px] font-extra text-gris dark:text-noche-gris uppercase tracking-[0.6px] ml-[4px]">{g.titulo}</Text> : null}
              <Hoja relleno={12}>
                {g.items.map((p, i) => (
                  <View key={p.id}>
                    {i ? <Separador /> : null}
                    <FilaPartida p={p} onLongPress={() => menu(p)} />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          ))}
          <VerMas quedan={quedan} onPress={verMas} />
        </>
      )}
    </Pantalla>
  );
}
