import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { View } from 'react-native';

import { colores } from '../../theme';
import { usePaleta } from '../vista';
import { BotonDegradado, Campo, HojaApp, Pulsa } from '../ui';
import { AvatarJugador, COLORES_JUGADOR, ICONOS_JUGADOR } from './AvatarJugador';

export type DatosPerfil = { nombre: string; icono: string; color: string };

const azar = <T,>(lista: readonly T[]) => lista[Math.floor(Math.random() * lista.length)];

type Props = { visible: boolean; inicial: DatosPerfil | null; editando: boolean; onCerrar: () => void; onGuardar: (d: DatosPerfil) => Promise<string | null> };

/** Hoja para crear o editar un perfil de jugador: nombre, ícono y color. */
export function HojaPerfil({ visible, inicial, editando, onCerrar, onGuardar }: Props) {
  const pal = usePaleta();
  const [d, setD] = useState<DatosPerfil>({ nombre: '', icono: 'person', color: COLORES_JUGADOR[0] });
  const [error, setError] = useState<string | undefined>();
  const [guardando, setGuardando] = useState(false);

  // Al abrir la hoja se reinicia el formulario (ajuste de estado durante el render, sin efecto).
  const [abierta, setAbierta] = useState(false);
  if (visible !== abierta) {
    setAbierta(visible);
    if (visible) {
      setD(inicial ?? { nombre: '', icono: azar(ICONOS_JUGADOR), color: azar(COLORES_JUGADOR) });
      setError(undefined);
    }
  }

  async function guardar() {
    setGuardando(true);
    const e = await onGuardar(d);
    setGuardando(false);
    setError(e ?? undefined);
  }

  return (
    <HojaApp visible={visible} titulo={editando ? 'Editar perfil' : 'Nuevo perfil'} subtitulo="Nombre, ícono y color para el marcador" onCerrar={onCerrar}>
      <View className="gap-[16px] pt-[12px]">
        <View className="items-center">
          <AvatarJugador icono={d.icono} color={d.color} tamano={80} />
        </View>
        <Campo etiqueta="Nombre" icono="person" placeholder="Por ejemplo, Tomás" value={d.nombre} onChangeText={(t) => setD({ ...d, nombre: t })} error={error} maxLength={24} />
        <View className="flex-row flex-wrap gap-[8px] justify-center" accessibilityRole="radiogroup" accessibilityLabel="Ícono">
          {ICONOS_JUGADOR.map((i) => (
            <Pulsa key={i} onPress={() => setD({ ...d, icono: i })} accessibilityRole="radio" accessibilityLabel={`Ícono ${i}`} accessibilityState={{ selected: d.icono === i }} className="w-[48px] h-[48px] rounded-icono border-[2px] border-linea dark:border-noche-linea items-center justify-center" style={d.icono === i ? { borderColor: d.color } : undefined}>
              <Ionicons name={i} size={22} color={d.icono === i ? d.color : pal.gris} />
            </Pulsa>
          ))}
        </View>
        <View className="flex-row flex-wrap gap-[8px] justify-center" accessibilityRole="radiogroup" accessibilityLabel="Color">
          {COLORES_JUGADOR.map((c) => (
            <Pulsa key={c} onPress={() => setD({ ...d, color: c })} accessibilityRole="radio" accessibilityLabel={`Color ${c}`} accessibilityState={{ selected: d.color === c }} className={`w-[40px] h-[40px] rounded-[20px] items-center justify-center ${d.color === c ? 'border-[3px] border-white shadow-[0_0_4px_rgba(0,0,0,0.3)]' : ''}`} style={{ backgroundColor: c }}>
              {d.color === c ? <Ionicons name="checkmark" size={18} color={colores.blanco} /> : null}
            </Pulsa>
          ))}
        </View>
        <BotonDegradado texto={editando ? 'Guardar cambios' : 'Crear perfil'} icono="checkmark" onPress={() => void guardar()} cargando={guardando} />
      </View>
    </HojaApp>
  );
}
