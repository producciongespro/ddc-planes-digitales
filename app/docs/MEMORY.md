# MEMORY.md — ddc-planes-digitales (Memoria persistente)

Memoria técnica del proyecto en `app/docs/` (Única Fuente de Verdad - SSOT).

## Estado actual (v2.1.0 — rama `ddc-planes-digitales-2.1.0`)

- **Estandarización de Carpetas y Catálogo contra `REPOSITORIO TATIANA` (17 de diciembre de 2026):**
  - Estandarizado `app/public/assets/data/ddc-datos.json` a **226 registros curriculares** (`ddc-2027-001` a `ddc-2027-226`) y creada toda la estructura física `kebab-case` en `app/public/assets/data/ddc-planeamientos/` (226 carpetas finales, ignoradas por Git).
  - III Ciclo: agregado `biologia/duodecimo` (`Biología` → `Duodécimo Año (12°)`), corregido `decimo-2` → `undecimo` (`Undécimo Año (11°)`) en Francés, Inglés e Italiano, y trasladados los 3 ZIP de Educación Religiosa Nocturna a EPJA.
  - EPJA: eliminada la carpeta intermedia `guias-especificas/` / `plantillas-de-planeamiento-didactico/` subiendo todas las asignaturas directamente bajo `educacion-personas-jovenes-y-adultas/`, agregada `Educación Religiosa / Colegios Nocturnos` (con los 3 ZIP nocturnos), y promovidos `Francés` (`Nivel Único`) e `Inglés` (`Nivel II (CINDEA / IPEC)` y `Nivel III (CINDEA / IPEC)`) como asignaturas directas en Vista 2.
  - Educación Intercultural: eliminadas las 14 carpetas antiguas (`orientaciones`, `cultura/*` y `lengua/*`) y creadas exactamente las 2 rutas actuales de Doña Tatiana (`primero-y-segundo-ciclos/boruca` y `tercer-ciclo-y-educacion-diversificada/boruca`).
  - Trasladada la carpeta `app/public/data/` a `app/public/assets/data/` (al mismo nivel que `app/public/assets/images/`), actualizando todos los vínculos en `ddc-datos.json`, `planes2027Data.js`, scripts, pruebas y documentación.
  - Actualizados `app/scripts/normalizar-estructura-fisica.mjs` y `app/scripts/generate-catalog-2027.mjs` con estas reglas.
- **Catálogo Real 2027, Orientaciones Generales, Salto de Niveles Virtuales y Validación `HEAD` (8 de diciembre de 2026, commit `955ced9`):**
  - Actualizado `app/public/assets/data/ddc-datos.json` al catálogo real 2027: **232 registros curriculares** y **217 archivos** oficiales (`182 ZIP`, `15 DOCX`, `12 PDF`, `8 7Z`) en las 7 ofertas educativas de la DDC.
  - Agregados los scripts `app/scripts/generate-catalog-2027.mjs` y `app/scripts/normalizar-estructura-fisica.mjs` para normalizar carpetas/archivos físicos a `kebab-case` POSIX sin tildes y regenerar `ddc-datos.json`.
  - Agregado soporte de `esOrientaciones` y selector `getOrientacionesByOferta()` en `src/data/planes2027Data.js`; `VistaAsignaturas.jsx` muestra el botón **`Orientaciones Generales`** (enlace en nueva pestaña o botón deshabilitado «Orientaciones (próximamente)» si aún no tiene documento).
  - Implementado salto automático de niveles virtuales (`Nivel Único`, `Multigrado / Unidocente`) en `useNavegacionCatalogo.js` y ocultamiento del nivel virtual en `StageTopBar.jsx` (`CatalogoFlujo.jsx`), evitando pasos redundantes y asegurando retroceso directo a Vista 2.
  - Implementada verificación en tiempo real mediante peticiones `HEAD` (`cache: 'no-store'`) en `VistaPlantillas.jsx` (omitida en `MODE === 'test'`) para descartar archivos ausentes o respuestas HTML de fallback antes de mostrarlos como descargables.
  - Reforzado `resolverRutaPublica()` en `src/utils/rutas.js` con codificación por segmento URI (`encodeURIComponent`) para rutas relativas portátiles.
- **Rediseño UI/UX e integración de textos oficiales en `AboutModal.jsx` (8 de diciembre de 2026, commit `9930510`):**
  - Reemplazados todos los textos según `documentacion/AcercaDe.docx` para el curso lectivo 2027 (incluyendo tarjeta única *Paquetes Oficiales ZIP* y aprobación CSE).
  - Sustituidos colores heredados y emojis por tokens institucionales DDC y medallones SVG vectoriales con contraste certificado WCAG 2.1 AA en Modo Claro y Oscuro.
  - Migrado a `<dialog>` nativo accesible (`showModal()` + fallback JSDOM, foco inicial en «Aceptar», retorno de foco al disparador y protección anti-doble disparo en `Escape`), agregada sección **Créditos** (Tatiana Navarro Mata, Christian Vargas Rojas y Christian Vargas Araya) y creada la suite unitaria `src/__tests__/AboutModal.test.jsx`.
