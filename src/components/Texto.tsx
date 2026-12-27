import { Platform, StyleSheet, Text as TextoRN, TextInput as CampoRN, type StyleProp, type TextInputProps, type TextProps, type TextStyle } from 'react-native';

import { useVista } from './vista';

/** Tipografía base de la app (Nunito). Los pesos se piden con las clases font-media, font-negrita o font-extra. */
export const FUENTE_BASE = 'Nunito_400Regular';

/** Si la clase ya elige una familia (font-…), no se pisa con la base. */
const FAMILIA = /(^|\s)font-(nunito|media|negrita|extra)(\s|$)/;
const base = (className?: string) => (className && FAMILIA.test(className) ? null : { fontFamily: FUENTE_BASE });

/** Lee una medida en px de una clase de Tailwind (text-[15px], leading-[20px]). */
function medida(className: string | undefined, prefijo: 'text' | 'leading') {
  const m = className?.match(new RegExp(`(?:^|\\s)${prefijo}-\\[(\\d+(?:\\.\\d+)?)px\\]`));
  return m ? Number(m[1]) : undefined;
}

/** Agranda la letra (y su interlineado) según la preferencia «Tamaño de letra», venga de style o de className. */
function escalarEstilo(style: StyleProp<TextStyle>, className: string | undefined, escala: number): StyleProp<TextStyle> {
  if (escala === 1) return style;
  const plano = StyleSheet.flatten(style) || {};
  const tamano = plano.fontSize ?? medida(className, 'text') ?? 14;
  const interlineado = plano.lineHeight ?? medida(className, 'leading');
  return [style, { fontSize: Math.round(tamano * escala * 2) / 2, ...(interlineado ? { lineHeight: Math.round(interlineado * escala) } : null) }];
}

export function Text({ style, className, ...resto }: TextProps) {
  const { escala } = useVista();
  return <TextoRN {...resto} className={className} style={[base(className), escalarEstilo(style, className, escala)]} />;
}

/** En web se quita el contorno negro del navegador al enfocar: el campo en píldora ya marca el foco. */
const sinContorno = Platform.OS === 'web' ? { outlineWidth: 0 } : null;

export function TextInput({ style, className, ...resto }: TextInputProps) {
  const { escala } = useVista();
  return <CampoRN {...resto} className={className} style={[base(className), sinContorno, escalarEstilo(style, className, escala)]} />;
}
