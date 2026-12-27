import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Redes } from '../src/components/Redes';
import { Text } from '../src/components/Texto';
import { Acordeon, Aparece, Aviso, Buscador, EncabezadoApp, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion } from '../src/components/ui';
import { volver } from '../src/components/useCarga';
import { PREGUNTAS } from '../src/lib/ayuda';
import { sinTildes } from '../src/lib/historial';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Centro de ayuda: reglas y preguntas frecuentes en acordeón, bienvenida, términos y redes. */
export default function Ayuda() {
  const [abierta, setAbierta] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const todas = PREGUNTAS;
  const q = sinTildes(busqueda.trim());
  const preguntas = todas.filter((p) => !q || sinTildes(`${p.pregunta} ${p.respuesta}`).includes(q));

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Centro de ayuda" subtitulo="Reglas y respuestas rápidas" onAtras={volver(router)} />}>
      <Aparece>
        <Hoja relleno={espacios.l} curva className="gap-[12px]">
          <View className="flex-row flex-wrap gap-[8px]">
            <View className="flex-row items-center gap-[6px] border-[1.5px] border-claro dark:border-noche-borde bg-crema dark:bg-noche-suave rounded-pildora px-[12px] py-[7px]">
              <Ionicons name="help-buoy" size={16} color="#6d28d9" />
              <Text className="text-[13.5px] font-extra text-tinta dark:text-noche-tinta">{todas.length} preguntas</Text>
            </View>
            <View className="flex-row items-center gap-[6px] border-[1.5px] border-claro dark:border-noche-borde bg-crema dark:bg-noche-suave rounded-pildora px-[12px] py-[7px]">
              <Ionicons name="cloud-offline" size={16} color="#6d28d9" />
              <Text className="text-[13.5px] font-extra text-tinta dark:text-noche-tinta">Funciona sin internet</Text>
            </View>
          </View>
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar en la ayuda" />
        </Hoja>
      </Aparece>

      <Aparece indice={1} className="gap-[12px]">
        <TituloSeccion titulo="Preguntas frecuentes" subtitulo="Toca una para ver la respuesta" />
        {preguntas.length ? (
          preguntas.map((p, i) => (
            <Acordeon key={p.id} titulo={p.pregunta} icono={p.icono as keyof typeof Ionicons.glyphMap} variante={i % 2 ? 'oscuro' : 'marca'} abierto={abierta === p.id} onAlternar={() => setAbierta(abierta === p.id ? null : p.id)}>
              <Text className="text-[14.5px] text-gris dark:text-noche-gris leading-[21px]">{p.respuesta}</Text>
            </Acordeon>
          ))
        ) : (
          <Aviso titulo="Sin resultados" mensaje="Prueba con otra palabra." imagen={imagenes.vacios.ayuda} />
        )}
      </Aparece>

      <Aparece indice={2} className="gap-[12px]">
        <TituloSeccion titulo="¿Aún necesitas ayuda?" subtitulo="Más sobre la app" />
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="play-circle" texto="Ver la bienvenida otra vez" detalle="Los 3 pasos de cómo funciona" onPress={() => router.push('/bienvenida?repetir=1')} />
          <Separador />
          <OpcionHoja icono="document-text" texto="Términos y privacidad" detalle="Cómo se usan tus datos" onPress={() => router.push('/legal')} />
        </Hoja>
        <Redes />
      </Aparece>
    </Pantalla>
  );
}
