import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { AvatarJugador } from '../src/components/juego/AvatarJugador';
import { HojaPerfil, type DatosPerfil } from '../src/components/juego/HojaPerfil';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, Hoja, Insignia, Pantalla, Pulsa, Rejilla, TituloSeccion, useDialogos } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { archivarJugador, crearJugador, editarJugador, listarJugadores, type Jugador } from '../src/db/jugadores';
import { categoria } from '../src/lib/juego/elo';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';

/** Perfiles de las personas que juegan en este teléfono: crear, editar y archivar. */
export default function Jugadores() {
  const { usuario } = useSesion();
  const { toast, opciones: abrirOpciones, confirmar } = useDialogos();
  const db = useSQLiteContext();
  const { datos, error, recargar } = useCarga(() => listarJugadores(db, usuario?.id ?? 0, true));
  const [hoja, setHoja] = useState<{ jugador: Jugador | null } | null>(null);
  const activos = datos?.filter((j) => !j.archivado) ?? [];
  const archivados = datos?.filter((j) => j.archivado) ?? [];

  async function guardar(d: DatosPerfil): Promise<string | null> {
    if (!usuario) return null;
    try {
      if (hoja?.jugador) await editarJugador(db, usuario.id, hoja.jugador.id, d);
      else await crearJugador(db, usuario.id, d);
      setHoja(null);
      toast({ texto: hoja?.jugador ? 'Perfil actualizado' : `${d.nombre.trim()} ya puede jugar`, icono: 'person-add' });
      await recargar();
      return null;
    } catch (e) {
      return e instanceof Error ? e.message : 'No se pudo guardar';
    }
  }

  async function archivar(j: Jugador, archivado: boolean) {
    if (!usuario) return;
    if (archivado && !(await confirmar({ titulo: `¿Archivar a ${j.nombre}?`, mensaje: 'Deja de aparecer en el ranking y al armar duelos. Su historial se conserva y puedes recuperarlo cuando quieras.', icono: 'archive-outline', textoAceptar: 'Archivar' }))) return;
    await archivarJugador(db, usuario.id, j.id, archivado);
    toast({ texto: archivado ? `${j.nombre} archivado` : `${j.nombre} volvió`, icono: archivado ? 'archive' : 'arrow-undo', accion: archivado ? 'Deshacer' : undefined, onAccion: archivado ? () => void archivar(j, false) : undefined });
    await recargar();
  }

  function opciones(j: Jugador) {
    abrirOpciones(
      j.nombre,
      [
        { icono: 'stats-chart', texto: 'Ver perfil y estadísticas', onPress: () => router.push(`/jugador/${j.id}`) },
        { icono: 'create', texto: 'Editar nombre, ícono y color', onPress: () => setHoja({ jugador: j }) },
        ...(j.titular ? [] : [{ icono: (j.archivado ? 'arrow-undo' : 'archive') as 'archive', texto: j.archivado ? 'Recuperar' : 'Archivar', onPress: () => void archivar(j, !j.archivado), peligro: !j.archivado }]),
      ],
      `${j.elo} puntos ELO`,
    );
  }

  const tarjeta = (j: Jugador) => (
    <Pulsa key={j.id} onPress={() => router.push(`/jugador/${j.id}`)} onLongPress={() => opciones(j)} accessibilityLabel={`${j.nombre}, ${j.elo} puntos`} accessibilityHint="Mantén presionado para más opciones" className="flex-row items-center gap-[12px] bg-white dark:bg-noche-superficie rounded-[20px] p-[12px] shadow-hoja">
      <AvatarJugador icono={j.icono} color={j.color} tamano={48} />
      <View className="flex-1 gap-[3px]">
        <Text className="text-[16px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{j.nombre}</Text>
        <View className="flex-row gap-[6px] flex-wrap">
          {j.titular ? <Insignia texto="Tú" tono="marca" icono="person" /> : null}
          <Insignia texto={`${j.elo} · ${categoria(j.elo).nombre}`} tono="neutro" icono="diamond" />
        </View>
      </View>
      <Pulsa onPress={() => opciones(j)} accessibilityLabel={`Opciones de ${j.nombre}`} className="w-[44px] h-[44px] items-center justify-center">
        <Ionicons name="ellipsis-vertical" size={20} color={colores.textoSuave} />
      </Pulsa>
    </Pulsa>
  );

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Jugadores" subtitulo="Perfiles de este teléfono" onAtras={volver(router)} acciones={<BotonRedondo icono="person-add-outline" etiqueta="Nuevo perfil" onPress={() => setHoja({ jugador: null })} />} />}>
      {error ? (
        <Aviso titulo="No se pudieron cargar los perfiles" icono="alert-circle" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={4} />
      ) : (
        <>
          <Aparece>
            <Hoja className="gap-[12px]">
              <Text className="text-[14px] text-gris dark:text-noche-gris leading-[20px]">Cada persona que juega en este teléfono tiene su perfil, con su ícono, su color y sus puntos ELO. Necesitas al menos dos para un duelo y cuatro para un torneo.</Text>
              <BotonDegradado texto="Crear perfil" icono="person-add" onPress={() => setHoja({ jugador: null })} />
            </Hoja>
          </Aparece>
          {activos.length < 2 ? <Aviso titulo="Te falta un rival" mensaje="Crea otro perfil para jugar duelos en este teléfono." imagen={imagenes.vacios.jugadores} /> : null}
          <Aparece indice={1} className="gap-[12px]">
            <TituloSeccion titulo={`Activos (${activos.length})`} />
            <Rejilla maximo={2} gap={10}>{activos.map(tarjeta)}</Rejilla>
          </Aparece>
          {archivados.length ? (
            <Aparece indice={2} className="gap-[12px]">
              <TituloSeccion titulo={`Archivados (${archivados.length})`} subtitulo="No aparecen en el ranking" />
              <Rejilla maximo={2} gap={10}>{archivados.map(tarjeta)}</Rejilla>
            </Aparece>
          ) : null}
        </>
      )}
      <HojaPerfil visible={!!hoja} editando={!!hoja?.jugador} inicial={hoja?.jugador ? { nombre: hoja.jugador.nombre, icono: hoja.jugador.icono, color: hoja.jugador.color } : null} onCerrar={() => setHoja(null)} onGuardar={guardar} />
    </Pantalla>
  );
}
