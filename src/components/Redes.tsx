import { FontAwesome6 } from '@expo/vector-icons';
import { Linking, View } from 'react-native';

import { Text } from './Texto';
import { Pulsa, useDialogos } from './ui';
import { usePaleta } from './vista';

type Red = { nombre: string; icono: keyof typeof FontAwesome6.glyphMap; color: string; url: string | null };

/** Redes oficiales de la app. Sin URL todavía: al tocar se avisa «Muy pronto». */
export const REDES: Red[] = [
  { nombre: 'WhatsApp', icono: 'whatsapp', color: '#25D366', url: null },
  { nombre: 'Facebook', icono: 'facebook-f', color: '#1877F2', url: null },
  { nombre: 'Instagram', icono: 'instagram', color: '#E4405F', url: null },
  { nombre: 'TikTok', icono: 'tiktok', color: '#111111', url: null },
  { nombre: 'X', icono: 'x-twitter', color: '#111111', url: null },
];

/** Fila «Síguenos en redes» del pie del login (fórmula CrucePass), con los íconos reales de cada red. */
export function Redes() {
  const { avisar } = useDialogos();
  const pal = usePaleta();
  async function abrir(r: Red) {
    if (r.url) await Linking.openURL(r.url);
    else void avisar({ titulo: 'Muy pronto', mensaje: `Estamos preparando nuestra cuenta de ${r.nombre}. ¡Gracias por tu interés!`, icono: 'megaphone-outline' });
  }
  return (
    <View className="items-center gap-[8px] mt-[20px]">
      <Text className="text-[13px] font-extra text-gris dark:text-noche-gris tracking-[0.3px]">Síguenos en redes</Text>
      <View className="flex-row gap-[12px]">
        {REDES.map((r) => (
          <Pulsa key={r.nombre} onPress={() => abrir(r)} accessibilityLabel={r.nombre} className="shadow-[0_2px_8px_rgba(30,27,75,0.07)] w-[46px] h-[46px] rounded-[23px] bg-white dark:bg-noche-superficie items-center justify-center border border-claro dark:border-noche-borde">
            {/* TikTok y X son negros: en el tema oscuro van en blanco para que se vean. */}
            <FontAwesome6 name={r.icono} size={20} color={pal.oscuro && r.color === '#111111' ? '#FFFFFF' : r.color} />
          </Pulsa>
        ))}
      </View>
    </View>
  );
}
