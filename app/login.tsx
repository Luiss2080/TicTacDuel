import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSesion } from '../src/auth';
import { Redes } from '../src/components/Redes';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, CuentasDemo, Hoja, ImagenAncha, TituloSeccion, useDialogos, type CuentaDemo } from '../src/components/ui';
import { bienvenidaVista } from '../src/db/extras';
import { CUENTAS_DEMO } from '../src/lib/demo';
import { ESLOGAN, colores } from '../src/theme';
import { imagenes, proporciones } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';
import { usePaleta } from '../src/components/vista';

const CUENTAS: CuentaDemo[] = CUENTAS_DEMO.map((c) => ({ etiqueta: c.etiqueta, detalle: c.detalle, icono: c.icono, usuario: c.usuario, clave: c.clave }));

/** Inicio de sesión: cabecera ilustrada con la marca, hoja con el formulario, acceso rápido de prueba y pie. */

export default function Login() {
  const { top } = useSafeAreaInsets();
  const { entrar } = useSesion();
  const { avisar } = useDialogos();
  const pal = usePaleta();
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [recordar, setRecordar] = useState(true);
  const [elegida, setElegida] = useState<string | null>(null);
  const [errores, setErrores] = useState<{ usuario?: string; clave?: string; general?: string }>({});
  const [enviando, setEnviando] = useState(false);
  const db = useSQLiteContext();

  // La primera vez en este teléfono se muestra la bienvenida guiada de 3 pasos.
  useEffect(() => {
    bienvenidaVista(db)
      .then((vista) => {
        if (!vista) router.replace('/bienvenida');
      })
      .catch(console.error);
  }, [db]);

  function elegirCuenta(c: CuentaDemo) {
    setUsuario(c.usuario);
    setClave(c.clave);
    setElegida(c.usuario);
    setErrores({});
  }

  async function enviar() {
    const nuevos: typeof errores = {};
    if (!usuario.trim()) nuevos.usuario = 'Completa este campo';
    if (!clave) nuevos.clave = 'Completa este campo';
    setErrores(nuevos);
    if (Object.keys(nuevos).length) return;
    setEnviando(true);
    const r = await entrar(usuario, clave, recordar);
    setEnviando(false);
    if (!r.ok) setErrores(r.campo === 'usuario' || r.campo === 'clave' ? { [r.campo]: r.error } : { general: r.error });
  }

  function olvide() {
    void avisar({
      titulo: '¿Olvidaste tu contraseña?',
      icono: 'key-outline',
      mensaje:
        'TicTacDuel guarda las cuentas solo en este teléfono, sin servidor, así que no hay correo para recuperarla.\n\n• Crea una cuenta nueva.\n• Si guardaste un respaldo, restáuralo desde Perfil → Respaldo de datos y recuperas tus perfiles, partidas, torneos y logros.',
      textoAceptar: 'Entendido',
    });
  }

  return (
    <KeyboardAvoidingView className="flex-1 bg-fondo-claro dark:bg-noche-fondo" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="grow" bounces={false} showsVerticalScrollIndicator={false}>
        <View className="overflow-hidden max-h-[330px]">
          <ImagenAncha source={imagenes.cabeceraLogin} proporcion={proporciones.cabeceraLogin} />
          <View className="absolute left-[20px] gap-[2px]" style={{ top: top + espacios.xl }}>
            <Image source={imagenes.logo} style={estilos.logo} accessibilityLabel="Logo de TicTacDuel" />
            <Text className="text-[32px] font-extra text-oscuro -tracking-[0.5px] mt-[8px]" style={halo} accessibilityRole="header">
              TicTac<Text className="text-marca">Duel</Text>
            </Text>
            <Text className="text-oscuro text-[13.5px] font-negrita max-w-[210px]" style={halo}>{ESLOGAN}</Text>
          </View>
        </View>

        <Aparece className="-mt-[34px] mx-[16px] z-[1]">
          <Hoja relleno={espacios.xl} className="gap-[16px]">
            <TituloSeccion titulo="Iniciar sesión" subtitulo="Entra para ver tus duelos, torneos y ranking" />
            <Campo
              etiqueta="Usuario"
              icono="person"
              placeholder="Tu usuario"
              value={usuario}
              onChangeText={(t) => {
                setUsuario(t);
                setElegida(null);
              }}
              error={errores.usuario}
              autoCapitalize="none"
              textContentType="username"
              returnKeyType="next"
            />
            <Campo
              etiqueta="Contraseña"
              icono="lock-closed"
              placeholder="Tu contraseña"
              secreto
              value={clave}
              onChangeText={(t) => {
                setClave(t);
                setElegida(null);
              }}
              error={errores.clave}
              textContentType="password"
              returnKeyType="done"
              onSubmitEditing={enviar}
            />

            <View className="flex-row items-center justify-between flex-wrap gap-[8px]">
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel="Recordarme"
                accessibilityState={{ checked: recordar }}
                onPress={() => setRecordar((v) => !v)}
                className="flex-row items-center gap-[8px] min-h-[40px]"
              >
                <View className={`w-[22px] h-[22px] rounded-[7px] border-[2px] items-center justify-center ${recordar ? 'bg-marca border-marca' : 'border-primario'}`}>{recordar ? <Ionicons name="checkmark" size={14} color={colores.blanco} /> : null}</View>
                <Text className="text-tinta dark:text-noche-tinta text-[14px] font-media">Recordarme</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={olvide} hitSlop={8} className="min-h-[40px] justify-center">
                <Text className="text-marca dark:text-noche-marca text-[14px] font-extra">¿Olvidaste tu contraseña?</Text>
              </Pressable>
            </View>

            <CuentasDemo cuentas={CUENTAS} onElegir={elegirCuenta} elegida={elegida} />

            {errores.general ? (
              <View className="flex-row gap-[8px] items-center bg-[#FEF2F2] dark:bg-[rgba(220,38,38,0.14)] rounded-campo p-[12px]" accessibilityLiveRegion="polite">
                <Ionicons name="alert-circle" size={18} color={colores.peligro} />
                <Text className="text-peligro dark:text-[#F87171] flex-1 text-[13.5px] font-negrita">{errores.general}</Text>
              </View>
            ) : null}

            <BotonDegradado texto="Iniciar sesión" icono="log-in-outline" onPress={enviar} cargando={enviando} />

            <View className="flex-row justify-center items-center gap-[6px] flex-wrap">
              <Text className="text-gris dark:text-noche-gris text-[14px]">¿Primera vez en TicTacDuel?</Text>
              <Pressable accessibilityRole="link" onPress={() => router.push('/registro')} hitSlop={8}>
                <Text className="text-marca dark:text-noche-marca text-[14px] font-extra">Crear cuenta</Text>
              </Pressable>
            </View>
          </Hoja>
        </Aparece>

        <Redes />
        <View className="flex-row gap-[6px] items-center justify-center mt-[16px] px-[16px]">
          <Ionicons name="cloud-offline-outline" size={14} color={pal.gris} />
          <Text className="text-gris dark:text-noche-gris text-[12px]">Funciona sin internet · Tus datos quedan en este teléfono</Text>
        </View>
        <ImagenAncha source={imagenes.pieLogin} proporcion={proporciones.pieLogin} className="mt-[12px] opacity-[0.95]" accessibilityIgnoresInvertColors />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Halo blanco detrás del nombre sobre la foto (NativeWind no tiene text-shadow en el teléfono). */
const halo = { textShadowColor: 'rgba(255,255,255,0.9)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 0 } } as const;

const estilos = StyleSheet.create({
  logo: { width: 68, height: 68, borderRadius: 18, borderWidth: 3, borderColor: colores.blanco },
});
