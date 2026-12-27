import { useState } from 'react';
import { Image, View, type ImageProps, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';

type Props = Omit<ImageProps, 'source' | 'style'> & {
  source: ImageSourcePropType;
  /** Ancho ÷ alto de la imagen (por ejemplo 1536 / 977). */
  proporcion: number;
  style?: StyleProp<ViewStyle>;
  className?: string;
};

/**
 * Imagen a todo el ancho del contenedor con la proporción indicada. Mide el ancho con onLayout:
 * en Android, dentro de un ScrollView, `width: '100%'` + `aspectRatio` se ignora.
 */
export function ImagenAncha({ source, proporcion, style, className, resizeMode = 'cover', ...resto }: Props) {
  const [ancho, setAncho] = useState(0);
  return (
    <View className={`w-full ${className ?? ''}`} style={style} onLayout={(e) => setAncho(Math.round(e.nativeEvent.layout.width))}>
      {ancho > 0 ? (
        <Image source={source} resizeMode={resizeMode} style={{ width: ancho, height: Math.round(ancho / proporcion) }} accessibilityIgnoresInvertColors {...resto} />
      ) : (
        <View style={{ aspectRatio: proporcion }} />
      )}
    </View>
  );
}
