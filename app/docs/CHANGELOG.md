# Changelog

Todos los cambios notables en este proyecto se documentan en este archivo siguiendo el formato [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico](https://semver.org/lang/es/).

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
- Configuración de agentes (`agents/`, `AGENTS.md`) movida a la raíz del repositorio y `.gitignore` reforzado para excluir carpetas físicas y ZIPs.

### Eliminado
- Código muerto: `ColumnFilter.jsx`, `BUTTON_3D_THEMES`, `obtenerZonasOrbitales` y duplicación de `ordenarGrados`.
- Query string anti-caché `?_t=Date.now()` en la carga de `ddc-datos.json` (reemplazado por revalidación estándar `cache: 'no-cache'`).

## [2.0.1] - 2026-12-02

### Cambiado
- Ajustes de Sponsor: título "Plantillas de Planeamiento Didáctico", Footer en 3 secciones y nomenclatura Nivel/Plantillas.
