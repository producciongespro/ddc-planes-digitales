import React, { useState, useEffect, useMemo } from 'react';
import { AsignaturaIcon, OfertaIcon, IconDownload, IconDocument } from './Icons';

const ordenPreescolar = [
  'Materno Infantil (Interactivo I)',
  'Interactivo II',
  'Transición',
  'Grupo Heterogéneo'
];

export const ordenarGrados = (a, b) => {
  const indicePreescolarA = ordenPreescolar.indexOf(a);
  const indicePreescolarB = ordenPreescolar.indexOf(b);
  if (indicePreescolarA !== -1 || indicePreescolarB !== -1) {
    if (indicePreescolarA === -1) return 1;
    if (indicePreescolarB === -1) return -1;
    return indicePreescolarA - indicePreescolarB;
  }

  const numeroA = Number(a.match(/\bAño \((\d{1,2})°\)$/)?.[1] || a.match(/(\d{1,2})°/)?.[1]);
  const numeroB = Number(b.match(/\bAño \((\d{1,2})°\)$/)?.[1] || b.match(/(\d{1,2})°/)?.[1]);
  const esAnioA = numeroA >= 1 && numeroA <= 12;
  const esAnioB = numeroB >= 1 && numeroB <= 12;
  if (esAnioA || esAnioB) {
    if (!esAnioA) return 1;
    if (!esAnioB) return -1;
    return numeroA - numeroB;
  }

  return a.localeCompare(b, 'es');
};

// Paleta institucional sólida basada en las 4 propuestas de Diseño (documentacion/diseño/nueva/)
export const PALETA_OFERTAS = {
  PREESCOLAR: '#DC8B1B',
  'I-II-CICLOS': '#2277B8',
  'III-DIVERSIFICADA': '#4A4B9F',
  EPJA: '#359A84',
  ESPECIAL: '#6A4196',
  INTERCULTURAL: '#DC3B53',
  UNIDOCENTES: '#0B6875'
};

export const PALETA_DINAMICA = [
  '#0B6875', // Petróleo
  '#359A84', // Verde azulado
  '#2277B8', // Azul medio
  '#6A4196', // Morado
  '#DC3B53', // Rojo coral
  '#DC8B1B', // Ámbar
  '#1E98C2', // Celeste
  '#4A4B9F'  // Índigo
];

// Conservado por compatibilidad con pruebas unitarias existentes
export const BUTTON_3D_THEMES = PALETA_DINAMICA.map((hex, idx) => ({
  key: `theme-${idx}`,
  hex,
  classes: ''
}));

const ORDEN_OFERTAS_CODIGO = [
  'PREESCOLAR',
  'I-II-CICLOS',
  'III-DIVERSIFICADA',
  'EPJA',
  'ESPECIAL',
  'INTERCULTURAL',
  'UNIDOCENTES'
];

function obtenerColorOferta(ofertaCodigo = '', index = 0) {
  if (ofertaCodigo && PALETA_OFERTAS[ofertaCodigo]) {
    return PALETA_OFERTAS[ofertaCodigo];
  }
  return PALETA_DINAMICA[Math.max(0, index) % PALETA_DINAMICA.length];
}

function obtenerColorDinamico(index = 0) {
  return PALETA_DINAMICA[Math.max(0, index) % PALETA_DINAMICA.length];
}

// Conservado por compatibilidad con pruebas unitarias existentes
export function obtenerZonasOrbitales(items = []) {
  const total = items.length;
  const topItems = [];
  const leftItems = items.slice(0, Math.ceil(total / 2)).map((item, i) => ({ item, globalIndex: i }));
  const rightItems = items.slice(Math.ceil(total / 2)).map((item, i) => ({ item, globalIndex: Math.ceil(total / 2) + i }));
  const bottomItems = [];
  return { topItems, leftItems, rightItems, bottomItems };
}

// Extrae el numeral (1°..12°) o sigla corta para la caja izquierda en Vista 3 (Grado)
function obtenerInsigniaGrado(grado = '') {
  const matchGrado = String(grado).match(/(\d{1,2})°/);
  if (matchGrado) return `${matchGrado[1]}°`;

  const limpio = String(grado).trim();
  if (/interactivo\s*i\b/i.test(limpio)) return 'I';
  if (/interactivo\s*ii\b/i.test(limpio)) return 'II';
  if (/transici/i.test(limpio)) return 'T';
  if (/heterog/i.test(limpio)) return 'GH';

  const palabras = limpio
    .replace(/[()]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !/^(del|los|las|para|con|por)$/i.test(w));
  if (palabras.length >= 2) {
    return `${palabras[0][0]}${palabras[1][0]}`.toUpperCase();
  }
  return (limpio.slice(0, 2) || 'G').toUpperCase();
}

