import React from 'react';
import { IMAGENES } from '../utils/rutas';

/**
 * Componente institucional de Splash Screen y pantalla de contingencia por error de red.
 * Incorpora el personaje oficial libro.png sobre tarjeta institucional adaptable a modo claro/oscuro.
 */
export function SplashScreen({ error, onRetry }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#003B71] via-[#246DA0] to-[#004A8F] dark:from-[#060D1A] dark:via-[#0F2540] dark:to-[#091526] text-white p-6 select-none animate-fadeIn">
      {/* Contenedor central sobre tarjeta institucional */}
      <div className="max-w-md w-full bg-white dark:bg-[#131D30] text-slate-800 dark:text-slate-100 rounded-3xl border border-blue-100 dark:border-slate-700 shadow-2xl p-8 flex flex-col items-center text-center">
        {/* Personaje oficial DDC (libro.png) */}
        <div className="relative mb-5">
          <img
            src={IMAGENES.libro}
            alt=""
            aria-hidden="true"
            width={128}
            height={128}
            className="w-28 h-28 sm:w-32 sm:h-32 object-contain mx-auto select-none drop-shadow-md"
          />
        </div>

        {/* Título institucional */}
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight mb-1">
          Plantillas de Planeamiento Didáctico
        </h1>
        <p className="text-xs text-[#007A9E] dark:text-sky-400 uppercase tracking-widest font-bold mb-6">
          Ministerio de Educación Pública de Costa Rica
        </p>

        {/* Estado 1: Error de carga de red con botón de reintento */}
        {error ? (
          <div className="w-full flex flex-col items-center animate-fadeIn">
            <div className="p-3 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 mb-3">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <p className="text-sm font-bold text-rose-700 dark:text-rose-400 mb-1">
              Error al consultar el catálogo
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mb-5 px-2">
              {error}
            </p>
            <button
              type="button"
              onClick={onRetry}
              className="px-5 py-2.5 rounded-xl bg-[#007A9E] hover:bg-[#006280] active:bg-[#004A63] text-white font-bold text-xs shadow-lg shadow-sky-900/25 transition-all flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4 animate-spin-reverse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.85.83 6.72 2.24L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
              <span>Reintentar conexión</span>
            </button>
          </div>
        ) : (
          /* Estado 2: Cargando normalmente con Spinner */
          <div className="flex flex-col items-center">
            {/* Spinner institucional de doble anillo */}
            <div className="relative w-10 h-10 mb-4">
              <div className="absolute inset-0 rounded-full border-2 border-blue-200 dark:border-slate-700" />
              <div className="w-10 h-10 rounded-full border-2 border-transparent border-t-[#007A9E] dark:border-t-sky-400 border-r-amber-500 animate-spin" />
            </div>

            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-wide">
              Cargando catálogo curricular...
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Sincronizando 197 programas oficiales para su consulta
            </p>
          </div>
        )}
      </div>

      {/* Pie de pantalla discreto */}
      <div className="mt-6 text-center text-[11px] text-blue-100 dark:text-slate-400 tracking-wider font-medium">
        Dirección de Desarrollo Curricular · CSE Costa Rica
      </div>
    </div>
  );
}
