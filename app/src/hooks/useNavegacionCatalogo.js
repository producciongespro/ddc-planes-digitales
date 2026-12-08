import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  getOfertasCatalog,
  getAsignaturasByOferta,
  getGradosByOfertaAndAsignatura,
  getPlanesBySelection
} from '../data/planes2027Data';
import {
  ORDEN_OFERTAS_CODIGO,
  PALETA_DINAMICA,
  obtenerColorOferta,
  obtenerColorDinamico
} from '../theme/paleta';

/**
 * Hook de navegación progresiva en 4 vistas:
 * 1. Ofertas educativas → 2. Asignatura → 3. Nivel → 4. Plantillas
 *
 * Centraliza el estado de selección, los selectores memoizados,
 * el orden institucional y el retroceso con la tecla Escape.
 */
const GRADOS_VIRTUALES = new Set(['Nivel Único', 'Multigrado / Unidocente']);

export function useNavegacionCatalogo(planes = [], { resetKey = 0, isModalOpen = false } = {}) {
  const [ofertaSeleccionada, setOfertaSeleccionada] = useState(null);
  const [asignaturaSeleccionada, setAsignaturaSeleccionada] = useState(null);
  const [gradoSeleccionado, setGradoSeleccionado] = useState(null);
  const [prevResetKey, setPrevResetKey] = useState(resetKey);

  if (resetKey !== prevResetKey) {
    setPrevResetKey(resetKey);
    if (resetKey > 0) {
      setOfertaSeleccionada(null);
      setAsignaturaSeleccionada(null);
      setGradoSeleccionado(null);
    }
  }

  const handleStepBack = useCallback(() => {
    if (gradoSeleccionado) {
      if (GRADOS_VIRTUALES.has(gradoSeleccionado)) {
        setAsignaturaSeleccionada(null);
        setGradoSeleccionado(null);
      } else {
        setGradoSeleccionado(null);
      }
    } else if (asignaturaSeleccionada) {
      setAsignaturaSeleccionada(null);
    } else if (ofertaSeleccionada) {
      setOfertaSeleccionada(null);
    }
  }, [gradoSeleccionado, asignaturaSeleccionada, ofertaSeleccionada]);

  useEffect(() => {
    if (isModalOpen || (!ofertaSeleccionada && !asignaturaSeleccionada && !gradoSeleccionado)) {
      return undefined;
    }
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleStepBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, ofertaSeleccionada, asignaturaSeleccionada, gradoSeleccionado, handleStepBack]);

  const ofertasDisponibles = useMemo(() => {
    const ofertas = getOfertasCatalog(planes).filter((o) => Boolean(o.ofertaNombre));
    return [...ofertas].sort((a, b) => {
      const idxA = ORDEN_OFERTAS_CODIGO.indexOf(a.ofertaCodigo);
      const idxB = ORDEN_OFERTAS_CODIGO.indexOf(b.ofertaCodigo);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.ofertaNombre.localeCompare(b.ofertaNombre, 'es');
    });
  }, [planes]);

  const asignaturasDisponibles = useMemo(
    () => getAsignaturasByOferta(planes, ofertaSeleccionada),
    [planes, ofertaSeleccionada]
  );

  const gradosDisponibles = useMemo(
    () => getGradosByOfertaAndAsignatura(planes, ofertaSeleccionada, asignaturaSeleccionada),
    [planes, ofertaSeleccionada, asignaturaSeleccionada]
  );

  const ofertaColor = useMemo(() => {
    if (!ofertaSeleccionada) return PALETA_DINAMICA[0];
    const idx = ofertasDisponibles.findIndex((o) => o.ofertaNombre === ofertaSeleccionada);
    const item = idx !== -1 ? ofertasDisponibles[idx] : null;
    return obtenerColorOferta(item?.ofertaCodigo, idx !== -1 ? idx : 0);
  }, [ofertaSeleccionada, ofertasDisponibles]);

  const asignaturaColor = useMemo(() => {
    if (!asignaturaSeleccionada) return PALETA_DINAMICA[0];
    const idx = asignaturasDisponibles.indexOf(asignaturaSeleccionada);
    return obtenerColorDinamico(idx !== -1 ? idx : 0);
  }, [asignaturaSeleccionada, asignaturasDisponibles]);

  const gradoColor = useMemo(() => {
    if (!gradoSeleccionado) return PALETA_DINAMICA[0];
    const idx = gradosDisponibles.indexOf(gradoSeleccionado);
    return obtenerColorDinamico(idx !== -1 ? idx : 0);
  }, [gradoSeleccionado, gradosDisponibles]);

  const planeamientoActivo = useMemo(() => {
    const coincidencias = getPlanesBySelection(
      planes,
      ofertaSeleccionada,
      asignaturaSeleccionada,
      gradoSeleccionado
    );
    if (coincidencias.length === 0) return null;
    if (coincidencias.length === 1) return coincidencias[0];

    const archivosConsolidados = coincidencias.flatMap((c) =>
      Array.isArray(c.archivos) ? c.archivos : []
    );
    return {
      ...coincidencias[0],
      archivos: archivosConsolidados
    };
  }, [planes, ofertaSeleccionada, asignaturaSeleccionada, gradoSeleccionado]);

  const pasoNumero = !ofertaSeleccionada ? 1 : !asignaturaSeleccionada ? 2 : !gradoSeleccionado ? 3 : 4;

  const pasoTitulo =
    pasoNumero === 1
      ? '1- Ofertas educativas'
      : pasoNumero === 2
        ? '2- Asignatura'
        : pasoNumero === 3
          ? '3- Nivel'
          : '4- Plantillas';

  const seleccionarOferta = useCallback((nombre) => {
    setOfertaSeleccionada(nombre);
    setAsignaturaSeleccionada(null);
    setGradoSeleccionado(null);
  }, []);

  const seleccionarAsignatura = useCallback(
    (nombre) => {
      setAsignaturaSeleccionada(nombre);
      const grados = getGradosByOfertaAndAsignatura(planes, ofertaSeleccionada, nombre);
      if (grados.length === 1 && GRADOS_VIRTUALES.has(grados[0])) {
        setGradoSeleccionado(grados[0]);
      } else {
        setGradoSeleccionado(null);
      }
    },
    [planes, ofertaSeleccionada]
  );

  const seleccionarGrado = useCallback((nombre) => {
    setGradoSeleccionado(nombre);
  }, []);

  const irAVista1 = useCallback(() => {
    setOfertaSeleccionada(null);
    setAsignaturaSeleccionada(null);
    setGradoSeleccionado(null);
  }, []);

  const irAVista2 = useCallback(() => {
    setAsignaturaSeleccionada(null);
    setGradoSeleccionado(null);
  }, []);

  const irAVista3 = useCallback(() => {
    setGradoSeleccionado(null);
  }, []);

  return {
    ofertaSeleccionada,
    asignaturaSeleccionada,
    gradoSeleccionado,
    ofertasDisponibles,
    asignaturasDisponibles,
    gradosDisponibles,
    ofertaColor,
    asignaturaColor,
    gradoColor,
    planeamientoActivo,
    pasoNumero,
    pasoTitulo,
    seleccionarOferta,
    seleccionarAsignatura,
    seleccionarGrado,
    irAVista1,
    irAVista2,
    irAVista3
  };
}
