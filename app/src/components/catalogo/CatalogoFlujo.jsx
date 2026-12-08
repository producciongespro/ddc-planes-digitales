import React, { useEffect, useRef } from 'react';
import { getOrientacionesByOferta } from '../../data/planes2027Data';
import { useNavegacionCatalogo } from '../../hooks/useNavegacionCatalogo';
import { StageTopBar } from './StageTopBar';
import { VistaOfertas } from './VistaOfertas';
import { VistaAsignaturas } from './VistaAsignaturas';
import { VistaNivel } from './VistaNivel';
import { VistaPlantillas } from './VistaPlantillas';

/**
 * Orquestador del flujo progresivo de 4 vistas del catálogo curricular DDC.
 */
export function CatalogoFlujo({
  planes = [],
  onDownload = () => {},
  onDownloadAll = () => {},
  downloadingId = null,
  downloadNotice = null,
  resetKey = 0,
  isModalOpen = false
}) {
  const nav = useNavegacionCatalogo(planes, { resetKey, isModalOpen });
  const headingRef = useRef(null);
  const prevPasoRef = useRef(nav.pasoNumero);

  // Al cambiar de paso, mover el foco al encabezado del paso para lectores de pantalla
  useEffect(() => {
    if (prevPasoRef.current !== nav.pasoNumero) {
      prevPasoRef.current = nav.pasoNumero;
      headingRef.current?.focus();
    }
  }, [nav.pasoNumero]);

  if (!Array.isArray(planes) || planes.length === 0) {
    return (
      <section className="ddc-bevel-stage rounded-[26px] overflow-hidden flex-1 min-h-0 flex flex-col">
        <StageTopBar
          pasoTitulo={nav.pasoTitulo}
          headingRef={headingRef}
          ofertaSeleccionada={null}
          ofertaColor={nav.ofertaColor}
          asignaturaSeleccionada={null}
          asignaturaColor={nav.asignaturaColor}
          gradoSeleccionado={null}
          gradoColor={nav.gradoColor}
          onGoVista1={nav.irAVista1}
          onGoVista2={nav.irAVista2}
          onGoVista3={nav.irAVista3}
        />
        <div className="p-12 text-center flex-1 flex items-center justify-center">
          <p className="text-base sm:text-lg font-bold text-slate-600 dark:text-slate-300">
            No hay planeamientos curriculares disponibles en este momento.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="ddc-bevel-stage rounded-[26px] overflow-hidden flex-1 min-h-0 flex flex-col">
      <span className="sr-only" aria-live="polite">
        {nav.pasoTitulo}
      </span>

      <StageTopBar
        pasoTitulo={nav.pasoTitulo}
        headingRef={headingRef}
        ofertaSeleccionada={nav.ofertaSeleccionada}
        ofertaColor={nav.ofertaColor}
        asignaturaSeleccionada={nav.asignaturaSeleccionada}
        asignaturaColor={nav.asignaturaColor}
        gradoSeleccionado={
          nav.gradoSeleccionado === 'Nivel Único' || nav.gradoSeleccionado === 'Multigrado / Unidocente'
            ? null
            : nav.gradoSeleccionado
        }
        gradoColor={nav.gradoColor}
        onGoVista1={nav.irAVista1}
        onGoVista2={nav.irAVista2}
        onGoVista3={nav.irAVista3}
      />

      {nav.pasoNumero === 1 && (
        <VistaOfertas ofertas={nav.ofertasDisponibles} onSelectOferta={nav.seleccionarOferta} />
      )}
      {nav.pasoNumero === 2 && (
        <VistaAsignaturas
          asignaturas={nav.asignaturasDisponibles}
          onSelectAsignatura={nav.seleccionarAsignatura}
          orientacionesDoc={getOrientacionesByOferta(planes, nav.ofertaSeleccionada)}
        />
      )}
      {nav.pasoNumero === 3 && (
        <VistaNivel grados={nav.gradosDisponibles} onSelectGrado={nav.seleccionarGrado} />
      )}
      {nav.pasoNumero === 4 && (
        <VistaPlantillas
          doc={nav.planeamientoActivo}
          gradoColor={nav.gradoColor}
          onDownload={onDownload}
          onDownloadAll={onDownloadAll}
          downloadingId={downloadingId}
          downloadNotice={downloadNotice}
        />
      )}
    </section>
  );
}
