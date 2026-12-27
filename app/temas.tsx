import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { TableroJuego } from '../src/components/juego/TableroJuego';
import { Ficha } from '../src/components/juego/Ficha';
import { Text } from '../src/components/Texto';
import { Aparece, Cargando, EncabezadoApp, Hoja, Pantalla, Pulsa, Rejilla, TituloSeccion, useDialogos } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { logrosGuardados } from '../src/db/logros';
import { LOGROS } from '../src/lib/juego/logros';
import { deserializar } from '../src/lib/juego/tablero';
import { disponible, TEMAS_FICHAS, TEMAS_TABLERO, temaTablero } from '../src/lib/juego/temas';
import { usePreferencias } from '../src/preferencias';
import { colores } from '../src/theme';

const MUESTRA = deserializar('XO-OX---X');
const nombreLogro = (c: string | null) => LOGROS.find((l) => l.clave === c)?.titulo ?? '';

/** Temas de fichas y de tablero: vista previa, los bloqueados dicen qué logro piden. */
export default function Temas() {
  const { usuario } = useSesion();
  const { prefs, cambiar } = usePreferencias();
  const { toast, avisar } = useDialogos();
  const db = useSQLiteContext();
  const { datos } = useCarga(async () => (await logrosGuardados(db, usuario?.id ?? 0)).map((l) => l.clave));
  const tema = temaTablero(prefs.tablero);

  function bloqueado(logro: string | null) {
    const l = LOGROS.find((x) => x.clave === logro);
    void avisar({ titulo: 'Tema bloqueado', mensaje: l ? `Se desbloquea con el logro «${l.titulo}»: ${l.detalle.toLowerCase()}.` : undefined, icono: 'lock-closed-outline', textoAceptar: 'Entendido' });
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Temas" subtitulo="Fichas y tableros" onAtras={volver(router)} />}>
      <Aparece>
        <Hoja className="items-center gap-[10px]">
          <TableroJuego tablero={MUESTRA} tamano={220} tema={tema} fichas={prefs.fichas} bloqueado linea={[0, 4, 8]} animar={false} />
          <Text className="text-[13px] text-gris dark:text-noche-gris">Así se ve tu tablero ahora</Text>
        </Hoja>
      </Aparece>
      {!datos ? <Cargando filas={3} /> : (
        <>
          <Aparece indice={1} className="gap-[12px]">
            <TituloSeccion titulo="Fichas" />
            <Rejilla maximo={3} gap={10}>
              {TEMAS_FICHAS.map((t) => {
                const libre = disponible(t, datos);
                const elegido = prefs.fichas === t.clave;
                return (
                  <Pulsa key={t.clave} onPress={() => (libre ? void cambiar({ fichas: t.clave }).then(() => toast({ texto: `Fichas ${t.nombre}`, icono: 'color-palette' })) : bloqueado(t.logro))} accessibilityRole="radio" accessibilityState={{ selected: elegido, disabled: !libre }} accessibilityLabel={`Fichas ${t.nombre}${libre ? '' : `, bloqueadas: ${nombreLogro(t.logro)}`}`} className={`rounded-[20px] p-[12px] gap-[8px] border-[2px] bg-white dark:bg-noche-superficie ${elegido ? 'border-marca' : 'border-linea dark:border-noche-linea'}`}>
                    <View className={`flex-row gap-[8px] justify-center ${libre ? '' : 'opacity-40'}`}>
                      <Ficha ficha="X" estilo={t.clave} color={colores.fichaX} tamano={42} animar={false} />
                      <Ficha ficha="O" estilo={t.clave} color={colores.fichaO} tamano={42} animar={false} />
                    </View>
                    <View className="flex-row items-center gap-[6px]">
                      {libre ? null : <Ionicons name="lock-closed" size={14} color={colores.textoSuave} />}
                      <Text className="flex-1 text-[14.5px] font-extra text-tinta dark:text-noche-tinta">{t.nombre}</Text>
                      {elegido ? <Ionicons name="checkmark-circle" size={18} color={colores.secundario} /> : null}
                    </View>
                    <Text className="text-[12px] text-gris dark:text-noche-gris">{libre ? t.detalle : `Logro: ${nombreLogro(t.logro)}`}</Text>
                  </Pulsa>
                );
              })}
            </Rejilla>
          </Aparece>
          <Aparece indice={2} className="gap-[12px]">
            <TituloSeccion titulo="Tableros" />
            <Rejilla maximo={3} gap={10}>
              {TEMAS_TABLERO.map((t) => {
                const libre = disponible(t, datos);
                const elegido = prefs.tablero === t.clave;
                return (
                  <Pulsa key={t.clave} onPress={() => (libre ? void cambiar({ tablero: t.clave }).then(() => toast({ texto: `Tablero ${t.nombre}`, icono: 'grid' })) : bloqueado(t.logro))} accessibilityRole="radio" accessibilityState={{ selected: elegido, disabled: !libre }} accessibilityLabel={`Tablero ${t.nombre}${libre ? '' : `, bloqueado: ${nombreLogro(t.logro)}`}`} className={`rounded-[20px] p-[12px] gap-[8px] border-[2px] bg-white dark:bg-noche-superficie ${elegido ? 'border-marca' : 'border-linea dark:border-noche-linea'}`}>
                    <View className={`items-center ${libre ? '' : 'opacity-40'}`}>
                      <TableroJuego tablero={MUESTRA} tamano={110} tema={t} fichas={prefs.fichas} bloqueado animar={false} />
                    </View>
                    <View className="flex-row items-center gap-[6px]">
                      {libre ? null : <Ionicons name="lock-closed" size={14} color={colores.textoSuave} />}
                      <Text className="flex-1 text-[14.5px] font-extra text-tinta dark:text-noche-tinta">{t.nombre}</Text>
                      {elegido ? <Ionicons name="checkmark-circle" size={18} color={colores.secundario} /> : null}
                    </View>
                    {libre ? null : <Text className="text-[12px] text-gris dark:text-noche-gris">Logro: {nombreLogro(t.logro)}</Text>}
                  </Pulsa>
                );
              })}
            </Rejilla>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
