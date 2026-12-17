# Changelog

Todos los cambios notables en este proyecto se documentan en este archivo siguiendo el formato [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico](https://semver.org/lang/es/).

## [Sin liberar] - 2026-12-08

### Agregado
- Catálogo real 2027 en `app/public/assets/data/ddc-datos.json` con 232 registros curriculares y 217 archivos descargables (`ZIP`, `DOCX`, `PDF`, `7Z`) en las 7 ofertas educativas de la DDC.
- Scripts `app/scripts/generate-catalog-2027.mjs` y `app/scripts/normalizar-estructura-fisica.mjs` para normalizar carpetas/archivos a `kebab-case` POSIX y generar el catálogo maestro.
- Botón **`Orientaciones Generales`** en `VistaAsignaturas.jsx` respaldado por `esOrientaciones` y `getOrientacionesByOferta()` en `planes2027Data.js`.
- Salto automático de niveles virtuales (`Nivel Único`, `Multigrado / Unidocente`) en `useNavegacionCatalogo.js` y ocultamiento en la barra de retorno de `CatalogoFlujo.jsx`.
- Validación en tiempo real mediante peticiones `HEAD` (`cache: 'no-store'`) en `VistaPlantillas.jsx` para verificar la existencia física de los archivos antes de habilitar su descarga.
- Sección **Créditos** en `AboutModal.jsx` y suite unitaria `app/src/__tests__/AboutModal.test.jsx` registrada en `npm run test:unit`.
- Archivo `app/.env` con `VITE_SITE_URL` por defecto para evitar advertencias de Vite en compilación local.

### Cambiado
- Rediseño UI/UX completo de `AboutModal.jsx` con textos oficiales 2027 (`documentacion/AcercaDe.docx`), tokens institucionales DDC, medallones SVG vectoriales, botón «Aceptar» y manejo accesible del foco en `<dialog>`.
- Normalización y codificación URI por segmento en `resolverRutaPublica()` (`src/utils/rutas.js`).
- Sincronización integral de la documentación del proyecto (`app/docs/*`, `README.md`, `app/AGENTS.md`) con el estado real `2.1.0` y el catálogo 2027.

## [2.1.0] - 2026-12-03

### Agregado
- ESLint 9 (flat config con `react`, `react-hooks`, `jsx-a11y` y `react-refresh`), Prettier, `.editorconfig` y `jsconfig.json` con `checkJs`.
- Flujo de CI actualizado a Node 22 LTS (`.nvmrc`), con pasos de `lint`, `format:check`, `npm audit --omit=dev`, pruebas y build.
- Script `npm run generar-zips` para generar un único paquete ZIP (sin recomprimir) por cada nivel con 2 o más archivos.
- Pruebas automáticas de contraste WCAG 2.1 AA (`contraste.test.js`) y accesibilidad con `vitest-axe` (`a11y.test.jsx`).
- Archivo `.htaccess` en `public/` con cabeceras de seguridad (CSP, `nosniff`, `Referrer-Policy`) y políticas de caché para Apache.
- `manifest.webmanifest`, `robots.txt`, `CONTRIBUTING.md` y `docs/DESPLIEGUE.md`.

### Cambiado
- Paleta institucional ajustada para cumplir contraste mínimo 4.5:1 (WCAG 2.1 AA) con texto blanco.
- `GeneralTable.jsx` modularizado en `src/components/catalogo/*`, hooks en `src/hooks/*`, tema en `src/theme/paleta.js` y utilidades en `src/utils/*`.
- Vite configurado con `base: './'` y resolución de rutas públicas con `import.meta.env.BASE_URL` para despliegue en raíz o subcarpeta de Apache.
- Pantalla de carga reducida de 4000 ms a un mínimo de 1200 ms.
- `AboutModal` migrado a `<dialog>` nativo con manejo automático de foco, tecla Escape y soporte de modo oscuro.
- Detección inicial de tema mediante `prefers-color-scheme` y script inline en `index.html` para evitar parpadeo (FOUC).
- `.gitignore` reforzado para excluir carpetas físicas de planeamientos y paquetes ZIP.

### Eliminado
- Código muerto y activos obsoletos: `ColumnFilter.jsx`, `BUTTON_3D_THEMES`, `obtenerZonasOrbitales`, duplicación de `ordenarGrados`, ilustraciones anteriores (`profe.png`, `bolso.png`, `cuaderno.png`), `.codex/config.toml` y `app/agents/*.toml`.
- Query string anti-caché `?_t=Date.now()` en la carga de `ddc-datos.json` (reemplazado por revalidación estándar `cache: 'no-cache'`).

## [2.0.1] - 2026-12-02

### Cambiado
- Ajustes de Sponsor: título "Plantillas de Planeamiento Didáctico", Footer en 3 secciones y nomenclatura Nivel/Plantillas.
