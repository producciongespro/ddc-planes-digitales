import React from 'react';

/**
 * Barra superior interna del contenedor protagonista:
 * - Izquierda (Vistas 2, 3 y 4): "Volver a:" + píldoras con el color de cada selección.
 * - Derecha (Vistas 1, 2, 3 y 4): Pestaña superior integrada ("1- Ofertas educativas", etc.).
 */
export function StageTopBar({
  pasoTitulo,
  headingRef,
  ofertaSeleccionada,
  ofertaColor,
  asignaturaSeleccionada,
  asignaturaColor,
  gradoSeleccionado,
  gradoColor,
  onGoVista1,
  onGoVista2,
  onGoVista3
}) {
  const mostrarVolverA = Boolean(ofertaSeleccionada);

  return (
    <div className="flex flex-wrap-reverse sm:flex-nowrap items-start justify-between gap-2 px-4 sm:px-6 lg:px-8 pb-2 shrink-0">
      <div className="pt-3 flex flex-wrap items-center gap-2 min-h-[40px]">
        {mostrarVolverA && (
          <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-2">
            <span className="text-sm sm:text-base font-extrabold text-[var(--ddc-volver-text)] mr-0.5 select-none">
              Volver a:
            </span>

            {ofertaSeleccionada && (
              <button
                type="button"
                onClick={onGoVista1}
                style={{ backgroundColor: ofertaColor }}
                className="px-3.5 sm:px-4 py-1 rounded-full text-white text-xs sm:text-sm font-bold shadow-sm hover:brightness-110 active:scale-95 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                title={`Volver a Ofertas educativas (${ofertaSeleccionada})`}
              >
                {ofertaSeleccionada}
              </button>
            )}

            {asignaturaSeleccionada && (
              <button
                type="button"
                onClick={onGoVista2}
                style={{ backgroundColor: asignaturaColor }}
                className="px-3.5 sm:px-4 py-1 rounded-full text-white text-xs sm:text-sm font-bold shadow-sm hover:brightness-110 active:scale-95 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                title={`Volver a Asignaturas (${asignaturaSeleccionada})`}
              >
                {asignaturaSeleccionada}
              </button>
            )}

            {gradoSeleccionado && (
              <button
                type="button"
                onClick={onGoVista3}
                style={{ backgroundColor: gradoColor }}
                className="px-3.5 sm:px-4 py-1 rounded-full text-white text-xs sm:text-sm font-bold shadow-sm hover:brightness-110 active:scale-95 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                title={`Volver a Nivel (${gradoSeleccionado})`}
              >
                {gradoSeleccionado}
              </button>
            )}
          </nav>
        )}
      </div>

      <h2
        ref={headingRef}
        tabIndex={-1}
        aria-current="step"
        className="ddc-step-tab px-6 sm:px-8 py-2 sm:py-2.5 text-white font-bold text-sm sm:text-base lg:text-lg tracking-tight shrink-0 ml-auto select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        {pasoTitulo}
      </h2>
    </div>
  );
}
