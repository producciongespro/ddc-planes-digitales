import React from 'react';
import appVersion from '../data/version.json';
import { IMAGENES } from '../utils/rutas';

export function Header({ onGoHome, onOpenAbout, isDark = false, onToggleTheme = () => {} }) {
  return (
    <header
      role="banner"
      className="relative w-full ddc-shell-bg flex-shrink-0 z-20"
    >
      <div className="max-w-[1440px] w-full mx-auto flex items-stretch justify-between gap-2 sm:gap-4 pr-3 sm:pr-5 lg:pr-8">
        {/* Banda azul institucional esculpida en CSS (clic vuelve a Vista 1: Ofertas Educativas) */}
        <button
          type="button"
          onClick={onGoHome}
          title="Volver al inicio (Ofertas Educativas)"
          aria-label="Volver al inicio de Ofertas Educativas"
          className="ddc-header-band flex-1 max-w-[76%] sm:max-w-[74%] flex items-center gap-3 sm:gap-5 px-4 sm:px-7 lg:px-9 py-2.5 sm:py-3 text-left cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 transition-opacity hover:opacity-95"
        >
          {/* Escudo / Banner oficial del MEP */}
          <div className="flex items-center shrink-0 pr-3 sm:pr-5 border-r-2 border-black/25">
            <img
              src={IMAGENES.header}
              alt="Ministerio de Educación Pública · Gobierno de Costa Rica"
              width={160}
              height={48}
              className="w-16 sm:w-auto h-auto sm:h-11 md:h-12 object-contain block select-none rounded-sm"
            />
          </div>

          {/* Título oficial institucional (sin tooltip/hint) */}
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <h1 className="text-sm sm:text-lg md:text-xl lg:text-2xl xl:text-[26px] font-bold tracking-tight text-white leading-tight truncate">
              {appVersion.heroTitulo || 'Plantillas de Planeamiento Didáctico'}
            </h1>
          </div>
        </button>

        {/* Zona derecha sobre el fondo del App Shell: Oscuro/Claro + Acerca de apilados y ¡Califícame! */}
        <div className="flex items-center gap-2.5 sm:gap-4 py-1.5 shrink-0">
          {/* Columna vertical: Oscuro/Claro arriba, Acerca de abajo */}
          <div className="flex flex-col justify-center gap-1.5">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              title={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="group inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1E6B9E] dark:text-sky-300 hover:opacity-85 transition-opacity cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md"
            >
              <span className="w-6 h-6 rounded-md bg-[#246DA0] dark:bg-sky-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                {isDark ? (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  </svg>
                )}
              </span>
              <span className="hidden xs:inline sm:inline leading-none">
                {isDark ? 'Claro' : 'Oscuro'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAbout}
              title="Conocer más acerca de Plantillas de Planeamiento Didáctico y la DDC"
              aria-label="Acerca de Plantillas de Planeamiento Didáctico"
              className="group inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#1E6B9E] dark:text-sky-300 hover:opacity-85 transition-opacity cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-md"
            >
              <span className="w-6 h-6 rounded-md bg-[#246DA0] dark:bg-sky-700 text-white flex items-center justify-center shrink-0 shadow-xs text-xs font-black" aria-hidden="true">
                i
              </span>
              <span className="hidden xs:inline sm:inline leading-none">
                Acerca de
              </span>
            </button>
          </div>

          {/* Botón ¡Califícame! */}
          <a
            href="https://www.google.com"
            target="_blank"
            rel="noopener noreferrer"
            title="Califique este servicio institucional. Su opinión es importante"
            className="inline-flex items-center transition-transform hover:scale-105 active:scale-95 drop-shadow-sm"
          >
            <img
              src={IMAGENES.calificame}
              alt="¡Califícame!"
              width={64}
              height={48}
              loading="lazy"
              className="w-16 sm:w-auto h-auto sm:h-11 md:h-12 object-contain block select-none"
            />
          </a>
        </div>
      </div>
    </header>
  );
}
