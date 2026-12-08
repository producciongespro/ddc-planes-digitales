import React, { useEffect, useRef } from 'react';
import appVersion from '../data/version.json';
import {
  IconInfo,
  IconClose,
  IconInstitucion,
  IconOrientacion,
  OfertaIcon,
  IconArchiveZip,
  IconEducacionCivica,
  IconMail,
  IconUsers
} from './Icons';

const CREDITOS = [
  {
    nombre: 'Tatiana Navarro Mata',
    rol: 'Profesional Servicio Civil 2 - Investigación Educativa',
    dependencia: 'Dirección de Desarrollo Curricular'
  },
  {
    nombre: 'Christian Vargas Rojas',
    rol: 'Diseñador gráfico publicitario',
    dependencia: 'Departamento de Gestión y Producción - MEP'
  },
  {
    nombre: 'Christian Vargas Araya',
    rol: 'Ing. Sistemas Informáticos',
    dependencia: 'Departamento de Gestión y Producción - MEP'
  }
];

export function AboutModal({ isOpen, onClose }) {
  const dialogRef = useRef(null);
  const primaryBtnRef = useRef(null);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    closingRef.current = false;
    const previousFocus = document.activeElement;
    const dialog = dialogRef.current;

    if (dialog) {
      if (typeof dialog.showModal === 'function') {
        try {
          if (!dialog.open) {
            dialog.showModal();
          }
        } catch {
          dialog.setAttribute('open', '');
        }
      } else {
        dialog.setAttribute('open', '');
      }
    }

    primaryBtnRef.current?.focus();

    const triggerClose = () => {
      if (closingRef.current) return;
      closingRef.current = true;
      onCloseRef.current?.();
    };

    const handleCancel = (e) => {
      e.preventDefault();
      triggerClose();
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        triggerClose();
      }
    };

    dialog?.addEventListener('cancel', handleCancel);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      dialog?.removeEventListener('cancel', handleCancel);
      window.removeEventListener('keydown', handleKeyDown);

      if (dialog && dialog.open && typeof dialog.close === 'function') {
        try {
          dialog.close();
        } catch {
          dialog.removeAttribute('open');
        }
      }

      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const versionCompleta =
    appVersion.versionCompleta ||
    (appVersion.compilado
      ? String(appVersion.compilado).startsWith('.')
        ? `${appVersion.version}${appVersion.compilado}`
        : `${appVersion.version}.${appVersion.compilado}`
      : appVersion.version);

  const handleCloseClick = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    onClose();
  };

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      handleCloseClick();
    }
  };

  return (
    /* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby="modal-about-title"
      aria-describedby="modal-about-purpose"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 m-0 w-full h-full max-w-none max-h-none bg-[#0B1220]/70 backdrop-blur-xs p-2.5 sm:p-4 md:p-6 flex items-center justify-center overflow-hidden backdrop:bg-[#0B1220]/70"
    >
      <div className="bg-[var(--ddc-card-bg)] text-slate-800 dark:text-slate-100 rounded-[26px] shadow-[0_20px_50px_rgba(15,42,62,0.28)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.68)] border-[1.5px] border-[var(--ddc-card-border)] w-full max-w-2xl max-h-[calc(100dvh-1.25rem)] sm:max-h-[90dvh] flex flex-col overflow-hidden">
        <div className="bg-[var(--ddc-header-blue)] border-b-[3px] border-[#007A9E] dark:border-[#0369A1] px-5 sm:px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              aria-hidden="true"
              className="bg-[#007A9E] dark:bg-[#0369A1] border border-white/25 text-white p-2 rounded-xl shrink-0"
            >
              <IconInfo className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="modal-about-title" className="text-sm sm:text-base font-bold tracking-tight text-white">
                Acerca de Plantillas de Planeamiento Didáctico
              </h2>
              <p className="text-xs text-[#E8F4FA]">Dirección de Desarrollo Curricular (DDC) · MEP Costa Rica</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCloseClick}
            className="min-w-9 min-h-9 p-2 rounded-lg text-white bg-black/15 hover:bg-black/25 flex items-center justify-center shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            aria-label="Cerrar modal"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 flex-1 min-h-0 overflow-y-auto space-y-4 sm:space-y-5 text-sm leading-relaxed focus:outline-none">
          <section aria-labelledby="modal-about-sec-purpose">
            <div className="flex items-center gap-2.5 mb-1.5">
              <span
                aria-hidden="true"
                className="w-7 h-7 rounded-lg bg-[#2277B8] text-white flex items-center justify-center shrink-0 shadow-xs"
              >
                <IconInstitucion className="w-4 h-4" />
              </span>
              <h3
                id="modal-about-sec-purpose"
                className="text-xs font-extrabold uppercase tracking-wider text-[#00769A] dark:text-sky-300"
              >
                Propósito del Repositorio
              </h3>
            </div>
            <p
              id="modal-about-purpose"
              className="text-slate-700 dark:text-slate-200 text-xs sm:text-sm leading-relaxed"
            >
              Este repositorio es el espacio oficial del Ministerio de Educación Pública para la consulta y descarga de
              las plantillas de planeamiento didáctico del curso lectivo 2027. Su propósito es que el personal docente,
              los equipos de dirección y las asesorías pedagógicas del país cuenten, en formato digital accesible, con
              herramientas actualizadas y alineadas con los programas de estudio vigentes, que faciliten una
              planificación pedagógica coherente, oportuna y de calidad.
            </p>
          </section>

          <section
            aria-labelledby="modal-about-sec-ddc"
            className="bg-[var(--ddc-bubble-bg)] border border-[var(--ddc-bubble-border)] border-l-4 border-l-[#0B6875] dark:border-l-sky-400 rounded-xl p-4"
          >
            <div className="flex items-center gap-2.5 mb-1.5">
              <span
                aria-hidden="true"
                className="w-7 h-7 rounded-lg bg-[#0B6875] text-white flex items-center justify-center shrink-0 shadow-xs"
              >
                <IconOrientacion className="w-4 h-4" />
              </span>
              <h3
                id="modal-about-sec-ddc"
                className="text-xs font-extrabold uppercase tracking-wider text-[#0F2A3E] dark:text-slate-100"
              >
                Dirección de Desarrollo Curricular (DDC)
              </h3>
            </div>
            <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
              Órgano técnico del Viceministerio Académico que planifica, diseña, actualiza y evalúa las ofertas
              curriculares y los programas de estudio de la educación formal costarricense. Define y orienta los
              lineamientos para el planeamiento didáctico del curso lectivo 2027, de modo que las plantillas de este
              repositorio respondan a criterios de pertinencia pedagógica y a los fines de la educación nacional.
            </p>
          </section>

          <section aria-labelledby="modal-about-sec-find">
            <div className="flex items-center gap-2.5 mb-2">
              <span
                aria-hidden="true"
                className="w-7 h-7 rounded-lg bg-[#2B8170] text-white flex items-center justify-center shrink-0 shadow-xs"
              >
                <OfertaIcon ofertaCodigo="I-II-CICLOS" className="w-4 h-4" />
              </span>
              <h3
                id="modal-about-sec-find"
                className="text-xs font-extrabold uppercase tracking-wider text-[#00769A] dark:text-sky-300"
              >
                ¿Qué encontrará en este repositorio?
              </h3>
            </div>
            <div className="flex items-stretch rounded-xl overflow-hidden bg-[var(--ddc-asig-bg)] border border-[#C5D7DC] dark:border-[#2E4361]">
              <div
                aria-hidden="true"
                className="bg-[#007A9E] dark:bg-[#0369A1] text-white w-12 sm:w-14 flex items-center justify-center shrink-0"
              >
                <IconArchiveZip className="w-5 h-5" />
              </div>
              <div className="p-3.5 sm:p-4 flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-[#005F7D] dark:text-sky-200 mb-1">
                  Paquetes Oficiales ZIP
                </p>
                <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
                  Las plantillas se distribuyen en paquetes comprimidos descargables, que incluyen el documento
                  curricular oficial correspondiente para planificar el curso lectivo 2027.
                </p>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="modal-about-sec-cse"
            className="bg-[#FDF6EC] dark:bg-[#231C14] border border-[#E5C9A3] dark:border-[#5C4018] border-l-4 border-l-[#A36512] dark:border-l-[#FB923C] rounded-xl p-3.5 sm:p-4 flex items-start gap-3"
          >
            <span
              aria-hidden="true"
              className="bg-[#A36512] text-white w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            >
              <IconEducacionCivica className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h3
                id="modal-about-sec-cse"
                className="text-xs font-extrabold uppercase tracking-wide text-[#784509] dark:text-orange-300 mb-1"
              >
                Aprobación Legal y Vigencia:
              </h3>
              <p className="text-xs sm:text-[13px] text-[#5C3407] dark:text-slate-200 leading-relaxed">
                Todas las carpetas con los planeamientos didácticos responden a los programas de estudio aprobados por
                el <strong>Consejo Superior de Educación (CSE)</strong>, órgano constitucional rector de la educación
                pública en Costa Rica.
              </p>
            </div>
          </section>

          <section aria-labelledby="modal-about-sec-credits">
            <div className="flex items-center gap-2.5 mb-2">
              <span
                aria-hidden="true"
                className="w-7 h-7 rounded-lg bg-[#2277B8] text-white flex items-center justify-center shrink-0 shadow-xs"
              >
                <IconUsers className="w-4 h-4" />
              </span>
              <h3
                id="modal-about-sec-credits"
                className="text-xs font-extrabold uppercase tracking-wider text-[#00769A] dark:text-sky-300"
              >
                Créditos
              </h3>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CREDITOS.map((persona) => (
                <li
                  key={`${persona.nombre}-${persona.rol}`}
                  className="rounded-xl bg-[var(--ddc-bubble-bg)] border border-[var(--ddc-bubble-border)] p-3 flex flex-col gap-0.5"
                >
                  <span className="text-xs font-bold text-[#0F2A3E] dark:text-slate-100">{persona.nombre}</span>
                  <span className="text-[11px] font-semibold text-[#00688A] dark:text-sky-300 leading-snug">
                    {persona.rol}
                  </span>
                  <span className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    {persona.dependencia}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <div className="pt-3 border-t border-[var(--ddc-card-border)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full px-2.5 py-0.5 bg-[var(--ddc-bubble-bg)] border border-[var(--ddc-bubble-border)] font-bold text-[#00769A] dark:text-sky-300">
                Versión del Software: {versionCompleta} ({appVersion.ambiente || appVersion.liberacion})
              </span>
              <span>
                Compilación: <strong className="text-slate-800 dark:text-slate-100">{appVersion.compilacion}</strong>
              </span>
            </div>
            <a
              href="mailto:direccion.curricular@mep.go.cr"
              className="inline-flex items-center gap-1.5 font-semibold text-[#00688A] dark:text-sky-300 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-xs"
            >
              <span aria-hidden="true" className="inline-flex shrink-0">
                <IconMail className="w-3.5 h-3.5" />
              </span>
              <span>direccion.curricular@mep.go.cr</span>
            </a>
          </div>
        </div>

        <div className="bg-[#EEF4F6] dark:bg-[#0F172A]/80 px-5 sm:px-6 py-3.5 border-t border-[var(--ddc-card-border)] flex items-center justify-end shrink-0">
          <button
            ref={primaryBtnRef}
            type="button"
            onClick={handleCloseClick}
            className="w-full sm:w-auto px-6 py-2 text-xs sm:text-sm font-bold text-white bg-[var(--ddc-primary-btn)] hover:bg-[var(--ddc-primary-btn-hover)] active:scale-95 rounded-lg shadow-xs transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400"
          >
            Aceptar
          </button>
        </div>
      </div>
    </dialog>
  );
}
