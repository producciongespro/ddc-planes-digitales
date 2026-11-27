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
      <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-1.5 py-2 px-4 sm:px-6 lg:px-8 min-h-[34px]">
        {/* Leyenda institucional fija (sin rotación de texto) */}
        <p className="text-xs sm:text-[13px] font-semibold text-[#156B8A] dark:text-slate-400 tracking-wide truncate">
          ©2026 - Dirección de Desarrollo Curricular (DDC).
        </p>

        {/* Planeamientos 2027 en texto plano (sin badge/botón) */}
        <p
          className="text-xs sm:text-[13px] font-bold text-[#156B8A] dark:text-slate-400 whitespace-nowrap"
          title={`${appVersion.estado} · Versión ${versionCompleta} (${appVersion.liberacion}) · Compilación: ${appVersion.compilacion}`}
        >
          • {appVersion.estado || 'Planeamientos 2027'}
        </p>
      </div>
    </footer>
  );
}
