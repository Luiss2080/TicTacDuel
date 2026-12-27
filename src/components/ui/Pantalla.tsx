import type { ReactElement, ReactNode } from 'react';
import { ScrollView, View, type RefreshControlProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cercaDelFinal } from '../../lib/tramos';
import { espacios } from '../../ui/tokens';
import { BarraInferior, ALTO_TOTAL_BARRA } from './BarraInferior';
import { usePantalla } from './responsive';

type Props = {
  /** La cabecera (normalmente un EncabezadoApp). */
  encabezado: ReactNode;
  children: ReactNode;
  /** Cuánto sube el contenido sobre la cabecera; igual al `solape` del EncabezadoApp. */
  solape?: number;
  refreshControl?: ReactElement<RefreshControlProps>;
  /** Zona fija abajo (por ejemplo el botón Guardar). */
  pie?: ReactNode;
  /** Si se indica, muestra la barra inferior con esa sección activa. */
  barra?: string;
  /** Se llama al acercarse al final del desplazamiento (listas largas por tramos). */
  alFinal?: () => void;
};

/** Marco común: fondo claro, cabecera de marca y contenido que se monta encima con scroll. */
export function Pantalla({ encabezado, children, solape = 30, refreshControl, pie, barra, alFinal }: Props) {
  const { bottom } = useSafeAreaInsets();
  const { tablet } = usePantalla();
  const abajo = Math.max(bottom, 10);
  const reservado = barra ? ALTO_TOTAL_BARRA + abajo + espacios.l : pie ? espacios.l : espacios.xxl + bottom;
  return (
    <View className="flex-1 bg-fondo-claro dark:bg-noche-fondo">
      {encabezado}
      {/* El margen va en una vista envolvente: en web, el ScrollView aplicaba su marginTop
          también al contenido, que quedaba recortado arriba. zIndex: las capas absolutas de
          la cabecera se pintaban encima del contenido que la solapa. */}
      <View className="flex-1 z-[1]" style={{ marginTop: -solape }}>
        <ScrollView
          className="flex-1 z-[1]"
          contentContainerClassName={`gap-[16px] ${tablet ? 'w-full max-w-[920px] self-center px-[24px]' : 'px-[16px]'}`} contentContainerStyle={{ paddingBottom: reservado }}
          refreshControl={refreshControl}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onScroll={alFinal ? (e) => cercaDelFinal(e.nativeEvent) && alFinal() : undefined}
          scrollEventThrottle={alFinal ? 250 : undefined}
        >
          {children}
        </ScrollView>
      </View>
      {pie ? (
        <View className="shadow-[0_-4px_16px_rgba(15,23,42,0.08)] z-[2] px-[20px] pt-[12px] bg-white dark:bg-noche-superficie rounded-tl-[24px] rounded-tr-[24px]" style={{ paddingBottom: bottom + espacios.m }}>
          <View className={tablet ? 'w-full max-w-[920px] self-center' : undefined}>{pie}</View>
        </View>
      ) : null}
      {barra ? (
        <View className="absolute left-0 right-0 bottom-0 z-[3] items-center" style={{ paddingBottom: abajo }} pointerEvents="box-none">
          <View className="w-full max-w-[600px]">
            <BarraInferior activa={barra} />
          </View>
        </View>
      ) : null}
    </View>
  );
}
