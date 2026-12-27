import { router } from 'expo-router';
import { type ReactNode } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Chips, EncabezadoApp, Hoja, IconoMarca, Interruptor, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { volver } from '../src/components/useCarga';
import { OPCIONES_TEMA, OPCIONES_TEMPORIZADOR, OPCIONES_TEXTO, PREFERENCIAS_INICIALES, type Preferencias as Prefs, type Segundos } from '../src/lib/preferencias';
import { usePreferencias } from '../src/preferencias';
import { espacios } from '../src/ui/tokens';

function Fila({ icono, titulo, detalle, children }: { icono: Parameters<typeof IconoMarca>[0]['icono']; titulo: string; detalle?: string; children: ReactNode }) {
  return (
    <View className="flex-row items-center gap-[12px]">
      <IconoMarca icono={icono} tamano={44} variante="suave" />
      <View className="flex-1">
        <Text className="text-[15.5px] font-extra text-tinta dark:text-noche-tinta">{titulo}</Text>
        {detalle ? <Text className="text-[13px] text-gris dark:text-noche-gris leading-[18px]">{detalle}</Text> : null}
      </View>
      {children}
    </View>
  );
}

/** Preferencias de la cuenta: sonido, vibración, pistas, temporizador, avisos, tema, letra, movimiento e historial. */
export default function Preferencias() {
  const { prefs, cambiar } = usePreferencias();
  const { toast, confirmar } = useDialogos();

  async function guardar(c: Partial<Prefs>, texto = 'Preferencia guardada') {
    await cambiar(c);
    toast({ texto, icono: 'checkmark-circle' });
  }

  async function restablecer() {
    if (await confirmar({ titulo: '¿Volver a lo inicial?', mensaje: 'Se restablecen sonido, vibración, temas, temporizador, avisos, letra, movimiento e historial.', icono: 'refresh', textoAceptar: 'Restablecer' })) await guardar(PREFERENCIAS_INICIALES, 'Preferencias restablecidas');
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Preferencias" subtitulo="Ajusta la app a tu gusto" onAtras={volver(router)} />}>
      <Aparece className="gap-[12px]">
        <TituloSeccion titulo="Juego" subtitulo="Sonido, vibración y ayudas" />
        <Hoja relleno={espacios.l} className="gap-[16px]">
          <Fila icono="volume-high" titulo="Sonidos" detalle="Fichas, victoria, empate, tiempo y logros">
            <Interruptor etiqueta="Sonidos" valor={prefs.sonido} onCambiar={(v) => void guardar({ sonido: v }, v ? 'Sonidos activados' : 'Sonidos apagados')} />
          </Fila>
          <Separador />
          <Fila icono="phone-portrait" titulo="Vibración" detalle="Un toque suave en cada jugada">
            <Interruptor etiqueta="Vibración" valor={prefs.vibracion} onCambiar={(v) => void guardar({ vibracion: v }, v ? 'Vibración activada' : 'Vibración apagada')} />
          </Fila>
          <Separador />
          <Fila icono="bulb" titulo="Pistas contra la máquina" detalle="Botón con la mejor jugada según minimax">
            <Interruptor etiqueta="Pistas contra la máquina" valor={prefs.pistas} onCambiar={(v) => void guardar({ pistas: v })} />
          </Fila>
          <Separador />
          <View className="gap-[8px]">
            <Text className="text-[15.5px] font-extra text-tinta dark:text-noche-tinta">Temporizador propuesto</Text>
            <Chips<Segundos> etiqueta="Temporizador propuesto" valor={prefs.temporizador} onCambiar={(v) => void guardar({ temporizador: v })} opciones={OPCIONES_TEMPORIZADOR} />
            <Text className="text-[13px] text-gris dark:text-noche-gris leading-[18px]">Es el que aparece elegido al armar un duelo; puedes cambiarlo en cada partida.</Text>
          </View>
          <Separador />
          <OpcionHoja icono="color-palette" texto="Fichas y tableros" detalle="Elige entre los temas que desbloqueaste" onPress={() => router.push('/temas')} />
          <Separador />
          <Fila icono="notifications" titulo="Avisos de pendientes" detalle="Series sin terminar y torneos en juego">
            <Interruptor etiqueta="Avisos de pendientes" valor={prefs.notificaciones} onCambiar={(v) => void guardar({ notificaciones: v }, v ? 'Avisos activados' : 'Avisos apagados')} />
          </Fila>
        </Hoja>
      </Aparece>

      <Aparece indice={1} className="gap-[12px]">
        <TituloSeccion titulo="Apariencia" subtitulo="Tema, lectura y movimiento" />
        <Hoja relleno={espacios.l} className="gap-[16px]">
          <View className="gap-[8px]">
            <Text className="text-[15.5px] font-extra text-tinta dark:text-noche-tinta">Tema</Text>
            <Chips etiqueta="Tema" valor={prefs.tema} onCambiar={(v) => void guardar({ tema: v }, v === 'sistema' ? 'Tema del teléfono' : v === 'oscuro' ? 'Tema oscuro' : 'Tema claro')} opciones={OPCIONES_TEMA} />
            <Text className="text-[13px] text-gris dark:text-noche-gris leading-[18px]">«Sistema» usa el modo claro u oscuro de tu teléfono.</Text>
          </View>
          <Separador />
          <View className="gap-[8px]">
            <Text className="text-[15.5px] font-extra text-tinta dark:text-noche-tinta">Tamaño de letra</Text>
            <Chips etiqueta="Tamaño de letra" valor={prefs.texto} onCambiar={(v) => void guardar({ texto: v })} opciones={OPCIONES_TEXTO} />
            <View className="bg-crema dark:bg-noche-suave rounded-campo p-[12px]">
              <Text className="text-[15px] text-tinta dark:text-noche-tinta">Así se ve: «Le toca a Valeria (X)».</Text>
            </View>
          </View>
          <Separador />
          <Fila icono="sparkles" titulo="Reducir animaciones" detalle="Sin saltos de fichas, entradas ni contadores">
            <Interruptor etiqueta="Reducir animaciones" valor={prefs.movimiento === 'reducido'} onCambiar={(v) => void guardar({ movimiento: v ? 'reducido' : 'sistema' })} />
          </Fila>
        </Hoja>
      </Aparece>

      <Aparece indice={2} className="gap-[12px]">
        <TituloSeccion titulo="Historial" />
        <Hoja relleno={espacios.l} className="gap-[16px]">
          <Fila icono="calendar" titulo="Agrupar por fecha" detalle="Hoy, Ayer, Esta semana…">
            <Interruptor etiqueta="Agrupar el historial por fecha" valor={prefs.agruparHistorial} onCambiar={(v) => void guardar({ agruparHistorial: v })} />
          </Fila>
        </Hoja>
      </Aparece>

      <Aparece indice={3}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="refresh" texto="Restablecer preferencias" detalle="Volver a lo inicial" onPress={restablecer} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
