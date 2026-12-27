import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BarraAvance, BotonDegradado, Cargando, EncabezadoApp, Hoja, IconoMarca, Insignia, Pantalla, Pulsa, Rejilla, TituloSeccion } from '../src/components/ui';
import { useCarga } from '../src/components/useCarga';
import { listarTorneos, type Torneo } from '../src/db/torneos';
import { fechaMedia } from '../src/lib/fechas';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';

function TarjetaTorneo({ t }: { t: Torneo }) {
  const terminado = t.estado === 'terminado';
  return (
    <Pulsa onPress={() => router.push(`/torneo/${t.id}`)} accessibilityLabel={`${t.nombre}, ${t.tamano} jugadores, ${terminado ? `campeón ${t.campeon ?? ''}` : `${t.jugados} de ${t.total} cruces`}`} className="bg-white dark:bg-noche-superficie rounded-[22px] p-[14px] gap-[10px] shadow-hoja">
      <View className="flex-row items-center gap-[12px]">
        <IconoMarca icono={terminado ? 'trophy' : 'git-network'} tamano={46} variante={terminado ? 'marca' : 'suave'} />
        <View className="flex-1">
          <Text className="text-[16px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{t.nombre}</Text>
          <Text className="text-[12.5px] text-gris dark:text-noche-gris">{t.tamano} jugadores · al mejor de {t.mejor_de} · {fechaMedia(t.creado_en)}</Text>
        </View>
      </View>
      {terminado ? <Insignia texto={`Campeón: ${t.campeon ?? 'perfil borrado'}`} tono="exito" icono="ribbon" /> : (
        <View className="gap-[6px]">
          <Text className="text-[12.5px] font-negrita text-gris dark:text-noche-gris">{t.jugados} de {t.total} cruces jugados</Text>
          <BarraAvance valor={t.total ? t.jugados / t.total : 0} color={colores.secundario} />
        </View>
      )}
    </Pulsa>
  );
}

/** Torneos locales: en juego y terminados. */
export default function Torneos() {
  const { usuario } = useSesion();
  const db = useSQLiteContext();
  const { datos, error, recargar, refrescar, refrescando } = useCarga(() => listarTorneos(db, usuario?.id ?? 0));
  const enCurso = datos?.filter((t) => t.estado === 'en_curso') ?? [];
  const terminados = datos?.filter((t) => t.estado === 'terminado') ?? [];

  return (
    <Pantalla barra="torneos" refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />} encabezado={<EncabezadoApp titulo="Torneos" subtitulo="Eliminación directa de 4 u 8" />}>
      <Aparece>
        <Hoja curva className="gap-[12px]">
          <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta">Arma una llave con tus amigos</Text>
          <Text className="text-[13.5px] text-gris dark:text-noche-gris leading-[19px]">Elige 4 u 8 perfiles, la cantidad de partidas por cruce y si la llave va al azar o por ELO. Cada victoria mueve el ranking.</Text>
          <BotonDegradado texto="Nuevo torneo" icono="add-circle" onPress={() => router.push('/torneo-nuevo')} />
        </Hoja>
      </Aparece>
      {error ? (
        <Aviso titulo="No se pudieron cargar los torneos" icono="alert-circle" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !datos.length ? (
        <Aviso titulo="Todavía no hay torneos" mensaje="Cuando armes uno, su llave y su campeón quedan guardados aquí." imagen={imagenes.vacios.torneos} />
      ) : (
        <>
          {enCurso.length ? (
            <Aparece indice={1} className="gap-[12px]">
              <TituloSeccion titulo="En juego" />
              <Rejilla maximo={2} gap={10}>{enCurso.map((t) => <TarjetaTorneo key={t.id} t={t} />)}</Rejilla>
            </Aparece>
          ) : null}
          {terminados.length ? (
            <Aparece indice={2} className="gap-[12px]">
              <TituloSeccion titulo="Terminados" />
              <Rejilla maximo={2} gap={10}>{terminados.map((t) => <TarjetaTorneo key={t.id} t={t} />)}</Rejilla>
            </Aparece>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}