/**
 * Globo de diálogo del personaje en CSS puro.
 */
function SpeechBubble({ paso, mensaje, pointer = 'bottom-right', className = '' }) {
  const pointerClass =
    pointer === 'left'
      ? 'ddc-speech-bubble--left'
      : pointer === 'bottom-left'
        ? 'ddc-speech-bubble--bottom-left'
        : 'ddc-speech-bubble--bottom-right';

  return (
    <div className={`ddc-speech-bubble ${pointerClass} px-5 sm:px-6 py-4 text-center max-w-md ${className}`}>
      <p className="text-sm sm:text-base lg:text-[17px] font-bold leading-snug">
        <span style={{ color: 'var(--ddc-bubble-step)' }}>{paso}</span>
        <span className="mx-1.5" style={{ color: 'var(--ddc-bubble-text)' }}>•</span>
        <span style={{ color: 'var(--ddc-bubble-text)' }}>{mensaje}</span>
      </p>
    </div>
  );
}

/**
 * Barra superior interna del contenedor protagonista:
 * - Izquierda (Vistas 2, 3 y 4): "Volver a:" + píldoras con el color exacto de cada selección.
 * - Derecha (Vistas 1, 2, 3 y 4): Pestaña superior integrada ("1- Ofertas educativas", etc.).
 */
function StageTopBar({
  pasoTitulo,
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
      {/* Izquierda: Migas de pan "Volver a:" */}
      <div className="pt-3 flex flex-wrap items-center gap-2 min-h-[40px]">
        {mostrarVolverA && (
          <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-2">
            <span className="text-sm sm:text-base font-extrabold text-[#0099A8] dark:text-sky-400 mr-0.5 select-none">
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
                title={`Volver a Grados (${gradoSeleccionado})`}
              >
                {gradoSeleccionado}
              </button>
            )}
          </nav>
        )}
      </div>

      {/* Derecha: Pestaña superior integrada al borde superior del contenedor */}
      <h2 className="ddc-step-tab px-6 sm:px-8 py-2 sm:py-2.5 text-white font-bold text-sm sm:text-base lg:text-lg tracking-tight shrink-0 ml-auto select-none">
        {pasoTitulo}
      </h2>
    </div>
  );
}

