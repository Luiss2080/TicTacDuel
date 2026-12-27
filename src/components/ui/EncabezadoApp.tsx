import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Pressable, View, type ImageSourcePropType } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colores } from '../../theme';
import { imagenes } from '../../ui/imagenes';
import { degradados, espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { FondoDegradado } from './FondoDegradado';
import { ImagenFondo } from './ImagenFondo';

type BotonRedondoProps = {
  icono: keyof typeof Ionicons.glyphMap;
  etiqueta: string;
  onPress: () => void;
  /** Número para el globito rojo. */
  contador?: number;
};

/** Botón circular oscuro translúcido para la cabecera. */
export function BotonRedondo({ icono, etiqueta, onPress, contador }: BotonRedondoProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={contador ? `${etiqueta}, ${contador} pendientes` : etiqueta}
      onPress={onPress}
      hitSlop={6}
      className="w-[46px] h-[46px] rounded-[23px] bg-[rgba(15,23,42,0.55)] border border-[rgba(255,255,255,0.25)] items-center justify-center active:opacity-80"
    >
      <Ionicons name={icono} size={22} color={colores.blanco} />
      {contador ? (
        <View className="absolute -top-[2px] -right-[2px] min-w-[18px] h-[18px] rounded-[9px] px-[4px] bg-peligro items-center justify-center border-[2px] border-white">
          <Text className="text-white text-[10px] font-extra">{contador > 9 ? '9+' : contador}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

type Props = {
  titulo: string;
  subtitulo?: string;
  /** Imagen de fondo; por defecto la cabecera del mercado. */
  imagen?: ImageSourcePropType;
  /** Elemento a la izquierda del título, por ejemplo el avatar. */
  izquierda?: ReactNode;
  /** Botones redondos a la derecha. */
  acciones?: ReactNode;
  onAtras?: () => void;
  /** Contenido extra debajo del título. */
  children?: ReactNode;
  /** Espacio que deja abajo para que la hoja se monte encima. */
  solape?: number;
  /** Alto mínimo del área de la imagen (sin contar la barra de estado). */
  altoMinimo?: number;
};

/** Cabecera de marca: foto del mercado con velo degradado, título blanco y botones redondos. */
/** Sombra del texto blanco sobre la foto (NativeWind no tiene text-shadow en el teléfono). */
const SOMBRA_TEXTO = { textShadowColor: 'rgba(0,0,0,0.35)', textShadowRadius: 6 } as const;

export function EncabezadoApp({ titulo, subtitulo, imagen = imagenes.cabeceraInicio, izquierda, acciones, onAtras, children, solape = 30, altoMinimo = 120 }: Props) {
  const { top } = useSafeAreaInsets();
  return (
    <View className="px-[20px] overflow-hidden bg-marca" style={{ paddingTop: top + espacios.m, paddingBottom: solape + espacios.l, minHeight: top + altoMinimo + solape }}>
      <FondoDegradado colores={degradados.boton} />
      <ImagenFondo source={imagen} />
      <FondoDegradado colores={degradados.velo} direccion="vertical" />
      <View className="flex-row items-center w-full max-w-[920px] self-center">
        {onAtras ? <BotonRedondo icono="chevron-back" etiqueta="Volver" onPress={onAtras} /> : null}
        {izquierda}
        <View className="flex-1 mx-[12px]">
          {subtitulo && izquierda ? (
            <Text className="text-[rgba(255,255,255,0.9)] text-[14px] font-negrita mt-[2px]" style={SOMBRA_TEXTO} numberOfLines={1}>
              {subtitulo}
            </Text>
          ) : null}
          <Text accessibilityRole="header" className={`text-white font-extra ${izquierda ? 'text-[28px]' : 'text-[22px]'}`} style={SOMBRA_TEXTO} numberOfLines={1}>
            {titulo}
          </Text>
          {subtitulo && !izquierda ? (
            <Text className="text-[rgba(255,255,255,0.9)] text-[14px] font-negrita mt-[2px]" style={SOMBRA_TEXTO} numberOfLines={1}>
              {subtitulo}
            </Text>
          ) : null}
        </View>
        {acciones ? <View className="flex-row gap-[8px]">{acciones}</View> : null}
      </View>
      {children}
    </View>
  );
}
