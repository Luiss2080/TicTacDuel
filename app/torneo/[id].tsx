import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { useSesion } from '../../src/auth';
import { AvatarJugador } from '../../src/components/juego/AvatarJugador';
import { Llave } from '../../src/components/juego/Llave';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BarraAvance, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, Hoja, Insignia, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { borrarTorneo, crucesDe, obtenerTorneo, serieDelCruce, type FilaCruce } from '../../src/db/torneos';
import { compartir } from '../../src/lib/compartir';
import { campeon, nombreRonda, proximoCruce, type Tamano } from '../../src/lib/juego/torneo';
import { imagenes } from '../../src/ui/imagenes';

/** Detalle del torneo: avance, campeón, llave por rondas y el próximo cruce a jugar. */
export default function DetalleTorneo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario } = useSesion();
  const { avisar, confirmar, toast } = useDialogos();
  const db = useSQLiteContext();
  const { datos, error, recargar } = useCarga(async () => {
    const t = await obtenerTorneo(db, usuario?.id ?? 0, Number(id));
    return { t, cruces: t ? await crucesDe(db, t.id) : [] };
  });

  async function jugar(c: FilaCruce) {
    if (!usuario || !datos?.t) return;
    try {
      router.push(`/partida?serie=${await serieDelCruce(db, usuario.id, datos.t.id, c.ronda, c.posicion)}`);
    } catch (e) {
      void avisar({ titulo: 'No se pudo abrir el cruce', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  async function borrar() {
    if (!usuario || !datos?.t) return;
    if (!(await confirmar({ titulo: '¿Borrar el torneo?', mensaje: 'Se borran la llave y sus partidas. Los puntos ELO ya ganados no se devuelven.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true }))) return;
    await borrarTorneo(db, usuario.id, datos.t.id);
    toast({ texto: 'Torneo borrado', icono: 'trash' });
    router.replace('/torneos');
  }

  const t = datos?.t;
  const encabezado = <EncabezadoApp titulo={t?.nombre ?? 'Torneo'} subtitulo={t ? `${t.tamano} jugadores · al mejor de ${t.mejor_de}` : undefined} onAtras={volver(router)} acciones={t ? <BotonRedondo icono="trash-outline" etiqueta="Borrar torneo" onPress={() => void borrar()} /> : undefined} />;
  if (error || (datos && !t)) return <Pantalla encabezado={encabezado}><Aviso titulo="No se encontró el torneo" icono="alert-circle" accion="Reintentar" onAccion={recargar} /></Pantalla>;
  if (!t || !datos) return <Pantalla encabezado={encabezado}><Cargando filas={4} /></Pantalla>;

  const cruces = datos.cruces.map((c) => ({ ronda: c.ronda, posicion: c.posicion, a: c.jugador_a, b: c.jugador_b, ganador: c.ganador_id }));
  const proximo = proximoCruce(cruces);
  const filaProxima = proximo ? datos.cruces.find((c) => c.ronda === proximo.ronda && c.posicion === proximo.posicion) : null;
  const ganadorId = campeon(cruces);
  const ganador = datos.cruces.find((c) => c.ganador_id === ganadorId);
  const nombreCampeon = ganador ? (ganador.ganador_id === ganador.jugador_a ? ganador.nombre_a : ganador.nombre_b) : t.campeon;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        {t.estado === 'terminado' ? (
          <Hoja curva className="items-center gap-[10px]">
            <AvatarJugador icono={ganador?.ganador_id === ganador?.jugador_a ? ganador?.icono_a : ganador?.icono_b} color={ganador?.ganador_id === ganador?.jugador_a ? ganador?.color_a : ganador?.color_b} tamano={72} />
            <Insignia texto="Campeón" tono="exito" icono="trophy" />
            <Text className="text-[24px] font-extra text-tinta dark:text-noche-tinta">{nombreCampeon ?? 'Perfil borrado'}</Text>
            <BotonDegradado texto="Compartir resultado" icono="share-social" variante="contorno" onPress={() => void compartir(`TicTacDuel · ${t.nombre}\nCampeón: ${nombreCampeon}\n${t.tamano} jugadores, al mejor de ${t.mejor_de}.`)} className="self-stretch" />
          </Hoja>
        ) : (
          <Hoja curva className="gap-[12px]">
            <Text className="text-[13px] font-negrita text-gris dark:text-noche-gris">{t.jugados} de {t.total} cruces jugados</Text>
            <BarraAvance valor={t.total ? t.jugados / t.total : 0} />
            {filaProxima ? (
              <>
                <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta">Próximo: {filaProxima.nombre_a} contra {filaProxima.nombre_b}</Text>
                <Text className="text-[13px] text-gris dark:text-noche-gris">{nombreRonda(filaProxima.ronda, t.tamano as Tamano)} · {filaProxima.nombre_a} juega con X</Text>
                <BotonDegradado texto={filaProxima.serie_id ? 'Continuar el cruce' : 'Jugar el cruce'} icono="play" onPress={() => void jugar(filaProxima)} />
              </>
            ) : null}
          </Hoja>
        )}
      </Aparece>
      <Aparece indice={1} className="gap-[12px]">
        <TituloSeccion titulo="Llave" subtitulo="Desliza para ver todas las rondas" />
        <View>
          <Llave cruces={datos.cruces} tamano={t.tamano as Tamano} onJugar={(c) => void jugar(c)} terminado={t.estado === 'terminado'} />
        </View>
      </Aparece>
      {t.estado === 'terminado' ? <Aviso titulo="Torneo terminado" mensaje="Arma otro cuando quieras: la llave se guarda con todas sus partidas." imagen={imagenes.ilustraciones.trofeo} accion="Nuevo torneo" iconoAccion="add-circle" onAccion={() => router.push('/torneo-nuevo')} /> : null}
    </Pantalla>
  );
}
