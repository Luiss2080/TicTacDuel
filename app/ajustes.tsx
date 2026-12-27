import Constants from 'expo-constants';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { AvatarUsuario } from '../src/components/AvatarUsuario';
import { BorrarCuenta } from '../src/components/BorrarCuenta';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, EncabezadoApp, FilaCampos, Hoja, HojaApp, Insignia, OpcionHoja, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { useAvisos } from '../src/components/useAvisos';
import { usePaleta } from '../src/components/vista';
import { COLORES_AVATAR, fotoDesdeSelector, guardarAvatarTexto, ICONOS_AVATAR, leerAvatar, type Avatar } from '../src/lib/avatar';
import { OPCIONES_TEMA, OPCIONES_TEXTO } from '../src/lib/preferencias';
import { usePreferencias } from '../src/preferencias';
import { colores } from '../src/theme';
import { CLAVE_MIN } from '../src/lib/roles';
import { espacios } from '../src/ui/tokens';

/** Perfil y ajustes: cuenta, actividad de juego, preferencias, seguridad, respaldo y ayuda. */
export default function Ajustes() {
  const { usuario, nombreRol, salir, cambiarClave, guardarPerfil, cambiarAvatar } = useSesion();
  const { avisar, confirmar, toast } = useDialogos();
  const { prefs } = usePreferencias();
  const { sinLeer } = useAvisos();
  const pal = usePaleta();
  const [hojaAvatar, setHojaAvatar] = useState<Avatar | null>(null);

  const [perfil, setPerfil] = useState<{ nombre: string; telefono: string } | null>(null);
  const [erroresPerfil, setErroresPerfil] = useState<{ nombre?: string; telefono?: string }>({});
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);

  const [hojaClave, setHojaClave] = useState(false);
  const [hojaBorrar, setHojaBorrar] = useState(false);
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetir, setRepetir] = useState('');
  const [erroresClave, setErroresClave] = useState<{ actual?: string; nueva?: string; repetir?: string }>({});
  const [guardandoClave, setGuardandoClave] = useState(false);

  async function guardarDatos() {
    if (!perfil) return;
    setGuardandoPerfil(true);
    const r = await guardarPerfil(perfil.nombre, perfil.telefono);
    setGuardandoPerfil(false);
    if (!r.ok) {
      setErroresPerfil({ [r.campo === 'telefono' ? 'telefono' : 'nombre']: r.error });
      return;
    }
    setPerfil(null);
    void avisar({ titulo: 'Guardado correctamente.', tipo: 'exito' });
  }

  async function guardarClave() {
    const e: typeof erroresClave = {};
    if (!actual) e.actual = 'Completa este campo';
    if (nueva.length < CLAVE_MIN) e.nueva = `Usa al menos ${CLAVE_MIN} caracteres`;
    if (repetir !== nueva) e.repetir = 'Las contraseñas no coinciden';
    setErroresClave(e);
    if (Object.keys(e).length) return;
    setGuardandoClave(true);
    const r = await cambiarClave(actual, nueva);
    setGuardandoClave(false);
    if (!r.ok) {
      setErroresClave({ [r.campo === 'nueva' ? 'nueva' : 'actual']: r.error });
      return;
    }
    setHojaClave(false);
    setActual('');
    setNueva('');
    setRepetir('');
    void avisar({ titulo: 'Contraseña cambiada', mensaje: 'La próxima vez entra con la contraseña nueva.', tipo: 'exito' });
  }

  async function guardarElAvatar(a: Avatar | null) {
    await cambiarAvatar(a ? guardarAvatarTexto(a) : null);
    setHojaAvatar(null);
    toast({ texto: a ? 'Avatar actualizado' : 'Volviste a tu inicial', icono: 'happy' });
  }

  /** Foto de la galería, recortada en cuadrado y comprimida; se guarda solo en este teléfono. */
  async function elegirFoto() {
    try {
      const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.5, base64: true });
      if (r.canceled || !r.assets?.[0]) return;
      const valor = fotoDesdeSelector(r.assets[0]);
      if (!valor) {
        void avisar({ titulo: 'No se pudo usar esa foto', mensaje: 'Elige una imagen JPG o PNG más liviana.', tipo: 'aviso' });
        return;
      }
      await cambiarAvatar(valor);
      setHojaAvatar(null);
      toast({ texto: 'Foto de perfil actualizada', icono: 'image' });
    } catch (e) {
      void avisar({ titulo: 'No se pudo abrir la galería', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  async function cerrarSesion() {
    const ok = await confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Tus datos quedan guardados en este teléfono.', icono: 'log-out-outline', textoAceptar: 'Cerrar sesión' });
    if (ok) await salir();
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Perfil" subtitulo="Tu cuenta y tus ajustes" />} barra="ajustes">
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-[12px]">
          <View className="flex-row items-center gap-[16px]">
            <Pulsa onPress={() => setHojaAvatar(leerAvatar(usuario?.avatar) ?? { icono: 'person', color: COLORES_AVATAR[0] })} accessibilityLabel="Cambiar avatar">
              <AvatarUsuario nombre={usuario?.nombre ?? '?'} avatar={usuario?.avatar} tamano={72} borde={false} />
              <View className="absolute -right-[2px] -bottom-[2px] w-[26px] h-[26px] rounded-[13px] bg-marca border-[2px] border-white items-center justify-center">
                <Ionicons name="pencil" size={13} color={colores.blanco} />
              </View>
            </Pulsa>
            <View className="flex-1 gap-[4px]">
              <Text className="text-[18px] font-extra text-tinta dark:text-noche-tinta">{usuario?.nombre}</Text>
              <Text className="text-gris dark:text-noche-gris text-[13.5px] leading-[19px]">
                @{usuario?.usuario}
                {usuario?.telefono ? ` · ${usuario.telefono}` : ''}
              </Text>
              <Insignia texto={nombreRol} tono="marca" icono="game-controller" />
            </View>
          </View>
          <Separador />
          <OpcionHoja
            icono="person-circle"
            texto="Editar mis datos"
            detalle="Nombre y celular"
            onPress={() => {
              setErroresPerfil({});
              setPerfil({ nombre: usuario?.nombre ?? '', telefono: usuario?.telefono ?? '' });
            }}
          />
          <OpcionHoja icono="happy" texto="Cambiar avatar" detalle="Foto, ícono o color" onPress={() => setHojaAvatar(leerAvatar(usuario?.avatar) ?? { icono: 'person', color: COLORES_AVATAR[0] })} />
        </Hoja>
      </Aparece>

      <Aparece indice={1} className="gap-[12px]">
        <TituloSeccion titulo="Tu actividad" />
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="notifications" texto="Avisos" detalle={sinLeer ? `${sinLeer} sin leer` : 'Todo leído'} onPress={() => router.push('/notificaciones')} derecha={sinLeer ? <Insignia texto={String(sinLeer)} tono="peligro" /> : undefined} />
          <Separador />
          <OpcionHoja icono="people" texto="Perfiles de jugador" detalle="Crear, editar y archivar" onPress={() => router.push('/jugadores')} />
          <Separador />
          <OpcionHoja icono="medal" texto="Logros y medallas" detalle="Lo que llevas desbloqueado" onPress={() => router.push('/logros')} />
          <Separador />
          <OpcionHoja icono="color-palette" texto="Temas" detalle="Fichas y tableros" onPress={() => router.push('/temas')} />
          <Separador />
          <OpcionHoja icono="stats-chart" texto="Estadísticas" detalle="Partidas por día, aperturas y máquina" onPress={() => router.push('/estadisticas')} />
          <Separador />
          <OpcionHoja icono="time" texto="Historial" detalle="Partidas con repetición" onPress={() => router.push('/historial')} />
          <Separador />
          <OpcionHoja icono="cloud-download" texto="Respaldo de datos" detalle="Guardar o restaurar un archivo" onPress={() => router.push('/respaldo')} />
        </Hoja>
      </Aparece>

      <Aparece indice={2} className="gap-[12px]">
        <TituloSeccion titulo="Preferencias y seguridad" />
        <Hoja relleno={espacios.m}>
          <OpcionHoja
            icono="options"
            texto="Preferencias"
            detalle={`Sonido ${prefs.sonido ? 'sí' : 'no'} · vibración ${prefs.vibracion ? 'sí' : 'no'} · letra ${OPCIONES_TEXTO.find((o) => o.valor === prefs.texto)?.texto.toLowerCase()} · tema ${OPCIONES_TEMA.find((o) => o.valor === prefs.tema)?.texto.toLowerCase()}`}
            onPress={() => router.push('/preferencias')}
          />
          <Separador />
          <OpcionHoja icono="key" texto="Cambiar contraseña" detalle={`Mínimo ${CLAVE_MIN} caracteres`} onPress={() => { setErroresClave({}); setHojaClave(true); }} />
          <Separador />
          <OpcionHoja icono="log-out" texto="Cerrar sesión" peligro onPress={cerrarSesion} />
          <Separador />
          <OpcionHoja icono="trash" texto="Borrar mi cuenta" detalle="Y tus datos de este teléfono" peligro onPress={() => setHojaBorrar(true)} />
        </Hoja>
      </Aparece>

      <Aparece indice={3} className="gap-[12px]">
        <TituloSeccion titulo="Ayuda" />
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="help-buoy" texto="Centro de ayuda" detalle="Reglas y preguntas frecuentes" onPress={() => router.push('/ayuda')} />
          <Separador />
          <OpcionHoja icono="document-text" texto="Términos y privacidad" detalle={`Acerca de · versión ${Constants.expoConfig?.version ?? ''}`} onPress={() => router.push('/legal')} />
        </Hoja>
        <Text className="text-center text-[12.5px] text-gris dark:text-noche-gris leading-[18px] px-[16px]">TicTacDuel {Constants.expoConfig?.version ?? ''} · Funciona sin internet. Los datos se guardan solo en este teléfono.</Text>
      </Aparece>

      <BorrarCuenta visible={hojaBorrar} onCerrar={() => setHojaBorrar(false)} />

      <HojaApp visible={!!hojaAvatar} titulo="Tu avatar" subtitulo="Elige una foto, o un ícono y un color" onCerrar={() => setHojaAvatar(null)}>
        {hojaAvatar ? (
          <View className="gap-[16px] pt-[12px]">
            <View className="items-center">
              <AvatarUsuario nombre={usuario?.nombre ?? '?'} avatar={guardarAvatarTexto(hojaAvatar)} tamano={84} borde={false} />
            </View>
            <View className="flex-row flex-wrap gap-[8px] justify-center" accessibilityRole="radiogroup" accessibilityLabel="Ícono">
              {ICONOS_AVATAR.map((i) => (
                <Pulsa key={i} onPress={() => setHojaAvatar({ ...hojaAvatar, icono: i })} accessibilityRole="radio" accessibilityLabel={`Ícono ${i}`} accessibilityState={{ selected: hojaAvatar.icono === i }} className="w-[52px] h-[52px] rounded-icono border-[2px] border-linea dark:border-noche-linea items-center justify-center" style={hojaAvatar.icono === i && { borderColor: hojaAvatar.color, backgroundColor: colores.crema }}>
                  <Ionicons name={i} size={24} color={hojaAvatar.icono === i ? hojaAvatar.color : pal.gris} />
                </Pulsa>
              ))}
            </View>
            <View className="flex-row flex-wrap gap-[8px] justify-center" accessibilityRole="radiogroup" accessibilityLabel="Color">
              {COLORES_AVATAR.map((c) => (
                <Pulsa key={c} onPress={() => setHojaAvatar({ ...hojaAvatar, color: c })} accessibilityRole="radio" accessibilityLabel={`Color ${c}`} accessibilityState={{ selected: hojaAvatar.color === c }} className={`w-[40px] h-[40px] rounded-[20px] items-center justify-center ${hojaAvatar.color === c ? 'shadow-[0_0_4px_rgba(0,0,0,0.3)] border-[3px] border-white' : ''}`} style={{ backgroundColor: c }}>
                  {hojaAvatar.color === c ? <Ionicons name="checkmark" size={18} color={colores.blanco} /> : null}
                </Pulsa>
              ))}
            </View>
            <BotonDegradado texto="Guardar avatar" icono="checkmark" onPress={() => void guardarElAvatar(hojaAvatar)} />
            <BotonDegradado texto="Elegir una foto" icono="image-outline" variante="contorno" onPress={() => void elegirFoto()} />
            {usuario?.avatar ? <BotonDegradado texto="Usar mi inicial" icono="text" variante="contorno" onPress={() => void guardarElAvatar(null)} /> : null}
          </View>
        ) : null}
      </HojaApp>

      <HojaApp visible={!!perfil} titulo="Mis datos" subtitulo="Tu nombre es también el de tu perfil titular" onCerrar={() => setPerfil(null)}>
        {perfil ? (
          <View className="gap-[16px] pt-[12px]">
            <FilaCampos>
              <Campo etiqueta="Nombre completo" icono="person" value={perfil.nombre} onChangeText={(t) => setPerfil({ ...perfil, nombre: t })} error={erroresPerfil.nombre} maxLength={60} />
              <Campo etiqueta="Celular (opcional)" icono="call" placeholder="71234567" keyboardType="phone-pad" value={perfil.telefono} onChangeText={(t) => setPerfil({ ...perfil, telefono: t })} error={erroresPerfil.telefono} />
            </FilaCampos>
            <BotonDegradado texto="Guardar" icono="checkmark" onPress={guardarDatos} cargando={guardandoPerfil} />
          </View>
        ) : null}
      </HojaApp>

      <HojaApp visible={hojaClave} titulo="Cambiar contraseña" subtitulo={`Mínimo ${CLAVE_MIN} caracteres`} onCerrar={() => setHojaClave(false)}>
        <View className="gap-[16px] pt-[12px]">
          <Campo etiqueta="Contraseña actual" icono="lock-closed" placeholder="Tu contraseña" value={actual} onChangeText={setActual} error={erroresClave.actual} secreto />
          <FilaCampos>
            <Campo etiqueta="Contraseña nueva" icono="key" placeholder="Nueva contraseña" value={nueva} onChangeText={setNueva} error={erroresClave.nueva} secreto />
            <Campo etiqueta="Repite la contraseña nueva" icono="key" placeholder="Repetir" value={repetir} onChangeText={setRepetir} error={erroresClave.repetir} secreto />
          </FilaCampos>
          <BotonDegradado texto="Cambiar contraseña" icono="checkmark" onPress={guardarClave} cargando={guardandoClave} />
        </View>
      </HojaApp>
    </Pantalla>
  );
}
