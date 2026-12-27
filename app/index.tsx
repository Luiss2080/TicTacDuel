import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { RefreshControl } from 'react-native';

import { useSesion } from '../src/auth';
import { AvatarUsuario } from '../src/components/AvatarUsuario';
import { AccesosJuego } from '../src/components/inicio/AccesosJuego';
import { Pendientes, Podio, SinPerfiles, UltimaPartida } from '../src/components/inicio/Pendientes';
import { TarjetaPerfil } from '../src/components/inicio/TarjetaPerfil';
import { useInicio } from '../src/components/inicio/useInicio';
import { Aparece, Aviso, BotonRedondo, Cargando, EncabezadoApp, Pantalla, Pulsa, useDialogos } from '../src/components/ui';
import { useAvisos } from '../src/components/useAvisos';
import { revancha } from '../src/db/partidas';
import { saludo } from '../src/lib/fechas';
import { colores } from '../src/theme';

export default function Inicio() {
  const { usuario, salir } = useSesion();
  const { confirmar, avisar } = useDialogos();
  const { sinLeer } = useAvisos();
  const db = useSQLiteContext();
  const { datos, error, recargar, refrescar, refrescando } = useInicio(usuario?.id ?? 0);
  if (!usuario) return null;

  async function confirmarSalida() {
    if (await confirmar({ titulo: 'Cerrar sesión', mensaje: '¿Quieres salir de TicTacDuel? Tus partidas quedan guardadas en el teléfono.', icono: 'log-out-outline', textoAceptar: 'Salir' })) void salir();
  }

  async function jugarRevancha() {
    if (!datos?.ultima) return;
    try {
      router.push(`/partida?serie=${await revancha(db, usuario!.id, datos.ultima.id)}`);
    } catch (e) {
      void avisar({ titulo: 'No se pudo armar la revancha', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  return (
    <Pantalla
      barra="inicio"
      solape={36}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
      encabezado={
        <EncabezadoApp
          titulo={usuario.nombre.split(' ')[0]}
          subtitulo={`${saludo()} · listo para el duelo`}
          solape={36}
          altoMinimo={150}
          izquierda={
            <Pulsa onPress={() => router.push('/ajustes')} accessibilityLabel="Mi perfil">
              <AvatarUsuario nombre={usuario.nombre} avatar={usuario.avatar} />
            </Pulsa>
          }
          acciones={
            <>
              <BotonRedondo icono="notifications-outline" etiqueta="Avisos" contador={sinLeer || undefined} onPress={() => router.push('/notificaciones')} />
              <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={confirmarSalida} />
            </>
          }
        />
      }
    >
      {error ? (
        <Aviso titulo="No se pudo cargar el inicio" mensaje="Revisa el espacio del teléfono e intenta de nuevo." icono="alert-circle" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={5} />
      ) : (
        <>
          <Aparece>
            <TarjetaPerfil d={datos} />
          </Aparece>
          <Aparece indice={1}>
            <AccesosJuego revancha={datos.ultima ? () => void jugarRevancha() : null} />
          </Aparece>
          {datos.perfiles < 2 ? (
            <Aparece indice={2}>
              <SinPerfiles />
            </Aparece>
          ) : null}
          <Aparece indice={3}>
            <Pendientes d={datos} />
          </Aparece>
          <Aparece indice={4}>
            <Podio d={datos} />
          </Aparece>
          <Aparece indice={5}>
            <UltimaPartida d={datos} />
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
