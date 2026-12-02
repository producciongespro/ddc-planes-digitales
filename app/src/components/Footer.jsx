import React from 'react';
import appVersion from '../data/version.json';

export function Footer() {
  const versionCompleta = appVersion.compilado
    ? (String(appVersion.compilado).startsWith('.')
        ? `${appVersion.version}${appVersion.compilado}`
        : `${appVersion.version}.${appVersion.compilado}`)
    : appVersion.version;

  return (
    <footer className="w-full ddc-shell-bg border-none mt-auto select-none">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 sm:grid-cols-3 items-center gap-1.5 py-2 px-4 sm:px-6 lg:px-8 min-h-[34px]">
        {/* Izquierda: Leyenda institucional fija */}
        <p className="text-xs sm:text-[13px] font-semibold text-[#156B8A] dark:text-slate-400 tracking-wide truncate text-center sm:text-left">
          ©2026 - Dirección de Desarrollo Curricular (DDC).
        </p>

        {/* Centro: Correo oficial de la DDC */}
        <div className="text-center">
          <a
            href="mailto:direccion.curricular@mep.go.cr"
            className="text-xs sm:text-[13px] font-semibold text-[#156B8A] dark:text-sky-400 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded"
          >
            direccion.curricular@mep.go.cr
          </a>
        </div>

        {/* Derecha: Planeamiento 2027 en texto plano */}
        <p
          className="text-xs sm:text-[13px] font-bold text-[#156B8A] dark:text-slate-400 whitespace-nowrap text-center sm:text-right"
          title={`${appVersion.estado} · Versión ${versionCompleta} (${appVersion.liberacion}) · Compilación: ${appVersion.compilacion}`}
        >
          • {appVersion.estado || 'Planeamiento 2027'}
        </p>
      </div>
    </footer>
  );
}
