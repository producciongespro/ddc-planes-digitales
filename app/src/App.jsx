import React, { useState, useEffect, useCallback } from 'react';
import { fetchPlanesCatalog } from './data/planes2027Data';
import { Header } from './components/Header';
import { CatalogoFlujo } from './components/catalogo/CatalogoFlujo';
import { Footer } from './components/Footer';
import { AboutModal } from './components/AboutModal';
import { SplashScreen } from './components/SplashScreen';
import { useTheme } from './hooks/useTheme';
import { useDescargas } from './hooks/useDescargas';

const SPLASH_MIN_MS = 1200;

export default function App() {
  const [planes, setPlanes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [resetKey, setResetKey] = useState(0);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

  const { isDark, toggleTheme } = useTheme();
  const { downloadingId, downloadNotice, handleDownload, handleDownloadAll, clearNotice } =
    useDescargas();

  const cargarCatalogo = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const inicio = Date.now();
      const data = await fetchPlanesCatalog();
      const restante = Math.max(0, SPLASH_MIN_MS - (Date.now() - inicio));
      if (restante > 0 && import.meta.env.MODE !== 'test') {
        await new Promise((resolve) => setTimeout(resolve, restante));
      }
      setPlanes(data);
    } catch (err) {
      console.error('Error al cargar catálogo curricular:', err);
      setLoadError(err.message || 'No fue posible conectar con el servidor.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;
    const iniciar = async () => {
      if (activo) await cargarCatalogo();
    };
    iniciar();
    return () => {
      activo = false;
    };
  }, [cargarCatalogo]);

  const handleGoHome = useCallback(() => {
    clearNotice();
    setResetKey((prev) => prev + 1);
  }, [clearNotice]);

  if (isLoading || loadError) {
    return <SplashScreen error={loadError} onRetry={cargarCatalogo} />;
  }

  return (
    <div className="h-screen flex flex-col ddc-shell-bg text-slate-800 dark:text-slate-100 font-sans selection:bg-sky-600 selection:text-white overflow-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-blue-700 focus:text-white focus:font-bold focus:text-xs focus:rounded-xl focus:shadow-2xl focus:ring-4 focus:ring-amber-400 focus:outline-none transition-all"
      >
        Saltar al catálogo de planeamientos
      </a>

      <div className="flex-shrink-0 z-20">
        <Header
          onGoHome={handleGoHome}
          onOpenAbout={() => setIsAboutModalOpen(true)}
          isDark={isDark}
          onToggleTheme={toggleTheme}
        />
      </div>

      <div className="flex-1 overflow-y-auto min-h-0 focus:outline-none flex flex-col">
        <main
          id="main-content"
          tabIndex={-1}
          className="max-w-[1440px] w-full mx-auto px-3 sm:px-5 lg:px-8 py-2.5 sm:py-3.5 focus:outline-none flex-1 min-h-0 flex flex-col"
        >
          <CatalogoFlujo
            planes={planes}
            onDownload={handleDownload}
            onDownloadAll={handleDownloadAll}
            downloadingId={downloadingId}
            downloadNotice={downloadNotice}
            resetKey={resetKey}
            isModalOpen={isAboutModalOpen}
          />
        </main>
      </div>

      <div className="flex-shrink-0 z-20">
        <Footer />
      </div>

      <AboutModal isOpen={isAboutModalOpen} onClose={() => setIsAboutModalOpen(false)} />
    </div>
  );
}
