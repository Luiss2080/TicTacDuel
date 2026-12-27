import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { AvatarJugador } from '../src/components/juego/AvatarJugador';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { listarJugadores } from '../src/db/jugadores';
import { crearTorneo, validarTorneo } from '../src/db/torneos';
import { OPCIONES_MEJOR_DE, type MejorDe } from '../src/lib/juego/serie';
import { OPCIONES_TEMPORIZADOR, type Segundos } from '../src/lib/preferencias';
import { colores } from '../src/theme';

/** Formulario de torneo: nombre, 4 u 8 perfiles, partidas por cruce, siembra y temporizador. */
export default function TorneoNuevo() {
  const { usuario } = useSesion();
  const { avisar } = useDialogos();
  const db = useSQLiteContext();
  const { datos: jugadores } = useCarga(() => listarJugadores(db, usuario?.id ?? 0));
  const [nombre, setNombre] = useState('');
  const [elegidos, setElegidos] = useState<number[]>([]);
  const [mejorDe, setMejorDe] = useState<MejorDe>(1);
  const [siembra, setSiembra] = useState<'azar' | 'elo'>('azar');
  const [tiempo, setTiempo] = useState<Segundos>(0);
  const [errores, setErrores] = useState<Partial<Record<'nombre' | 'jugadores', string>>>({});
  const [creando, setCreando] = useState(false);

  const alternar = (id: number) => setElegidos((l) => (l.includes(id) ? l.filter((x) => x !== id) : l.length >= 8 ? l : [...l, id]));

  async function crear() {
    if (!usuario) return;
    const e = validarTorneo({ nombre, jugadores: elegidos });
    setErrores(e);
    if (Object.keys(e).length) return;
    setCreando(true);
    try {
      const id = await crearTorneo(db, usuario.id, { nombre, jugadores: elegidos, mejorDe, siembra, temporizador: tiempo });
      router.replace(`/torneo/${id}`);
    } catch (err) {
      void avisar({ titulo: 'No se pudo crear el torneo', mensaje: err instanceof Error ? err.message : undefined, tipo: 'error' });
    } finally {
      setCreando(false);
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Nuevo torneo" subtitulo="Llave de eliminación directa" onAtras={volver(router)} />}>
      <Aparece>
        <Hoja className="gap-[16px]">
          <Campo etiqueta="Nombre del torneo" icono="trophy" placeholder="Por ejemplo, Copa del viernes" value={nombre} onChangeText={setNombre} error={errores.nombre} maxLength={40} />
          <Chips<MejorDe> etiqueta="Partidas por cruce" valor={mejorDe} onCambiar={setMejorDe} opciones={OPCIONES_MEJOR_DE} />
          <Chips<'azar' | 'elo'> etiqueta="Cómo se arma la llave" valor={siembra} onCambiar={setSiembra} opciones={[{ valor: 'azar', texto: 'Al azar', icono: 'shuffle' }, { valor: 'elo', texto: 'Por ELO', icono: 'podium' }]} />
          <Chips<Segundos> etiqueta="Tiempo por turno" valor={tiempo} onCambiar={setTiempo} opciones={OPCIONES_TEMPORIZADOR} />
          <Text className="text-[13px] text-gris dark:text-noche-gris leading-[18px]">{siembra === 'elo' ? 'Por ELO: el mejor contra el peor, y los dos mejores solo se cruzan en la final.' : 'Al azar: la llave se sortea al crear el torneo.'} En los torneos no hay empate: se juega hasta que alguien gane.</Text>
        </Hoja>
      </Aparece>
      <Aparece indice={1} className="gap-[12px]">
        <TituloSeccion titulo={`Participantes (${elegidos.length})`} subtitulo="Elige 4 u 8 perfiles" />
        <Hoja className="gap-[10px]">
          {!jugadores ? <Cargando filas={2} /> : (
            <View className="flex-row flex-wrap gap-[8px]">
              {jugadores.map((j) => {
                const si = elegidos.includes(j.id);
                return (
                  <Pulsa key={j.id} onPress={() => alternar(j.id)} accessibilityRole="checkbox" accessibilityState={{ checked: si }} accessibilityLabel={`${j.nombre}, ${j.elo} puntos`} className={`flex-row items-center gap-[8px] pl-[5px] pr-[12px] py-[5px] rounded-pildora border-[2px] min-h-[46px] ${si ? 'bg-crema dark:bg-noche-suave border-marca' : 'border-linea dark:border-noche-linea'}`}>
                    <AvatarJugador icono={j.icono} color={j.color} tamano={32} />
                    <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">{j.nombre}</Text>
                    <Ionicons name={si ? 'checkbox' : 'square-outline'} size={18} color={si ? colores.secundario : colores.textoSuave} />
                  </Pulsa>
                );
              })}
            </View>
          )}
          {errores.jugadores ? <Text className="text-[13px] font-negrita text-peligro dark:text-[#F87171]">{errores.jugadores}</Text> : null}
          {jugadores && jugadores.length < 4 ? <BotonDegradado texto="Crear más perfiles" icono="person-add" variante="contorno" onPress={() => router.push('/jugadores')} /> : null}
          <BotonDegradado texto="Crear torneo" icono="git-network" onPress={() => void crear()} cargando={creando} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