export function GeneralTable({
  planes = [],
  onDownload = () => {},
  onDownloadAll = () => {},
  downloadingId = null,
  downloadNotice = null,
  resetKey = 0
}) {
  const [ofertaSeleccionada, setOfertaSeleccionada] = useState(null);
  const [asignaturaSeleccionada, setAsignaturaSeleccionada] = useState(null);
  const [gradoSeleccionado, setGradoSeleccionado] = useState(null);

  // Reiniciar a la Vista 1 cuando el usuario hace clic en el Header (cambia resetKey)
  useEffect(() => {
    if (resetKey > 0) {
      setOfertaSeleccionada(null);
      setAsignaturaSeleccionada(null);
      setGradoSeleccionado(null);
    }
  }, [resetKey]);

  // Navegación hacia atrás con tecla Escape
  const handleStepBack = () => {
    if (gradoSeleccionado) {
      setGradoSeleccionado(null);
    } else if (asignaturaSeleccionada) {
      setAsignaturaSeleccionada(null);
    } else if (ofertaSeleccionada) {
      setOfertaSeleccionada(null);
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && (ofertaSeleccionada || asignaturaSeleccionada || gradoSeleccionado)) {
        if (document.querySelector('[role="dialog"]')) return;
        handleStepBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // 1. Ofertas Educativas presentes en `planes`
  const ofertasDisponibles = useMemo(() => {
    const map = new Map();
    planes.forEach((p) => {
      if (p?.ofertaNombre && !map.has(p.ofertaNombre)) {
        map.set(p.ofertaNombre, {
          ofertaNombre: p.ofertaNombre,
          ofertaCodigo: p.ofertaCodigo || '',
          ofertaBadgeColor: p.ofertaBadgeColor || ''
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => {
      const idxA = ORDEN_OFERTAS_CODIGO.indexOf(a.ofertaCodigo);
      const idxB = ORDEN_OFERTAS_CODIGO.indexOf(b.ofertaCodigo);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.ofertaNombre.localeCompare(b.ofertaNombre, 'es');
    });
  }, [planes]);

  // 2. Asignaturas únicas de la Oferta seleccionada (ordenadas alfabéticamente en español)
  const asignaturasDisponibles = useMemo(() => {
    if (!ofertaSeleccionada) return [];
    const setAsig = new Set();
    planes.forEach((p) => {
      if (p?.ofertaNombre === ofertaSeleccionada && p?.asignatura) {
        setAsig.add(p.asignatura);
      }
    });
    return Array.from(setAsig).sort((a, b) => a.localeCompare(b, 'es'));
  }, [planes, ofertaSeleccionada]);

  // 3. Grados únicos de la Oferta + Asignatura seleccionadas
  const gradosDisponibles = useMemo(() => {
    if (!ofertaSeleccionada || !asignaturaSeleccionada) return [];
    const setGrados = new Set();
    planes.forEach((p) => {
      if (
        p?.ofertaNombre === ofertaSeleccionada &&
        p?.asignatura === asignaturaSeleccionada &&
        p?.grado
      ) {
        setGrados.add(p.grado);
      }
    });
    return Array.from(setGrados).sort(ordenarGrados);
  }, [planes, ofertaSeleccionada, asignaturaSeleccionada]);

  // 4. Colores exactos de las selecciones activas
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

  // 5. Registro curricular activo en Vista 4 (Contenido)
  const planeamientoActivo = useMemo(() => {
    if (!ofertaSeleccionada || !asignaturaSeleccionada || !gradoSeleccionado) return null;
    const coincidencias = planes.filter(
      (p) =>
        p?.ofertaNombre === ofertaSeleccionada &&
        p?.asignatura === asignaturaSeleccionada &&
        p?.grado === gradoSeleccionado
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

  const pasoTitulo = !ofertaSeleccionada
    ? '1- Ofertas educativas'
    : !asignaturaSeleccionada
      ? '2- Asignatura'
      : !gradoSeleccionado
        ? '3- Grado'
        : '4- Contenido';

  const handleGoVista1 = () => {
    setOfertaSeleccionada(null);
    setAsignaturaSeleccionada(null);
    setGradoSeleccionado(null);
  };

  const handleGoVista2 = () => {
    setAsignaturaSeleccionada(null);
    setGradoSeleccionado(null);
  };

  const handleGoVista3 = () => {
    setGradoSeleccionado(null);
  };

  // Estado vacío si no hay planeamientos cargados
  if (!Array.isArray(planes) || planes.length === 0) {
    return (
      <section className="ddc-bevel-stage rounded-[26px] overflow-hidden flex-1 min-h-0 flex flex-col">
        <StageTopBar
          pasoTitulo={pasoTitulo}
          ofertaSeleccionada={null}
          ofertaColor={ofertaColor}
          asignaturaSeleccionada={null}
          asignaturaColor={asignaturaColor}
          gradoSeleccionado={null}
          gradoColor={gradoColor}
          onGoVista1={handleGoVista1}
          onGoVista2={handleGoVista2}
          onGoVista3={handleGoVista3}
        />
        <div className="p-12 text-center flex-1 flex items-center justify-center">
          <p className="text-base sm:text-lg font-bold text-slate-600 dark:text-slate-300">
            No hay planeamientos curriculares disponibles en este momento.
          </p>
        </div>
      </section>
    );
  }

  // ============================================================================
  // VISTA 1: 1- Ofertas educativas (Lista vertical izquierda + Globo y libro.png derecha)
  // ============================================================================
  const renderVistaOfertas = () => (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 lg:px-12 py-4 sm:py-6 flex items-center">
      <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        {/* Columna izquierda: 7 botones rectangulares con franja lateral izquierda */}
        <div className="lg:col-span-6 flex flex-col gap-3">
          {ofertasDisponibles.map((item, idx) => {
            const bgColor = obtenerColorOferta(item.ofertaCodigo, idx);
            return (
              <button
                key={item.ofertaNombre}
                type="button"
                onClick={() => {
                  setOfertaSeleccionada(item.ofertaNombre);
                  setAsignaturaSeleccionada(null);
                  setGradoSeleccionado(null);
                }}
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

        {/* Columna derecha: Globo de diálogo + personaje libro.png */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center gap-6">
          <SpeechBubble
            paso="Paso 1 de 4"
            mensaje="Seleccione una oferta educativa para consultar sus asignaturas"
            pointer="bottom-right"
          />
          <img
            src="/assets/images/libro.png"
            alt="Personaje guía de Ofertas Educativas"
            className="w-44 sm:w-56 lg:w-64 h-auto object-contain select-none"
          />
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // VISTA 2: 2- Asignatura (Grilla 2 cols izquierda + Globo y libro.png derecha)
  // ============================================================================
  const renderVistaAsignaturas = () => (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 lg:px-10 py-3 sm:py-5">
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Columna izquierda: Grilla de 2 columnas con tarjetas gris-celeste y cuadro de color */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {asignaturasDisponibles.map((asig, idx) => {
            const color = obtenerColorDinamico(idx);
            return (
              <button
                key={asig}
                type="button"
                onClick={() => {
                  setAsignaturaSeleccionada(asig);
                  setGradoSeleccionado(null);
                }}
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

        {/* Columna derecha: Globo de diálogo + personaje libro.png */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center gap-6 lg:sticky lg:top-4 pt-2">
          <SpeechBubble
            paso="Paso 2 de 4"
            mensaje="Seleccione la asignatura o área curricular"
            pointer="bottom-right"
          />
          <img
            src="/assets/images/libro.png"
            alt="Personaje guía de Asignaturas"
            className="w-40 sm:w-48 lg:w-56 h-auto object-contain select-none"
          />
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // VISTA 3: 3- Grado (Botones horizontales arriba + libro.png y globo abajo)
  // ============================================================================
  const renderVistaGrado = () => (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-8 flex flex-col justify-between gap-8">
      {/* Fila horizontal centrada de botones de grado */}
      <div className="w-full max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-3.5 sm:gap-4 pt-2">
        {gradosDisponibles.map((grado, idx) => {
          const color = obtenerColorDinamico(idx);
          return (
            <button
              key={grado}
              type="button"
              onClick={() => setGradoSeleccionado(grado)}
              style={{ borderColor: color }}
              className="group inline-flex items-stretch rounded-md border-2 overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
            >
              <span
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

      {/* Zona inferior: libro.png a la izquierda + globo a la derecha */}
      <div className="w-full max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8 pb-4">
        <img
          src="/assets/images/libro.png"
          alt="Personaje guía de Grado"
          className="w-44 sm:w-52 lg:w-60 h-auto object-contain select-none shrink-0"
        />
        <SpeechBubble
          paso="Paso 3 de 4"
          mensaje="Seleccione el grado, nivel o subárea"
          pointer="left"
        />
      </div>
    </div>
  );

  // ============================================================================
  // VISTA 4: 4- Contenido (Tabla con color dinámico del grado + Globo, libro.png y Descargar todo)
  // ============================================================================
  const renderVistaContenido = () => {
    const doc = planeamientoActivo;
    const archivos = Array.isArray(doc?.archivos) ? doc.archivos : [];
    const avisoTexto =
      downloadNotice && typeof downloadNotice === 'object'
        ? downloadNotice.id === doc?.id
          ? downloadNotice.message
          : ''
        : typeof downloadNotice === 'string'
          ? downloadNotice
          : '';

    const formatearNombreEditorial = (nombreArchivo = '') => {
      const sinExt = nombreArchivo.replace(/\.[^/.]+$/, '');
      if (!sinExt) return nombreArchivo;
      return sinExt
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase());
    };

    return (
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-8 lg:px-10 py-3 sm:py-5">
        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Columna izquierda: Tabla CONTENIDO DESCARGABLE con color dinámico del grado */}
          <div className="lg:col-span-8 flex flex-col min-w-0">
            <div data-contenido-table-card="true" className="w-full flex flex-col">
              {/* Encabezado de tabla en el color dinámico del grado seleccionado */}
              <div
                style={{ backgroundColor: gradoColor }}
                className="rounded-lg px-4 sm:px-6 py-3 text-white flex items-center justify-between gap-3 shadow-sm"
              >
                <span className="text-sm sm:text-base font-black uppercase tracking-wide">
                  CONTENIDO DESCARGABLE
                </span>
                <span className="text-xs sm:text-sm font-bold whitespace-nowrap pl-3 border-l border-white/35">
                  {archivos.length}{' '}
                  {archivos.length === 1 ? 'documento disponible' : 'documentos disponibles'}
                </span>
              </div>

              {/* Lista de archivos con separador inferior del color del grado */}
              <div data-contenido-table-scroll="true" className="mt-2 divide-y-0 flex flex-col flex-1 min-h-0 overflow-y-auto">
                {archivos.length > 0 ? (
                  archivos.map((arch, idx) => {
                    const tipoDoc = (arch.tipo || 'ZIP').toUpperCase();
                    const tituloLegible = formatearNombreEditorial(arch.nombre);
                    return (
                      <div
                        key={`${arch.nombre || 'archivo'}-${idx}`}
                        style={{ borderBottomColor: gradoColor }}
                        className="flex items-center justify-between gap-3 py-3 px-2 border-b-[3px] shadow-[0_3px_4px_-3px_rgba(0,0,0,0.22)] hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="text-slate-400 dark:text-slate-500 pr-2 border-r border-slate-300 dark:border-slate-600 shrink-0">
                            <IconDocument className="w-5 h-5" />
                          </span>
                          <div className="min-w-0">
                            <p
                              className="text-sm sm:text-base font-bold text-[#00769A] dark:text-sky-300 break-words leading-snug"
                              title={arch.nombre}
                            >
                              {tituloLegible}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDownload(doc, arch)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#565B64] hover:bg-[#3F444C] dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-bold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer shrink-0 whitespace-nowrap"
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

            {/* Nota inferior de ayuda / estado de descarga */}
            {doc && archivos.length > 0 && (
              <div className="mt-5 text-sm sm:text-[15px] font-bold text-[#00769A] dark:text-sky-300">
                {avisoTexto ? (
                  <p role="status">{avisoTexto}</p>
                ) : (
                  <p>
                    Puede descargar cada documento individualmente o todos los documentos de este nivel.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Columna derecha: Globo + libro.png + Botón Descargar todo */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center gap-5 pt-2">
            <SpeechBubble
              paso="Paso 4 de 4"
              mensaje="Descargue los archivos curriculares oficiales"
              pointer="bottom-left"
            />
            <img
              src="/assets/images/libro.png"
              alt="Personaje guía de Contenido Descargable"
              className="w-40 sm:w-48 lg:w-52 h-auto object-contain select-none"
            />
            {doc && archivos.length > 0 && (
              <button
                type="button"
                onClick={() => onDownloadAll(doc)}
                disabled={Boolean(downloadingId)}
                className="px-6 py-2.5 rounded-lg bg-[#2277B8] hover:bg-[#1B6399] active:scale-95 text-white font-bold text-sm sm:text-base shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all inline-flex items-center gap-2.5 cursor-pointer"
                title={`Solicitar la descarga de los ${archivos.length} archivos de ${doc.asignatura} (${doc.grado})`}
              >
                <IconDownload className="w-5 h-5 text-white shrink-0" />
                <span>
                  {downloadingId === doc.id
                    ? 'Solicitando descargas...'
                    : `Descargar todo (${archivos.length})`}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="ddc-bevel-stage rounded-[26px] overflow-hidden flex-1 min-h-0 flex flex-col">
      <StageTopBar
        pasoTitulo={pasoTitulo}
        ofertaSeleccionada={ofertaSeleccionada}
        ofertaColor={ofertaColor}
        asignaturaSeleccionada={asignaturaSeleccionada}
        asignaturaColor={asignaturaColor}
        gradoSeleccionado={gradoSeleccionado}
        gradoColor={gradoColor}
        onGoVista1={handleGoVista1}
        onGoVista2={handleGoVista2}
        onGoVista3={handleGoVista3}
      />

      {!ofertaSeleccionada && renderVistaOfertas()}
      {ofertaSeleccionada && !asignaturaSeleccionada && renderVistaAsignaturas()}
      {ofertaSeleccionada && asignaturaSeleccionada && !gradoSeleccionado && renderVistaGrado()}
      {ofertaSeleccionada && asignaturaSeleccionada && gradoSeleccionado && renderVistaContenido()}
    </section>
  );
}
