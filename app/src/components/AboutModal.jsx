import React, { useEffect, useRef } from 'react';
import appVersion from '../data/version.json';
import { IconInfo, IconClose } from './Icons';

export function AboutModal({ isOpen, onClose }) {
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (isOpen) {
      triggerRef.current = document.activeElement;
      if (typeof dialog.showModal === 'function' && !dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open && typeof dialog.close === 'function') {
      dialog.close();
      if (triggerRef.current && typeof triggerRef.current.focus === 'function') {
        triggerRef.current.focus();
      }
    }

    const handleCancel = (e) => {
      e.preventDefault();
      onClose();
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    dialog.addEventListener('cancel', handleCancel);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const versionCompleta =
    appVersion.versionCompleta ||
    (appVersion.compilado
      ? String(appVersion.compilado).startsWith('.')
        ? `${appVersion.version}${appVersion.compilado}`
        : `${appVersion.version}.${appVersion.compilado}`
      : appVersion.version);

  const handleBackdropClick = (e) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    /* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */
    <dialog
      ref={dialogRef}
      open
      aria-modal="true"
      aria-labelledby="modal-about-title"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 m-0 h-screen w-screen max-h-none max-w-none bg-slate-950/70 backdrop-blur-sm p-4 flex items-center justify-center backdrop:bg-slate-950/70"
    >
      <div className="bg-white dark:bg-[#131D30] text-slate-800 dark:text-slate-100 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="bg-gradient-to-r from-[#172554] to-[#1e3a8a] px-6 py-4 text-white border-b-2 border-amber-500 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300">
              <IconInfo className="w-5 h-5" />
            </div>
            <div>
              <h2 id="modal-about-title" className="text-base font-bold tracking-tight">
                Acerca de Plantillas de Planeamiento Didáctico
              </h2>
              <p className="text-xs text-blue-200">
                Dirección de Desarrollo Curricular (DDC) · MEP Costa Rica
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            aria-label="Cerrar modal"
          >
            <IconClose className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-slate-700 dark:text-slate-200 text-sm leading-relaxed">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-sky-300 mb-1.5 flex items-center gap-1.5">
              <span aria-hidden="true">🏛️</span> Propósito del Repositorio
            </h3>
            <p className="text-slate-600 dark:text-slate-300">
              Esta plataforma es el centro oficial de consulta y descarga de los planes y programas de estudio normados del Ministerio de Educación Pública. Su objetivo es asegurar que usted y toda la comunidad docente, equipos de dirección y asesorías pedagógicas del país dispongan de la versión curricular oficial, vigente y autorizada en formato digital accesible.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-100 mb-1 flex items-center gap-1.5">
              <span aria-hidden="true">🎯</span> Dirección de Desarrollo Curricular (DDC)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-normal">
              Órgano técnico del Viceministerio Académico responsable de planificar, diseñar, actualizar y evaluar las ofertas curriculares y programas de estudio de la educación formal costarricense, garantizando su pertinencia pedagógica y articulación con los fines de la educación nacional.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-sky-300 mb-2 flex items-center gap-1.5">
              <span aria-hidden="true">📚</span> Estructura y Cobertura Normada (197 Planes Curriculares)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-lg bg-blue-50/60 dark:bg-sky-950/50 border border-blue-100 dark:border-sky-800">
                <p className="font-semibold text-blue-950 dark:text-sky-200 mb-0.5">7 Ofertas Educativas DDC</p>
                <p className="text-slate-600 dark:text-slate-300">
                  Preescolar, I y II Ciclos, III Ciclo y Diversificada, EPJA, Educación Especial, Intercultural y Unidocentes.
                </p>
              </div>
              <div className="p-3 rounded-lg bg-blue-50/60 dark:bg-sky-950/50 border border-blue-100 dark:border-sky-800">
                <p className="font-semibold text-blue-950 dark:text-sky-200 mb-0.5">Plantillas Descargables</p>
                <p className="text-slate-600 dark:text-slate-300">
                  Descarga directa por documento o paquete ZIP único cuando el nivel incluye múltiples archivos.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl p-3.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
            <span aria-hidden="true" className="text-base leading-none">
              ⚖️
            </span>
            <div>
              <p className="font-semibold mb-0.5">Aprobación Legal y Vigencia:</p>
              <p className="text-amber-800 dark:text-amber-200/90">
                Todos los planes de estudio y sus actualizaciones corresponden a disposiciones acordadas y ratificadas por el <strong>Consejo Superior de Educación (CSE)</strong>, órgano constitucional rector de la enseñanza pública en Costa Rica.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span>
              Versión del Software: <strong className="text-slate-700 dark:text-slate-200">{versionCompleta}</strong> (
              {appVersion.ambiente || appVersion.liberacion})
            </span>
            <span>
              Compilación: <strong className="text-slate-700 dark:text-slate-200">{appVersion.compilacion}</strong>
            </span>
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900/60 px-6 py-3.5 border-t border-slate-200 dark:border-slate-700 flex items-center justify-end flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-white bg-blue-900 hover:bg-blue-800 dark:bg-sky-700 dark:hover:bg-sky-600 rounded-xl shadow-xs transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Entendido
          </button>
        </div>
      </div>
    </dialog>
  );
}
