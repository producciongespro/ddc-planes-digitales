import React from 'react';
import { OfertaIcon } from '../Icons';
import { obtenerColorOferta } from '../../theme/paleta';
import { IMAGENES } from '../../utils/rutas';
import { SpeechBubble } from './SpeechBubble';

export function VistaOfertas({ ofertas, onSelectOferta }) {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 lg:px-12 py-4 sm:py-6 flex items-center">
      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        <div className="lg:col-span-6 flex flex-col gap-3">
          {ofertas.map((item, idx) => {
            const bgColor = obtenerColorOferta(item.ofertaCodigo, idx);
            return (
              <button
                key={item.ofertaNombre}
                type="button"
                onClick={() => onSelectOferta(item.ofertaNombre)}
                style={{ backgroundColor: bgColor }}
                className="group w-full flex items-stretch rounded-lg overflow-hidden text-white shadow-sm hover:shadow-md hover:brightness-105 active:scale-[0.99] transition-all cursor-pointer text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
              >
                <span
                  aria-hidden="true"
                  className="ddc-oferta-rail w-14 sm:w-16 flex items-center justify-center shrink-0 py-3"
                >
                  <OfertaIcon
                    ofertaCodigo={item.ofertaCodigo}
                    ofertaNombre={item.ofertaNombre}
                    className="w-6 h-6 sm:w-7 sm:h-7 text-white group-hover:scale-110 transition-transform"
                  />
                </span>
                <span className="flex-1 px-4 sm:px-5 py-3 flex items-center text-sm sm:text-base font-bold leading-snug tracking-tight">
                  {item.ofertaNombre}
                </span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-6 flex flex-col items-center justify-center gap-6">
          <SpeechBubble
            paso="Paso 1 de 4"
            mensaje="Seleccione una oferta educativa para consultar sus asignaturas"
            pointer="bottom-right"
          />
          <img
            src={IMAGENES.libro}
            alt=""
            aria-hidden="true"
            width={256}
            height={256}
            loading="lazy"
            data-testid="personaje-guia"
            className="w-44 sm:w-56 lg:w-64 h-auto object-contain select-none"
          />
        </div>
      </div>
    </div>
  );
}
