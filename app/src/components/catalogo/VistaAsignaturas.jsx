import React from 'react';
import { AsignaturaIcon, IconDocument } from '../Icons';
import { obtenerColorDinamico } from '../../theme/paleta';
import { IMAGENES, resolverRutaPublica } from '../../utils/rutas';
import { SpeechBubble } from './SpeechBubble';

export function VistaAsignaturas({ asignaturas, onSelectAsignatura, orientacionesDoc = null }) {
  const rutaOrientaciones = orientacionesDoc?.rutaDescarga
    ? resolverRutaPublica(orientacionesDoc.rutaDescarga)
    : '';
  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 lg:px-10 py-3 sm:py-5">
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {asignaturas.map((asig, idx) => {
            const color = obtenerColorDinamico(idx);
            return (
              <button
                key={asig}
                type="button"
                onClick={() => onSelectAsignatura(asig)}
                style={{ backgroundColor: 'var(--ddc-asig-bg)' }}
                className="group w-full flex items-center rounded-lg overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: color }}
                  className="w-12 sm:w-13 self-stretch min-h-[48px] flex items-center justify-center shrink-0 text-white"
                >
                  <AsignaturaIcon
                    asignatura={asig}
                    className="w-6 h-6 text-white group-hover:scale-110 transition-transform"
                  />
                </span>
                <span
                  style={{ color: 'var(--ddc-asig-text)' }}
                  className="flex-1 px-3.5 py-2.5 text-sm sm:text-[15px] font-bold leading-tight break-words"
                >
                  {asig}
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-4 flex flex-col items-center justify-center gap-6 lg:sticky lg:top-4 pt-2">
          <SpeechBubble
            paso="Paso 2 de 4"
            mensaje="Seleccione la asignatura correspondiente"
            pointer="bottom-right"
          />
          <img
            src={IMAGENES.libro}
            alt=""
            aria-hidden="true"
            width={224}
            height={224}
            loading="lazy"
            data-testid="personaje-guia"
            className="w-40 sm:w-48 lg:w-56 h-auto object-contain select-none"
          />
          {orientacionesDoc &&
            (rutaOrientaciones ? (
              <a
                href={rutaOrientaciones}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-lg bg-[#0B6875] hover:bg-[#08525C] active:scale-95 text-white font-bold text-sm sm:text-[15px] shadow-md transition-all inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
                title={`Abrir documento de orientaciones: ${orientacionesDoc.archivoPrincipal || 'Orientaciones de aplicación'}`}
              >
                <IconDocument className="w-5 h-5 text-white shrink-0" />
                <span>Orientaciones Generales</span>
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="px-5 py-2.5 rounded-lg bg-slate-400 dark:bg-slate-600 text-white font-bold text-sm sm:text-[15px] shadow-xs opacity-75 cursor-not-allowed inline-flex items-center gap-2.5"
                title="Orientaciones de aplicación próximamente disponibles"
              >
                <IconDocument className="w-5 h-5 text-white shrink-0" />
                <span>Orientaciones (próximamente)</span>
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
