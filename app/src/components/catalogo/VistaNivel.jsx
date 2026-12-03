import React from 'react';
import { obtenerColorDinamico } from '../../theme/paleta';
import { obtenerInsigniaGrado } from '../../utils/formato';
import { IMAGENES } from '../../utils/rutas';
import { SpeechBubble } from './SpeechBubble';

export function VistaNivel({ grados, onSelectGrado }) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-8 flex flex-col justify-between gap-8">
      <div className="w-full max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-3.5 sm:gap-4 pt-2">
        {grados.map((grado, idx) => {
          const color = obtenerColorDinamico(idx);
          return (
            <button
              key={grado}
              type="button"
              onClick={() => onSelectGrado(grado)}
              style={{ borderColor: color }}
              className="group inline-flex items-stretch rounded-md border-2 overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
            >
              <span
                aria-hidden="true"
                style={{ color }}
                className="bg-white dark:bg-[#0F172A] px-3 py-2 flex items-center justify-center font-black text-base sm:text-lg min-w-[44px]"
              >
                {obtenerInsigniaGrado(grado)}
              </span>
              <span
                style={{ backgroundColor: color }}
                className="px-4 py-2 text-white font-bold text-sm sm:text-base flex items-center"
              >
                {grado}
              </span>
            </button>
          );
        })}
      </div>

      <div className="w-full max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8 pb-4">
        <img
          src={IMAGENES.libro}
          alt=""
          aria-hidden="true"
          width={240}
          height={240}
          loading="lazy"
          data-testid="personaje-guia"
          className="w-44 sm:w-52 lg:w-60 h-auto object-contain select-none shrink-0"
        />
        <SpeechBubble paso="Paso 3 de 4" mensaje="Seleccione el nivel correspondiente" pointer="left" />
      </div>
    </div>
  );
}
