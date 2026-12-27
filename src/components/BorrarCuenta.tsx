import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../auth';
import { Text } from './Texto';
import { BotonDegradado, Campo, HojaApp, useDialogos } from './ui';

type Props = { visible: boolean; onCerrar: () => void };

/**
 * Hoja para borrar la cuenta («datos personales mínimos y borrables»): explica qué se borra,
 * pide la contraseña y una última confirmación. Al terminar la sesión se cierra sola.
 */
export function BorrarCuenta({ visible, onCerrar }: Props) {
  const { borrarCuenta } = useSesion();
  const { toast } = useDialogos();
  const [clave, setClave] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [borrando, setBorrando] = useState(false);
  // La confirmación va dentro de la hoja: un diálogo encima de otro modal quedaría detrás en algunos teléfonos.
  const [seguro, setSeguro] = useState(false);

  function cerrar() {
    setClave('');
    setError(null);
    setSeguro(false);
    onCerrar();
  }

  async function borrar() {
    if (!clave) return setError('Escribe tu contraseña para confirmar');
    if (!seguro) return setSeguro(true);
    setBorrando(true);
    const r = await borrarCuenta(clave);
    setBorrando(false);
    if (!r.ok) {
      setSeguro(false);
      return setError(r.error);
    }
    cerrar();
    toast({ texto: 'Tu cuenta se borró de este teléfono', icono: 'checkmark-circle' });
  }

  return (
    <HojaApp visible={visible} titulo="Borrar mi cuenta" subtitulo="Tus datos se borran de este teléfono" onCerrar={cerrar}>
      <View className="gap-[14px]">
        <View className="bg-[#FEF2F2] dark:bg-[rgba(220,38,38,0.14)] rounded-campo p-[12px] gap-[4px]">
          <Text className="text-[14px] font-extra text-[#B91C1C] dark:text-[#FCA5A5]">Qué se borra</Text>
          <Text className="text-[13.5px] leading-[19px] text-tinta dark:text-noche-tinta">
            Tu cuenta, todos sus perfiles de jugador, las partidas con sus repeticiones, los torneos, los logros, los avisos y tus preferencias. Si quieres conservarlos, guarda antes un respaldo.
          </Text>
        </View>
        <Campo
          etiqueta="Tu contraseña"
          icono="lock-closed"
          placeholder="Para confirmar que eres tú"
          secreto
          value={clave}
          onChangeText={(v) => {
            setClave(v);
            setError(null);
            setSeguro(false);
          }}
          error={error}
          onSubmitEditing={borrar}
        />
        {seguro ? (
          <View className="gap-[10px]" accessibilityLiveRegion="polite">
            <Text className="text-[14.5px] font-extra text-center text-tinta dark:text-noche-tinta">¿Seguro que quieres borrarlo? Esta acción no se puede deshacer.</Text>
            <BotonDegradado texto="Sí, borrar para siempre" icono="trash" variante="peligro" onPress={borrar} cargando={borrando} />
            <BotonDegradado texto="No, conservar mi cuenta" icono="arrow-undo-outline" variante="contorno" onPress={() => setSeguro(false)} />
          </View>
        ) : (
          <BotonDegradado texto="Borrar mi cuenta" icono="trash-outline" variante="peligro" onPress={borrar} />
        )}
      </View>
    </HojaApp>
  );
}
