import React, { useEffect, useState } from 'react';
import { IconDownload, IconDocument } from '../Icons';
import { IMAGENES, resolverRutaPublica } from '../../utils/rutas';
import { SpeechBubble } from './SpeechBubble';

export function VistaPlantillas({
  doc,
  gradoColor,
  onDownload,
  onDownloadAll,
  downloadingId,
  downloadNotice
}) {
  const archivosDeclarados = Array.isArray(doc?.archivos) ? doc.archivos : [];
  const esEntornoTest = import.meta.env?.MODE === 'test';
  const necesitaVerificacion =
    !esEntornoTest && archivosDeclarados.length > 0 && typeof fetch === 'function';
  const [verificacion, setVerificacion] = useState(null);

  useEffect(() => {
    const lista = Array.isArray(doc?.archivos) ? doc.archivos : [];
    if (esEntornoTest || lista.length === 0 || typeof fetch !== 'function') {
      return undefined;
    }

    let cancelado = false;

    Promise.all(
      lista.map(async (arch) => {
        if (!arch?.ruta) return null;
        try {
          const resp = await fetch(resolverRutaPublica(arch.ruta), {
            method: 'HEAD',
            cache: 'no-store'
          });
          const contentType = (resp.headers?.get('content-type') || '').toLowerCase();
          if (resp.ok && !contentType.includes('text/html')) {
            return arch;
          }
          return null;
        } catch {
          return null;
        }
      })
    ).then((resultados) => {
      if (cancelado) return;
      setVerificacion({
        docId: doc?.id,
        archivos: resultados.filter(Boolean)
      });
    });

    return () => {
      cancelado = true;
    };
  }, [doc, esEntornoTest]);

  const verificando = necesitaVerificacion && verificacion?.docId !== doc?.id;
  const archivos = necesitaVerificacion
    ? verificacion?.docId === doc?.id
      ? verificacion.archivos
      : []
    : archivosDeclarados;
  const avisoTexto =
    downloadNotice && typeof downloadNotice === 'object'
      ? downloadNotice.id === doc?.id
        ? downloadNotice.message
        : ''
      : typeof downloadNotice === 'string'
        ? downloadNotice
        : '';

  const etiquetaBotonMasivo = () => {
    if (downloadingId === doc?.id) return 'Generando paquete ZIP...';
    return `Descargar todo (${archivos.length})`;
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 lg:px-10 py-3 sm:py-5">
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-8 flex flex-col min-w-0">
          <div data-contenido-table-card="true" className="w-full flex flex-col">
            <div
              style={{ backgroundColor: gradoColor }}
              className="rounded-lg px-4 sm:px-6 py-3 text-white flex items-center justify-between gap-3 shadow-sm"
            >
              <span className="text-sm sm:text-base font-black uppercase tracking-wide">
                PLANTILLAS DESCARGABLES
              </span>
              <span className="text-xs sm:text-sm font-bold whitespace-nowrap pl-3 border-l border-white/35">
                {verificando
                  ? 'Verificando...'
                  : `${archivos.length} ${archivos.length === 1 ? 'documento disponible' : 'documentos disponibles'}`}
              </span>
            </div>

            <div
              data-contenido-table-scroll="true"
              className="mt-2 divide-y-0 flex flex-col flex-1 min-h-0 overflow-y-auto"
            >
              {verificando ? (
                <div className="py-10 px-6 text-center text-base font-semibold text-slate-500 dark:text-slate-400">
                  Verificando disponibilidad de archivos...
                </div>
              ) : archivos.length > 0 ? (
                archivos.map((arch, idx) => {
                  const tipoDoc = (arch.tipo || 'ZIP').toUpperCase();
                  const nombreArchivo = arch.nombre || 'Archivo';
                  return (
                    <div
                      key={`${arch.nombre || 'archivo'}-${idx}`}
                      style={{ borderBottomColor: gradoColor }}
                      className="flex items-center justify-between gap-3 py-3 px-2 border-b-[3px] shadow-[0_3px_4px_-3px_rgba(0,0,0,0.22)] hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          className="text-slate-400 dark:text-slate-500 pr-2 border-r border-slate-300 dark:border-slate-600 shrink-0"
                        >
                          <IconDocument className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <p
                            className="text-sm sm:text-base font-bold text-[var(--ddc-asig-text)] break-words leading-snug"
                            title={nombreArchivo}
                          >
                            {nombreArchivo}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onDownload(doc, arch)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[var(--ddc-download-btn)] hover:bg-[var(--ddc-download-btn-hover)] dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
                        title={`Descargar archivo individual: ${arch.nombre} (${arch.tamanoLegible})`}
                      >
                        <span>
                          {tipoDoc} ({arch.tamanoLegible})
                        </span>
                      </button>
                    </div>
                  );
                })
              ) : (
                <div className="py-10 px-6 text-center text-base font-semibold text-slate-500 dark:text-slate-400">
                  No se encontraron archivos asociados a este nivel curricular.
                </div>
              )}
            </div>
          </div>

          {doc && !verificando && archivos.length > 0 && avisoTexto && (
            <div className="mt-5 text-sm sm:text-[15px] font-bold text-[var(--ddc-asig-text)]">
              <p role="status">{avisoTexto}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 flex flex-col items-center justify-center gap-5 pt-2">
          <SpeechBubble
            paso="Paso 4 de 4"
            mensaje="Descargue las plantillas oficiales"
            pointer="bottom-left"
          />
          <img
            src={IMAGENES.libro}
            alt=""
            aria-hidden="true"
            width={208}
            height={208}
            loading="lazy"
            data-testid="personaje-guia"
            className="w-40 sm:w-48 lg:w-52 h-auto object-contain select-none"
          />
          {doc && !verificando && archivos.length >= 2 && (
            <button
              type="button"
              onClick={() => onDownloadAll({ ...doc, archivos })}
              disabled={Boolean(downloadingId)}
              className="px-6 py-2.5 rounded-lg bg-[var(--ddc-primary-btn)] hover:bg-[var(--ddc-primary-btn-hover)] active:scale-95 text-white font-bold text-sm sm:text-base shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all inline-flex items-center gap-2.5 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
              title={`Generar y descargar un único archivo ZIP con los ${archivos.length} documentos de ${doc.asignatura} (${doc.grado})`}
            >
              <IconDownload className="w-5 h-5 text-white shrink-0" />
              <span>{etiquetaBotonMasivo()}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
