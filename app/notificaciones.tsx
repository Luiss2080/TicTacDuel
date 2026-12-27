import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Cargando, Chips, DeslizarFila, EncabezadoApp, Hoja, Pantalla, Pulsa, Rejilla, useDialogos } from '../src/components/ui';
import { useAvisos } from '../src/components/useAvisos';
import { volver } from '../src/components/useCarga';
import { archivarAviso, marcarAviso, marcarTodosLeidos, type FilaAviso } from '../src/db/extras';
import { TIPOS_AVISO, type TipoAviso } from '../src/lib/avisos';
import { cuando } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { agruparPorFecha } from '../src/lib/historial';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios, fuentes } from '../src/ui/tokens';
import { usePaleta } from '../src/components/vista';

type Filtro = 'todos' | 'sin_leer' | TipoAviso;

const TONOS = {
  peligro: ['#FEE2E2', colores.peligro],
  aviso: ['#FEF3C7', colores.aviso],
  exito: ['#DCFCE7', colores.exito],
  marca: [colores.crema, colores.secundario],
} as const;

/** En el tema oscuro el círculo del ícono es translúcido y el ícono más claro. */
const TONOS_OSCURO: Record<keyof typeof TONOS, readonly [string, string]> = {
  peligro: ['rgba(220,38,38,0.18)', '#FCA5A5'],
  aviso: ['rgba(217,119,6,0.18)', '#FCD34D'],
  exito: ['rgba(22,163,74,0.18)', '#86EFAC'],
  marca: ['rgba(244,63,94,0.18)', '#C4B5FD'],
};

