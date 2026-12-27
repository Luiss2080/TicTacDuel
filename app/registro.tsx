import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion, type CampoSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, EncabezadoApp, FilaCampos, Hoja, Pantalla, TituloSeccion } from '../src/components/ui';
import { CLAVE_MIN } from '../src/lib/roles';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Crear cuenta: nace con tu perfil de jugador (1000 puntos ELO) y sin partidas. */
export default function Registro() {
  const { registrar } = useSesion();
  const [nombre, setNombre] = useState('');
  const [usuario, setUsuario] = useState('');
  const [telefono, setTelefono] = useState('');
  const [clave, setClave] = useState('');
  const [repetir, setRepetir] = useState('');
  const [errores, setErrores] = useState<Partial<Record<CampoSesion | 'repetir' | 'general', string>>>({});
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    setEnviando(true);
    const r = await registrar({ nombre, usuario, clave, repetir, telefono });
    setEnviando(false);
    if (r.ok) return;
    setErrores(r.errores ?? (r.campo ? { [r.campo]: r.error } : { general: r.error }));
  }

  /** Al corregir un campo se borra solo su error; los demás siguen a la vista. */
  const cambiar = (campo: keyof typeof errores, set: (v: string) => void) => (v: string) => {
    set(v);
    if (errores[campo]) setErrores(({ [campo]: _, ...resto }) => resto);
  };

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Crear cuenta" subtitulo="Tu perfil de duelista empieza con 1000 puntos" imagen={imagenes.cabeceraInicio} onAtras={() => (router.canGoBack() ? router.back() : router.replace('/login'))} />}
    >
      <Aparece>
        <Hoja relleno={espacios.xl} className="gap-[16px]" curva>
          <TituloSeccion titulo="Tus datos" subtitulo="Quedan guardados solo en este teléfono" />
          <FilaCampos>
            <Campo etiqueta="Nombre y apellido" icono="person" placeholder="Por ejemplo, Carmen Quispe" value={nombre} onChangeText={cambiar('nombre', setNombre)} error={errores.nombre} autoCapitalize="words" />
            <Campo etiqueta="Celular (opcional)" icono="call" placeholder="71234567" value={telefono} onChangeText={cambiar('telefono', setTelefono)} error={errores.telefono} keyboardType="phone-pad" ayuda="Se usa en los comprobantes que compartes" />
          </FilaCampos>
          <Campo etiqueta="Usuario" icono="at" placeholder="carmen.q" value={usuario} onChangeText={cambiar('usuario', setUsuario)} error={errores.usuario} autoCapitalize="none" ayuda="Sin espacios ni tildes" />
          <FilaCampos>
            <Campo etiqueta="Contraseña" icono="lock-closed" placeholder={`Al menos ${CLAVE_MIN} caracteres`} secreto value={clave} onChangeText={cambiar('clave', setClave)} error={errores.clave} />
            <Campo etiqueta="Repetir contraseña" icono="lock-closed" placeholder="Escríbela otra vez" secreto value={repetir} onChangeText={cambiar('repetir', setRepetir)} error={errores.repetir} onSubmitEditing={enviar} />
          </FilaCampos>
          {errores.general ? <Text className="text-[#B91C1C] dark:text-[#FCA5A5] text-center">{errores.general}</Text> : null}
          <BotonDegradado texto="Crear cuenta" icono="person-add-outline" onPress={enviar} cargando={enviando} />
          <View className="bg-fondo-claro dark:bg-noche-fondo rounded-campo p-[12px]">
            <Text className="text-gris dark:text-noche-gris text-[13px] leading-[18px]">Con tu cuenta creas los perfiles de las personas que juegan contigo en este teléfono: cada uno tiene su ícono, su color y su ELO.</Text>
          </View>
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
