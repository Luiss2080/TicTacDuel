import '../global.css';
import '../src/ui/nativewind';

import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, useFonts } from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { SesionProvider, useSesion } from '../src/auth';
import { DialogosProvider } from '../src/components/ui';
import { DB_NAME } from '../src/db';
import { prepararBase } from '../src/db/preparar';
import { PreferenciasProvider } from '../src/preferencias';
import { colores } from '../src/theme';
import { usePaleta } from '../src/components/vista';

function Cargando() {
  const pal = usePaleta();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: pal.fondo }}>
      <ActivityIndicator size="large" color={colores.secundario} />
    </View>
  );
}

/** Navegación con rutas protegidas: sin sesión solo se ve el acceso; con sesión, todo el juego. */
function Raiz() {
  const { cargando, usuario } = useSesion();
  const pal = usePaleta();
  if (cargando) return <Cargando />;

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: pal.fondo } }}>
      <Stack.Screen name="bienvenida" options={{ animation: 'fade' }} />
      <Stack.Protected guard={!!usuario}>
        {/* Las pestañas de la barra inferior cambian con fundido, como en CrucePass. */}
        <Stack.Screen name="index" options={{ animation: 'fade' }} />
        <Stack.Screen name="ranking" options={{ animation: 'fade' }} />
        <Stack.Screen name="jugar" options={{ animation: 'fade' }} />
        <Stack.Screen name="torneos" options={{ animation: 'fade' }} />
        <Stack.Screen name="ajustes" options={{ animation: 'fade' }} />
        <Stack.Screen name="partida" options={{ gestureEnabled: false }} />
        <Stack.Screen name="jugadores" />
        <Stack.Screen name="jugador/[id]" />
        <Stack.Screen name="torneo-nuevo" />
        <Stack.Screen name="torneo/[id]" />
        <Stack.Screen name="historial" />
        <Stack.Screen name="repeticion/[id]" />
        <Stack.Screen name="logros" />
        <Stack.Screen name="temas" />
        <Stack.Screen name="estadisticas" />
        <Stack.Screen name="notificaciones" />
        <Stack.Screen name="ayuda" />
        <Stack.Screen name="preferencias" />
        <Stack.Screen name="legal" />
        <Stack.Screen name="respaldo" />
      </Stack.Protected>
      <Stack.Protected guard={!usuario}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [fuentesListas, errorFuentes] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  // Si las fuentes fallan, se sigue con la del sistema en vez de bloquear la app.
  if (!fuentesListas && !errorFuentes) return null;

  return (
    <SQLiteProvider databaseName={DB_NAME} onInit={prepararBase}>
      <SesionProvider>
        <PreferenciasProvider>
          <DialogosProvider>
            <StatusBar style="light" />
            <Raiz />
          </DialogosProvider>
        </PreferenciasProvider>
      </SesionProvider>
    </SQLiteProvider>
  );
}