/** Avisos de la cuenta: leídos y sin leer, marcar todos, deslizar para archivar con «Deshacer». */
export default function Notificaciones() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { toast, opciones } = useDialogos();
  const pal = usePaleta();
  const { datos, error, recargar, refrescar, refrescando, sinLeer } = useAvisos();
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const hoy = hoyISO();
  const uid = usuario?.id ?? 0;

  const lista = (datos ?? []).filter((a) =>
    filtro === 'todos' ? true : filtro === 'sin_leer' ? !a.leido_en : a.tipo === filtro,
  );
  const grupos = agruparPorFecha(
    lista.map((a) => ({ ...a, fecha: a.creado_en.slice(0, 10) })),
    hoy,
  );
  const tipos = [...new Set((datos ?? []).map((a) => a.tipo as TipoAviso))].filter(
    (t) => t in TIPOS_AVISO,
  );

  async function abrir(a: FilaAviso) {
    if (!a.leido_en) await marcarAviso(db, uid, a.id, true);
    if (a.ruta) router.push(a.ruta as Href);
    else void recargar();
  }

  async function alternarLeido(a: FilaAviso) {
    await marcarAviso(db, uid, a.id, !a.leido_en);
    void recargar();
  }

  async function archivar(a: FilaAviso) {
    await archivarAviso(db, uid, a.id, true);
    void recargar();
    toast({
      texto: 'Aviso archivado',
      icono: 'archive',
      accion: 'Deshacer',
      onAccion: () => {
        void archivarAviso(db, uid, a.id, false).then(recargar);
      },
    });
  }

  async function leerTodos() {
    const n = await marcarTodosLeidos(db, uid);
    void recargar();
    toast({
      texto: n
        ? `${n} ${n === 1 ? 'aviso marcado' : 'avisos marcados'} como leídos`
        : 'No había avisos sin leer',
      icono: 'checkmark-done',
    });
  }

  const menu = (a: FilaAviso) =>
    opciones(a.titulo, [
      ...(a.ruta
        ? [{ icono: 'open-outline' as const, texto: 'Abrir', onPress: () => void abrir(a) }]
        : []),
      {
        icono: a.leido_en ? ('mail-unread' as const) : ('mail-open' as const),
        texto: a.leido_en ? 'Marcar como no leído' : 'Marcar como leído',
        onPress: () => void alternarLeido(a),
      },
      {
        icono: 'archive' as const,
        texto: 'Archivar',
        detalle: 'Se puede deshacer',
        onPress: () => void archivar(a),
      },
    ]);

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Avisos"
          subtitulo={datos ? (sinLeer ? `${sinLeer} sin leer` : 'Todo leído') : 'Cargando…'}
          onAtras={volver(router)}
          acciones={
            <BotonRedondo
              icono="checkmark-done"
              etiqueta="Marcar todos como leídos"
              onPress={leerTodos}
            />
          }
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={refrescar}
          tintColor={colores.secundario}
        />
      }
    >
      {datos && datos.length ? (
        <Aparece>
          <Hoja>
            <Chips<Filtro>
              etiqueta="Filtrar avisos"
              valor={filtro}
              onCambiar={setFiltro}
              opciones={[
                { valor: 'todos', texto: 'Todos', contador: datos.length },
                { valor: 'sin_leer', texto: 'Sin leer', contador: sinLeer },
                ...tipos.map((t) => ({
                  valor: t,
                  texto: TIPOS_AVISO[t].texto,
                  icono: TIPOS_AVISO[t].icono as keyof typeof Ionicons.glyphMap,
                })),
              ]}
            />
          </Hoja>
        </Aparece>
      ) : null}

      {error ? (
        <Aviso
          titulo="No se pudo cargar"
          mensaje="Intenta de nuevo."
          icono="alert-circle-outline"
          accion="Reintentar"
          onAccion={recargar}
        />
      ) : !datos ? (
        <Cargando filas={4} />
      ) : lista.length === 0 ? (
        <Aviso
          titulo={datos.length ? 'Nada con ese filtro' : 'Sin avisos por ahora'}
          mensaje={
            datos.length
              ? 'Prueba con «Todos».'
              : 'Cuando desbloquees un logro, dejes una serie a medias o un torneo espere su próximo cruce, te avisamos aquí.'
          }
          imagen={imagenes.vacios.notificaciones}
          accion={datos.length ? 'Ver todos' : undefined}
          onAccion={() => setFiltro('todos')}
        />
      ) : (
        grupos.map((g, gi) => (
          <View key={g.titulo} className="gap-[8px]">
            <Text className="text-[13px] font-extra text-gris dark:text-noche-gris uppercase tracking-[0.6px] mt-[4px] ml-[4px]">{g.titulo}</Text>
            <Rejilla gap={espacios.s}>
              {g.items.map((a, i) => {
                const t = TIPOS_AVISO[a.tipo as TipoAviso] ?? TIPOS_AVISO.logro;
                const [fondo, color] = (pal.oscuro ? TONOS_OSCURO : TONOS)[t.tono];
                return (
                  <Aparece key={a.id} indice={gi * 2 + i}>
                    <DeslizarFila
                      acciones={[
                        {
                          texto: a.leido_en ? 'No leído' : 'Leído',
                          icono: a.leido_en ? 'mail-unread' : 'mail-open',
                          color: colores.secundario,
                          onPress: () => void alternarLeido(a),
                        },
                        {
                          texto: 'Archivar',
                          icono: 'archive',
                          color: colores.oscuro,
                          onPress: () => void archivar(a),
                        },
                      ]}
                    >
                      <Pulsa
                        onPress={() => void abrir(a)}
                        onLongPress={() => menu(a)}
                        accessibilityLabel={`${a.leido_en ? '' : 'Sin leer. '}${a.titulo}. ${a.mensaje}`}
                        accessibilityHint="Mantén presionado para más opciones"
                        className={`flex-row items-start gap-[12px] bg-white dark:bg-noche-superficie rounded-tarjeta p-[16px] pr-[36px] shadow-hoja ${!a.leido_en ? 'border-[1.5px] border-claro dark:border-noche-borde' : ''}`}
                      >
                        <View className="w-[46px] h-[46px] rounded-[15px] items-center justify-center" style={{ backgroundColor: fondo }}>
                          <Ionicons
                            name={t.icono as keyof typeof Ionicons.glyphMap}
                            size={22}
                            color={color}
                          />
                        </View>
                        <View className="flex-1 gap-[2px]">
                          <Text
                            className="text-[15px] font-extra text-tinta dark:text-noche-tinta" style={a.leido_en && { fontFamily: fuentes.negrita }}
                            numberOfLines={2}
                          >
                            {a.titulo}
                          </Text>
                          <Text className="text-[13.5px] text-gris dark:text-noche-gris leading-[19px]" numberOfLines={3}>
                            {a.mensaje}
                          </Text>
                          <Text className="text-[12px] text-marca dark:text-noche-marca font-negrita mt-[2px]">{cuando(a.creado_en.slice(0, 10), hoy)}</Text>
                        </View>
                        {!a.leido_en ? (
                          <View className="w-[10px] h-[10px] rounded-[5px] bg-primario mt-[6px]" accessibilityElementsHidden />
                        ) : null}
                      </Pulsa>
                      {/* Fuera de la fila: un botón no puede contener otro. */}
                      <Pulsa
                        onPress={() => menu(a)}
                        accessibilityLabel={`Opciones de ${a.titulo}`}
                        hitSlop={10}
                        className="absolute bottom-[12px] right-[10px] p-[4px]"
                      >
                        <Ionicons name="ellipsis-vertical" size={18} color={pal.gris} />
                      </Pulsa>
                    </DeslizarFila>
                  </Aparece>
                );
              })}
            </Rejilla>
          </View>
        ))
      )}
      {datos && datos.length ? (
        <Text className="text-center text-[12.5px] text-gris dark:text-noche-gris">Desliza un aviso a la izquierda para archivarlo.</Text>
      ) : null}
    </Pantalla>
  );
}
