/** Archivos según la plataforma: fotos de perfil, exportaciones y respaldos. */
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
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
  const destino = new File(carpeta, `marca-${Date.now()}.jpg`);
  await new File(uri).copy(destino);
  return destino.uri;
}

/** Descarga (web) o comparte (teléfono) un archivo de texto: CSV de la planilla o respaldo JSON. */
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

/**
 * En el navegador expo-print solo llama a window.print() e imprime la pantalla de la app, no el HTML.
 * Por eso el comprobante se carga en un iframe oculto y se imprime ese iframe (Guardar como PDF).
 */
function imprimirEnWeb(html: string, titulo: string): void {
  const marco = document.createElement('iframe');
  marco.title = titulo;
  marco.setAttribute('aria-hidden', 'true');
  Object.assign(marco.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
  marco.onload = () => {
    marco.contentWindow?.focus();
    marco.contentWindow?.print();
    setTimeout(() => marco.remove(), 60000);
  };
  marco.srcdoc = html;
  document.body.appendChild(marco);
}

/** PDF desde HTML: en el teléfono se genera el archivo y se comparte; en el navegador se abre la impresión (Guardar como PDF). */
export async function compartirPdf(html: string, titulo: string): Promise<void> {
  if (enWeb) {
    imprimirEnWeb(html, titulo);
    return;
  }
  const { uri } = await Print.printToFileAsync({ html });
  if (!(await Sharing.isAvailableAsync())) throw new Error('Compartir no está disponible en este teléfono');
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: titulo });
}

/** Abre el selector y devuelve el texto del archivo elegido (null si se canceló). */
export async function elegirArchivoTexto(): Promise<{ nombre: string; texto: string } | null> {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true, multiple: false });
  if (r.canceled || !r.assets?.length) return null;
  const a = r.assets[0];
  const texto = enWeb && a.file ? await a.file.text() : await new File(a.uri).text();
  return { nombre: a.name, texto };
}
