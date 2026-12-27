import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BarraAvance, BotonDegradado, Cargando, Contador, EncabezadoApp, Hoja, Insignia, Pantalla, Rejilla, TituloSeccion } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { logrosGuardados, resumenDeCuenta, sincronizarLogros } from '../src/db/logros';
import { fechaMedia } from '../src/lib/fechas';
import { avanceLogro, LOGROS } from '../src/lib/juego/logros';
import { TEMAS_FICHAS, TEMAS_TABLERO } from '../src/lib/juego/temas';
import { colores } from '../src/theme';

const premio = (clave: string) => [...TEMAS_FICHAS.map((t) => ({ ...t, tipo: 'Fichas' })), ...TEMAS_TABLERO.map((t) => ({ ...t, tipo: 'Tablero' }))].find((t) => t.logro === clave);

/** Logros de la cuenta con su avance, fecha y el tema que desbloquea cada uno. */
export default function Logros() {
  const { usuario } = useSesion();
  const db = useSQLiteContext();
  const { datos, error, recargar } = useCarga(async () => {
    const u = usuario?.id ?? 0;
    await sincronizarLogros(db, u);
    const [guardados, resumen] = await Promise.all([logrosGuardados(db, u), resumenDeCuenta(db, u)]);
    return { guardados: new Map(guardados.map((g) => [g.clave, g.desbloqueado_en])), resumen };
  });
  const hechos = datos ? LOGROS.filter((l) => datos.guardados.has(l.clave)).length : 0;

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Logros" subtitulo="Medallas de tu cuenta" onAtras={volver(router)} />}>
      {error ? (
        <Aviso titulo="No se pudieron cargar los logros" icono="alert-circle" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={5} />
      ) : (
        <>
          <Aparece>
            <Hoja curva className="gap-[10px]">
              <View className="flex-row items-end gap-[6px]">
                <Contador valor={hechos} className="text-[36px] font-extra text-tinta dark:text-noche-tinta" />
                <Text className="text-[16px] font-extra text-gris dark:text-noche-gris mb-[6px]">de {LOGROS.length} logros</Text>
              </View>
              <BarraAvance valor={hechos / LOGROS.length} />
              <Text className="text-[13px] text-gris dark:text-noche-gris leading-[18px]">Varios logros desbloquean fichas y tableros nuevos. Todo se gana jugando: no hay compras.</Text>
              <BotonDegradado texto="Ver temas" icono="color-palette" variante="contorno" onPress={() => router.push('/temas')} />
            </Hoja>
          </Aparece>
          <Aparece indice={1} className="gap-[12px]">
            <TituloSeccion titulo="Todos los logros" />
            <Rejilla maximo={2} gap={10}>
              {LOGROS.map((l) => {
                const fecha = datos.guardados.get(l.clave);
                const avance = avanceLogro(l, datos.resumen);
                const p = premio(l.clave);
                return (
                  <View key={l.clave} className={`rounded-[20px] p-[14px] gap-[8px] bg-white dark:bg-noche-superficie shadow-hoja ${fecha ? '' : 'opacity-[0.85]'}`} accessible accessibilityLabel={`${l.titulo}: ${l.detalle}. ${fecha ? 'Desbloqueado' : `Avance ${Math.round(avance * 100)} por ciento`}`}>
                    <View className="flex-row items-center gap-[12px]">
                      <View className="w-[46px] h-[46px] rounded-[23px] items-center justify-center" style={{ backgroundColor: fecha ? colores.dorado : '#CBD5E1' }}>
                        <Ionicons name={(fecha ? l.icono : 'lock-closed') as 'flag'} size={22} color={colores.blanco} />
                      </View>
                      <View className="flex-1">
                        <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta">{l.titulo}</Text>
                        <Text className="text-[12.5px] text-gris dark:text-noche-gris">{l.detalle}</Text>
                      </View>
                    </View>
                    {fecha ? <Insignia texto={`Desbloqueado el ${fechaMedia(fecha)}`} tono="exito" icono="checkmark-circle" /> : <BarraAvance valor={avance} color={colores.primario} />}
                    {p ? <Text className="text-[12.5px] font-negrita text-marca dark:text-noche-marca">Premio: {p.tipo.toLowerCase()} {p.nombre}</Text> : null}
                  </View>
                );
              })}
            </Rejilla>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
