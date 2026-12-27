/**
 * Componentes que no son de React Native pero aceptan className (NativeWind los traduce a style).
 * Se importa una vez en app/_layout.tsx, junto con global.css.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { cssInterop } from 'nativewind';
import { Animated } from 'react-native';

cssInterop(LinearGradient, { className: 'style' });
cssInterop(Animated.View, { className: 'style' });
cssInterop(Animated.Text, { className: 'style' });
cssInterop(Animated.ScrollView, { className: 'style', contentContainerClassName: 'contentContainerStyle' });
