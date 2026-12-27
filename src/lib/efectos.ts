/** Sonidos y vibración del juego. Ambos se apagan en Preferencias; si fallan, el juego sigue en silencio. */
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export type Sonido = 'fichaX' | 'fichaO' | 'victoria' | 'empate' | 'derrota' | 'tiempo' | 'logro';

const FUENTES: Record<Sonido, number> = {
  fichaX: require('../../assets/sonidos/ficha-x.wav'),
  fichaO: require('../../assets/sonidos/ficha-o.wav'),
  victoria: require('../../assets/sonidos/victoria.wav'),
  empate: require('../../assets/sonidos/empate.wav'),
  derrota: require('../../assets/sonidos/derrota.wav'),
  tiempo: require('../../assets/sonidos/tiempo.wav'),
  logro: require('../../assets/sonidos/logro.wav'),
};

const reproductores = new Map<Sonido, AudioPlayer>();
let modoListo = false;

export function sonar(s: Sonido): void {
  try {
    if (!modoListo) {
      modoListo = true;
      // Efectos cortos: se mezclan con la música de otras apps y respetan el modo silencio.
      void setAudioModeAsync({ interruptionMode: 'mixWithOthers', playsInSilentMode: false }).catch(() => undefined);
    }
    let p = reproductores.get(s);
    if (!p) {
      p = createAudioPlayer(FUENTES[s]);
      reproductores.set(s, p);
    }
    void p.seekTo(0).catch(() => undefined);
    p.play();
  } catch {
    // Sin audio disponible: se juega en silencio.
  }
}

export type Vibracion = 'toque' | 'exito' | 'aviso' | 'error';

export function vibrar(v: Vibracion): void {
  try {
    if (Platform.OS === 'web') {
      const nav = globalThis.navigator as Navigator | undefined;
      nav?.vibrate?.(v === 'toque' ? 12 : v === 'exito' ? [20, 40, 30] : 60);
      return;
    }
    if (v === 'toque') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    else void Haptics.notificationAsync(v === 'exito' ? Haptics.NotificationFeedbackType.Success : v === 'aviso' ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Error);
  } catch {
    // El teléfono no vibra: no pasa nada.
  }
}