- **Mejora integral v2.1.0 (3 de diciembre de 2026, commits `a691120` y `9510f67`):**
  - Arquitectura modular: `CatalogoFlujo.jsx`, `StageTopBar.jsx`, `SpeechBubble.jsx`, `VistaOfertas.jsx`, `VistaAsignaturas.jsx`, `VistaNivel.jsx`, `VistaPlantillas.jsx`; hooks `useNavegacionCatalogo.js`, `useDescargas.js`, `useTheme.js`; paleta WCAG AA en `src/theme/paleta.js`; utilidades `src/utils/formato.js` y `src/utils/rutas.js`.
  - Modo Claro y Oscuro con detección `prefers-color-scheme`, persistencia local y script inline anti-FOUC en `app/index.html`.
  - Descarga masiva en un único ZIP generado en el navegador con `fflate` (modo *store* sin recomprimir) para niveles con 2 o más archivos, más script `npm run generar-zips`.
  - Despliegue portátil con `base: './'` en Vite, `app/public/.htaccess`, `manifest.webmanifest`, `robots.txt` y `app/.env` con `VITE_SITE_URL` por defecto.
  - Tooling de calidad: ESLint 9, Prettier, `.editorconfig`, `jsconfig.json` (`checkJs`), CI en Node 22 LTS (`.nvmrc`), pruebas `contraste.test.js` y `a11y.test.jsx` (`vitest-axe`).
  - Eliminados activos obsoletos (`profe.png`, `bolso.png`, `cuaderno.png`, `ColumnFilter.jsx`, `.codex/config.toml` y `app/agents/*.toml`).
- **Ajustes de Sponsor y Rediseño CSS-First (27 de noviembre y 2 de diciembre de 2026):**
  - Escenario CSS-First con bisel interno (`.ddc-bevel-stage`), personaje oficial `libro.png`, título oficial **`Plantillas de Planeamiento Didáctico`**, Header sin botón `Inicio` (clic en banda azul vuelve a Vista 1), Footer CSS de 3 secciones (`©2026 - Dirección de Desarrollo Curricular (DDC).` | `direccion.curricular@mep.go.cr` | `• Planeamiento 2027`) y nomenclatura `1- Ofertas educativas`, `2- Asignatura`, `3- Nivel`, `4- Plantillas`.

## Decisiones tomadas (y por qué)

- **Navegación Modular CSS-First en 4 Vistas con `libro.png` y Modo Claro/Oscuro WCAG AA:** Sustituyó las ilustraciones estáticas anteriores (`profe.png`, `bolso.png`, `cuaderno.png`) y el modo claro único para ofrecer una interfaz más limpia, accesible en ambos temas y con contraste >= 4.5:1 validado automáticamente.
- **Salto de Niveles Virtuales y Orientaciones Generales por Oferta:** Evita mostrar un paso intermedio redundante cuando la asignatura solo tiene `Nivel Único` o `Multigrado / Unidocente`, y da visibilidad directa a los documentos de `Orientaciones Generales` en Vista 2.
- **Validación `HEAD` en Vista 4 + Empaquetado ZIP en Cliente (`fflate`):** Evita mostrar enlaces rotos en producción cuando falta un archivo físico en el servidor y sustituye las descargas escalonadas múltiples por un único paquete `.zip` sin recomprimir.
- **Arquitectura 100% Estática y Despliegue Portátil (`base: './'`):** Cero PHP/backend; el catálogo `assets/data/ddc-datos.json` se consulta por `fetch()` con `cache: 'no-cache'` y todas las rutas se resuelven con `BASE_URL` para operar en raíz o cualquier subcarpeta de Apache.
- **Ortografía RAE estricta en UI vs. Sistema de Archivos POSIX:** Nombres visuales con tildes y numerales romanos normados, manteniendo carpetas y archivos en disco en `kebab-case` limpio mediante `normalizar-estructura-fisica.mjs`.

## Aprendizajes y errores a evitar

- Responder al modismo costarricense «dale viaje» con «¡Mae listo, pura vida, todo quedó excelente!».
- **Regla Estricta Anti-Mojibake:** Forzar siempre UTF-8 sin BOM en scripts, lecturas, escrituras y documentación; verificar que caracteres diacríticos (`á, é, í, ó, ú, ñ, Ñ, ¿, ¡, °`) no se corrompan por defaults de Windows/PowerShell.
- **Regla Estricta de Control de Versiones:** NUNCA ejecutar `git commit` ni sincronizar (`git push`) de forma automática. Siempre implementar y verificar en local, y esperar la instrucción expresa de Chris antes de commitear y sincronizar.
- **Regla Estricta de Trabajo Local vs. Pre-Commit:** Durante cambios y pruebas en local se ejecutan **única y exclusivamente pruebas unitarias** (`npm run test:unit` o suite unitaria específica). Los arneses (`responsive`, `chaos`, `sensory`, `a11y`) y guardrails (`guardrails.test.js` / `npm run audit:guardrails`) junto con `npm test` y `npm run build` se ejecutan **única y exclusivamente cuando Chris solicita ejecutar commit y sincronización en la nube**.
- **Nota técnica pendiente en pruebas:** Tras la actualización al catálogo real 2027 (232 registros en `ddc-datos.json`, múltiples formatos `ZIP`/`DOCX`/`PDF`/`7Z`), revisar `app/src/__tests__/guardrails.test.js` (que aún exige `expect(catalog.length).toBe(197)` y reglas históricas de la estructura anterior) antes del próximo commit con arneses completos.

## Próximos pasos

- Revisar con Chris la documentación actualizada (`app/docs/*`, `README.md`, `app/AGENTS.md`).
- Alinear `app/src/__tests__/guardrails.test.js` y `app/src/data/version.json` (fecha de compilación / versión si aplica) con el catálogo real 2027 antes del próximo ciclo de commit y sincronización.
