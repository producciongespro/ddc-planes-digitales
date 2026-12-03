import { useState, useRef, useCallback } from 'react';
import { zipSync } from 'fflate';
import { resolverRutaPublica } from '../utils/rutas';

/**
 * Dispara una descarga directa en el navegador resolviendo la ruta pública.
 * @param {string} ruta
 * @param {string} nombre
 */
export function dispararDescargaNavegador(ruta, nombre) {
  if (!ruta) return;
  const link = document.createElement('a');
  link.href = resolverRutaPublica(ruta);
  link.download = nombre || 'planeamiento.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Genera el nombre del paquete ZIP con el nivel y la fecha/hora actual:
 * `<nivel-limpio>_<DD-MM-YYYY>_<HH-MM>.zip`
 * @param {string} nivel
 * @param {Date} [fecha]
 * @returns {string}
 */
export function construirNombreZip(nivel = 'plantillas', fecha = new Date()) {
  const nivelLimpio =
    String(nivel)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'plantillas';

  const pad = (n) => String(n).padStart(2, '0');
  const dd = pad(fecha.getDate());
  const mm = pad(fecha.getMonth() + 1);
  const yyyy = fecha.getFullYear();
  const hh = pad(fecha.getHours());
  const min = pad(fecha.getMinutes());

  return `${nivelLimpio}_${dd}-${mm}-${yyyy}_${hh}-${min}.zip`;
}

/**
 * Gestiona descargas individuales y descarga masiva empaquetada en un único ZIP
 * generado en el navegador (modo store, sin recomprimir) para niveles con 2 o más archivos.
 */
export function useDescargas() {
  const [downloadingId, setDownloadingId] = useState(null);
  const [downloadNotice, setDownloadNotice] = useState(null);
  const bulkInProgress = useRef(false);

  const handleDownload = useCallback((_doc, fileObj) => {
    if (fileObj) {
      dispararDescargaNavegador(fileObj.ruta, fileObj.nombre);
    }
  }, []);

  const handleDownloadAll = useCallback(async (doc) => {
    if (!doc || bulkInProgress.current) return;
    const files = Array.isArray(doc.archivos) ? doc.archivos : [];
    if (files.length === 0) return;

    // 1 archivo: descarga directa sin crear ZIP
    if (files.length === 1) {
      dispararDescargaNavegador(files[0].ruta, files[0].nombre);
      setDownloadNotice({
        id: doc.id,
        message: 'Se inició la descarga del archivo curricular oficial.'
      });
      return;
    }

    // 2 o más archivos: generar un único ZIP en memoria (modo store) y descargarlo
    bulkInProgress.current = true;
    setDownloadingId(doc.id);
    setDownloadNotice(null);

    try {
      const entradas = {};
      const nombresUsados = new Map();

      for (const file of files) {
        const url = resolverRutaPublica(file.ruta);
        const resp = await fetch(url);
        if (!resp.ok) {
          throw new Error(`No se pudo obtener ${file.nombre} (HTTP ${resp.status})`);
        }
        const buffer = await resp.arrayBuffer();

        // Evitar colisiones si dos archivos comparten nombre
        let nombreEntrada = file.nombre || 'archivo';
        const conteo = nombresUsados.get(nombreEntrada) || 0;
        if (conteo > 0) {
          const extIdx = nombreEntrada.lastIndexOf('.');
          nombreEntrada =
            extIdx > 0
              ? `${nombreEntrada.slice(0, extIdx)}-${conteo + 1}${nombreEntrada.slice(extIdx)}`
              : `${nombreEntrada}-${conteo + 1}`;
        }
        nombresUsados.set(file.nombre || 'archivo', conteo + 1);

        entradas[nombreEntrada] = new Uint8Array(buffer);
      }

      // level: 0 (store) empaqueta al instante sin recomprimir PDFs/ZIPs/Office
      const zipBytes = zipSync(entradas, { level: 0 });
      const blob = new Blob([zipBytes], { type: 'application/zip' });
      const blobUrl = URL.createObjectURL(blob);
      const nombreZip = construirNombreZip(doc.grado || doc.asignatura || doc.id);

      try {
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = nombreZip;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } finally {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
      }

      setDownloadNotice({
        id: doc.id,
        message: `Se generó y descargó el paquete ZIP único (${files.length} archivos): ${nombreZip}`
      });
    } catch (err) {
      console.error('Error al generar paquete ZIP:', err);
      setDownloadNotice({
        id: doc.id,
        message: 'No fue posible generar el paquete ZIP. Puede descargar los archivos individualmente.'
      });
    } finally {
      bulkInProgress.current = false;
      setDownloadingId(null);
    }
  }, []);

  const clearNotice = useCallback(() => setDownloadNotice(null), []);

  return {
    downloadingId,
    downloadNotice,
    handleDownload,
    handleDownloadAll,
    clearNotice
  };
}
