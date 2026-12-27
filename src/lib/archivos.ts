/** Archivos según la plataforma: fotos de perfil, exportaciones y respaldos. */
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

const enWeb = Platform.OS === 'web';

/**
 * Guarda la foto tomada con la cámara. En el teléfono se mueve a documentos/fotos (no se borra
 * con la caché); en el navegador la cámara devuelve un data URL que se guarda tal cual en la base.
 */
export async function guardarFoto(uri: string): Promise<string> {
  if (enWeb || uri.startsWith('data:')) return uri;
  const carpeta = new Directory(Paths.document, 'fotos');
  if (!carpeta.exists) carpeta.create({ intermediates: true, idempotent: true });
  const destino = new File(carpeta, `perfil-${Date.now()}.jpg`);
  await new File(uri).copy(destino);
  return destino.uri;
}

/** Descarga (web) o comparte (teléfono) un archivo de texto: el respaldo JSON. */
export async function compartirTexto(nombre: string, contenido: string, tipo: string): Promise<void> {
  if (enWeb) {
    const url = URL.createObjectURL(new Blob([contenido], { type: `${tipo};charset=utf-8` }));
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return;
  }
  const archivo = new File(Paths.cache, nombre);
  if (archivo.exists) archivo.delete();
  archivo.create();
  await archivo.write(contenido);
  if (!(await Sharing.isAvailableAsync())) throw new Error('Compartir no está disponible en este teléfono');
  await Sharing.shareAsync(archivo.uri, { mimeType: tipo, dialogTitle: nombre });
}

/** Abre el selector y devuelve el texto del archivo elegido (null si se canceló). */
export async function elegirArchivoTexto(): Promise<{ nombre: string; texto: string } | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true, multiple: false });
  if (r.canceled || !r.assets?.length) return null;
  const a = r.assets[0];
  const texto = enWeb && a.file ? await a.file.text() : await new File(a.uri).text();
  return { nombre: a.name, texto };
}
