# AGENTS.md — ddc-planes-digitales (Directrices del Proyecto)

Aplicación web institucional oficial (**Plantillas de Planeamiento Didáctico 2027**) para que las personas docentes del Ministerio de Educación Pública (MEP) de Costa Rica consulten y descarguen las plantillas de planeamiento y orientaciones aprobadas por el Consejo Superior de Educación (CSE).

## Ámbito de trabajo y Única Fuente de Verdad (SSOT)
- **Carpeta de trabajo del proyecto:** `app/`.
- **Única Fuente de Verdad (SSOT - Spec-Driven Development):** Reside exclusivamente en `app/docs/`.
  - Las especificaciones (`spec.md`), memoria técnica persistente (`MEMORY.md`), historial (`CHANGELOG.md`), pruebas (`testing-plan.md`), puertas de calidad (`quality-gates.md`) y despliegue (`DESPLIEGUE.md`) se gestionan dentro de `app/docs/`.
  - El código debe ceñirse con fidelidad a lo especificado en `app/docs/`.
- **Regla estricta:** Fuera de `app/` no se debe crear ni modificar código fuente (salvo `README.md` y `.github/` cuando corresponda). Todo el desarrollo de la aplicación se realiza dentro de `app/`.
- **Excepción de Git:** Las operaciones de Git (`commit`, `push`, `pull`, `sync`) se ejecutan desde la raíz `ddc-planes-digitales`.
- **Regla Estricta de Control de Versiones:** NUNCA ejecutar `git commit` ni sincronizar (`git push`) de forma automática. Siempre implementar y verificar en local, y consultar/esperar la instrucción expresa de Chris antes de commitear y sincronizar.

## Coordinación de agentes de desarrollo (Equipo de Desarrollo de Software de Élite)
- **Jerarquía:** Chris actúa como Sponsor y tomador de decisiones del producto; el Agente Principal actúa como Orquestador General y coordina los **12 roles especializados** documentados en `app/docs/agents.md`:
  1. **Estrategia y Producto:** `product_manager`, `scrum_master`.
  2. **Diseño UI/UX de Élite:** `ux_designer`, `ui_designer`, `brand_marketing_designer`.
  3. **Arquitectura e Ingeniería:** `software_architect`, `frontend_developer`, `backend_developer`.
  4. **Calidad y Pruebas:** `qa_engineer`, `software_tester`.
  5. **Infraestructura y Auditoría:** `devops_sre`, `auditor_seguridad`.
- **Protocolo obligatorio:** Consulte `app/docs/agents.md`; delegue trabajo independiente con un único escritor por archivo, espere informes y consolide evidencia. Los roles de producto, diseño, arquitectura, testing manual y auditoría no editan código de producción.

## Nomenclatura de Versión Institucional
- Formato oficial de versión: `[versión].[liberación].[compilado]` (actual: `2.1.0`).
- Fuente única de versión en `app/package.json` y `app/src/data/version.json`.
- Rama activa: `ddc-planes-digitales-2.1.0`.

## Stack y Estructura
- **Tecnologías:** React 19 + JavaScript (ES Modules + JSDoc `checkJs`) + Vite 8 (`base: './'`) + Tailwind CSS 4 + `fflate` + ESLint 9 + Prettier + Vitest 5 (Node 22 LTS en `app/.nvmrc`).
- **Arquitectura de Datos:** **100% Estática y Desacoplada**. Sin PHP ni backend. El frontend consulta `assets/data/ddc-datos.json` mediante `fetch()` con `cache: 'no-cache'` y rutas resueltas por `resolverRutaPublica()`.
- **Arquitectura Modular (`app/src/`):**
  - Componentes de catálogo: `src/components/catalogo/` (`CatalogoFlujo`, `StageTopBar`, `SpeechBubble`, `VistaOfertas`, `VistaAsignaturas`, `VistaNivel`, `VistaPlantillas`).
  - Componentes globales: `Header.jsx`, `Footer.jsx`, `SplashScreen.jsx`, `AboutModal.jsx` (`<dialog>` nativo), `ErrorBoundary.jsx`, `Icons.jsx`, `GeneralTable.jsx`.
  - Hooks: `useNavegacionCatalogo.js` (flujo de 4 vistas, salto de niveles virtuales y `Escape`), `useDescargas.js` (descarga individual y ZIP en navegador con `fflate`), `useTheme.js` (Modo Claro/Oscuro).
  - Tema y utilidades: `src/theme/paleta.js` (WCAG 2.1 AA >= 4.5:1), `src/utils/rutas.js`, `src/utils/formato.js`.
- **Identidad Visual y Maquetación:**
  - **App Shell** con Header y Footer fijos (`flex-shrink-0 z-20`), escenario CSS-First con bisel interno (`.ddc-bevel-stage`), personaje oficial `libro.png` (`app/public/assets/images/libro.png`), Modo Claro y Modo Oscuro con script anti-FOUC en `index.html`.
- **Repositorio Físico de Documentos:** Reside **ÚNICAMENTE** en `app/public/assets/data/ddc-planeamientos/` (ignorado por Git) y su índice maestro en `app/public/assets/data/ddc-datos.json` (**226 registros curriculares y 216 archivos** en las 7 Ofertas Educativas de la DDC).

## Comandos Oficiales y Arnés de Pruebas (dentro de `app/`)
- **Servidor local de desarrollo:** `npm run dev` (`http://localhost:5173`).
- **Lint y formato:** `npm run lint` y `npm run format:check`.
- **Pruebas Unitarias para Trabajo Local (cambios pequeños, medianos o grandes):** `npm run test:unit` (6 suites unitarias) o `npx vitest run <suite-unitaria>`. **Regla Estricta de Trabajo Local:** Durante cambios y pruebas locales se ejecutan **única y exclusivamente las pruebas unitarias**, sin ejecutar arneses (`responsive`, `chaos`, `sensory`, `a11y`) ni guardrails (`guardrails.test.js`).
- **Ejecución Completa Pre-Commit y Sincronización (Solo bajo autorización de Chris):**
  1. `npm run lint` y `npm run format:check`
  2. `npm run audit:guardrails`
  3. `npm test` (las 11 suites completas)
  4. `npm run build` (empaquetado limpio < 300 KB)
- **Comandos Git (desde raíz `ddc-planes-digitales`, SOLO bajo autorización expresa de Chris):**
  - `git add ...`
  - `git commit -m "DD-MM-YYYY: [descripción de cambios]"`
  - `git push origin ddc-planes-digitales-2.1.0`

## Convenciones de Código y Calidad
- **Tratamiento en UI:** Tratamiento formal de usted («seleccione», «descargue»).
- **Ortografía RAE estricta en UI vs. Rutas:** Acentuación y numerales romanos normados en UI; carpetas y archivos en disco en `kebab-case` POSIX sin tildes (`scripts/normalizar-estructura-fisica.mjs`).
- **Regla Estricta Anti-Mojibake y Codificación UTF-8:** Todo archivo creado o modificado DEBE guardarse en **UTF-8 sin BOM** y saltos LF.
- **Memoria técnica:** Mantener actualizados `app/docs/MEMORY.md`, `app/docs/CHANGELOG.md` y `app/docs/spec.md` al concluir cada tarea relevante.
