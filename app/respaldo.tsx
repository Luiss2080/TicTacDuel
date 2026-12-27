import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image, StyleSheet } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { compartirTexto, elegirArchivoTexto } from '../src/lib/archivos';
import { fechaCorta } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { crearRespaldo, leerRespaldo, restaurarRespaldo, resumenRespaldo } from '../src/lib/respaldo';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Respaldo: guardar perfiles, partidas, torneos y logros en un archivo y restaurarlos en otro teléfono. */
export default function Respaldo() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar, confirmar } = useDialogos();
  const [trabajando, setTrabajando] = useState<'exportar' | 'importar' | null>(null);

  async function exportar() {
    if (!usuario) return;
    setTrabajando('exportar');
    try {
      const r = await crearRespaldo(db, usuario.id, usuario.nombre);
      await compartirTexto(`tictacduel-respaldo-${hoyISO()}.json`, JSON.stringify(r), 'application/json');
      const n = resumenRespaldo(r);
      void avisar({ titulo: 'Respaldo listo', mensaje: `${n.perfiles} perfiles, ${n.partidas} partidas, ${n.torneos} torneos y ${n.logros} logros. Guárdalo en tu correo o en la nube.`, tipo: 'exito' });
    } catch (e) {
      void avisar({ titulo: 'No se pudo crear el respaldo', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setTrabajando(null);
    }
  }

  async function importar() {
    if (!usuario) return;
    setTrabajando('importar');
    try {
      const archivo = await elegirArchivoTexto();
      if (!archivo) return;
      const r = leerRespaldo(archivo.texto);
      const n = resumenRespaldo(r);
      const ok = await confirmar({
        titulo: 'Restaurar el respaldo',
        mensaje: `Del ${fechaCorta(r.creado.slice(0, 10))}: ${n.perfiles} perfiles, ${n.partidas} partidas, ${n.torneos} torneos y ${n.logros} logros. Reemplaza los datos actuales de tu cuenta y no se puede deshacer.`,
        icono: 'cloud-upload-outline',
        textoAceptar: 'Restaurar',
        peligro: true,
      });
      if (!ok) return;
      await restaurarRespaldo(db, usuario.id, r);
      await avisar({ titulo: 'Datos restaurados', tipo: 'exito' });
      router.replace('/');
    } catch (e) {
      void avisar({ titulo: 'No se pudo restaurar', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setTrabajando(null);
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Respaldo de datos" subtitulo="Guarda o restaura un archivo" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-[12px] items-stretch">
          <Image source={imagenes.ilustraciones.respaldo} style={estilos.imagen} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text className="text-gris dark:text-noche-gris text-[14px] leading-[20px] text-center">Los datos viven solo en este teléfono. Guarda un respaldo después de un torneo o antes de cambiar de teléfono.</Text>
          <BotonDegradado texto="Guardar respaldo" icono="cloud-download-outline" onPress={exportar} cargando={trabajando === 'exportar'} />
          <BotonDegradado texto="Restaurar desde archivo" icono="cloud-upload-outline" variante="contorno" onPress={importar} cargando={trabajando === 'importar'} />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Qué incluye" />
          <FilaDato etiqueta="Perfiles con su ELO" valor="Sí" />
          <FilaDato etiqueta="Partidas con su repetición" valor="Sí" />
          <FilaDato etiqueta="Series y revanchas" valor="Sí" />
          <FilaDato etiqueta="Torneos y sus llaves" valor="Sí" />
          <FilaDato etiqueta="Logros desbloqueados" valor="Sí" />
          <FilaDato etiqueta="Contraseña y preferencias" valor="No (se quedan)" separador={false} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  imagen: { width: '100%', height: 150 },
});
