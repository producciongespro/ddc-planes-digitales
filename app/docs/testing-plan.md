# PLAN DE PRUEBAS AUTOMATIZADAS Y ARNÉS DE CALIDAD (TESTING-PLAN.MD)
## Repositorio Curricular Oficial de Plantillas de Planeamiento Didáctico 2027
**Ministerio de Educación Pública de Costa Rica (MEP)**  
**Dirección de Desarrollo Curricular (DDC)**  

---

| Metadato | Detalle |
| :--- | :--- |
| **Documento:** | `app/docs/testing-plan.md` |
| **Rol en el Proyecto:** | **Especificación del Arnés de Pruebas y Subagentes (SDD)** |
| **Framework:** | Vitest 5 + React Testing Library 16 + jsdom 29 + `vitest-axe` |
| **Estado:** | Aprobado y Vigente |
| **Versión del Sistema:** | `2.1.0` |

---

## 1. Objetivo del Plan de Pruebas

Garantizar la **estabilidad, accesibilidad WCAG 2.1 AA, resiliencia y cero regresiones** del Repositorio Curricular Oficial 2027 mediante **11 suites automatizadas** organizadas en dos niveles de ejecución: pruebas unitarias rápidas para desarrollo local y arneses completos + auditoría pre-commit.

---

## 2. Pila Tecnológica del Arnés (Testing Stack)

| Herramienta | Rol en el Arnés | Justificación Técnica |
| :--- | :--- | :--- |
| **Vitest 5** | Test Runner principal | Framework nativo de Vite 8, soporta ESM directamente y comparte la configuración de `vite.config.js`. |
| **@testing-library/react** | Pruebas de componentes UI | Evalúa los componentes desde la perspectiva de la persona docente (accesibilidad, clicks, navegación por vistas, modales y teclado). |
| **@testing-library/jest-dom** | Matchers semánticos del DOM | Aserciones expresivas (`toBeInTheDocument`, `toBeDisabled`, `toHaveAttribute`). |
| **vitest-axe** | Auditoría automatizada `axe-core` | Valida ausencia de violaciones de accesibilidad WCAG 2.1 AA en Modo Claro y Modo Oscuro. |
| **jsdom** | Entorno simulado de navegador | Emula `window`, `document`, `<dialog>` y APIs de red en memoria para Node.js 22 LTS. |

---

## 3. Cadencia Operativa: Trabajo Local vs. Commit y Sincronización en la Nube

1. **Durante el trabajo y pruebas en local (cambios pequeños, medianos o grandes):**
   - Se ejecutan **única y exclusivamente las pruebas unitarias** (`npm run test:unit` o `npx vitest run <suite-unitaria>`) con los subagentes correspondientes (`qa_engineer`, `frontend_developer`, `backend_developer`).
   - **No** se ejecutan los arneses pesados (`responsive`, `chaos`, `sensory`, `a11y`) ni los guardrails (`guardrails.test.js` / `npm run audit:guardrails`) durante el desarrollo local.
2. **Única y exclusivamente al solicitar Commit y Sincronización en la nube («ejecuta commit y sincroniza»):**
   - Entran en juego los subagentes de cierre (`qa_engineer`, `software_tester`, `devops_sre` y `auditor_seguridad`) para ejecutar `npm run lint`, `npm run format:check`, `npm run audit:guardrails`, `npm test` (las 11 suites) y `npm run build` antes del commit.

---

## 4. Matriz de las 11 Suites Automatizadas (`app/src/__tests__/`)

### A. Suites Unitarias (`npm run test:unit` — Trabajo Local)

1. **`planes2027Data.test.js` (Capa de Datos y Selectores Curriculares):**
   - `fetchPlanesCatalog()` consulta `assets/data/ddc-datos.json` con `cache: 'no-cache'` (vía `resolverRutaPublica`) y devuelve el catálogo.
   - Manejo de fallos HTTP (404/500) y payload no tabular con mensajes descriptivos en español.
   - Selectores deterministas: `ordenarGrados`, `getOfertasCatalog`, `getAsignaturasByOferta`, `getGradosByOfertaAndAsignatura` y `getPlanesBySelection`.

2. **`GeneralTable.test.jsx` (Flujo Visual CSS-First en 4 Vistas, Header y Footer):**
   - Vista 1 (`1- Ofertas educativas`): renderiza ofertas, personaje `libro.png`, globo `Paso 1 de 4` y cero buscador de texto.
   - Vista 2 (`2- Asignatura`): muestra `libro.png`, píldora `Volver a:`, asignaturas ordenadas alfabéticamente y soporte de `Orientaciones Generales`.
   - Vista 3 (`3- Nivel`): muestra `libro.png`, globo `Paso 3 de 4` y niveles ordenados por progresión académica (más salto automático en niveles virtuales).
   - Vista 4 (`4- Plantillas`): tabla `PLANTILLAS DESCARGABLES`, descarga individual y botón `Descargar todo (N)` cuando hay 2 o más archivos.
   - Navegación inversa mediante píldoras `Volver a:`, tecla `Escape` y reinicio con `resetKey`.

3. **`SplashScreen.test.jsx` (Pantalla de Carga y Contingencia de Red):**
   - Renderizado de la pantalla de bienvenida institucional mientras `isLoading` es `true` (permanencia mínima de 1200 ms).
   - Conmutación a vista de error ante falla de red con botón **"Reintentar conexión"**.

4. **`ErrorBoundary.test.jsx` (Tolerancia a Excepciones de UI — React 19):**
   - `ERR-01`: Renderiza hijos con normalidad cuando no hay excepciones.
   - `ERR-02`: Intercepta excepciones de renderizado y despliega la tarjeta institucional de recuperación.

5. **`contraste.test.js` (Contraste WCAG 2.1 AA):**
   - Verifica relación de contraste **>= 4.5:1** con texto blanco para todos los colores de `PALETA_OFERTAS` y `PALETA_DINAMICA`.
   - Verifica contraste >= 4.5:1 del texto `Volver a:` (`#00818E`) sobre fondo blanco.

6. **`AboutModal.test.jsx` (Modal Institucional Acerca de 2027):**
   - `UT-ABOUT-01`: No renderiza contenido cuando `isOpen={false}`.
   - `UT-ABOUT-02`: Renderiza `<dialog>` accesible y las 4 secciones oficiales 2027 más la sección Créditos.
   - `UT-ABOUT-03`: Cierre único (`onClose` invocado exactamente 1 vez) mediante botón cerrar, botón «Aceptar», tecla `Escape`, evento `cancel` y clic en backdrop.
   - `UT-ABOUT-04`: Restaura el foco al disparador al cerrarse.
   - `UT-ABOUT-05`: Cero violaciones `vitest-axe` en Modo Claro y Modo Oscuro (`.dark`).

---

### B. Suites de Auditoría y Arneses (`npm test` — Exclusivo Pre-Commit y CI)

7. **`a11y.test.jsx` (Accesibilidad Automatizada con `axe-core`):**
   - Certifica cero violaciones de accesibilidad en `CatalogoFlujo` (Vista 1) y `AboutModal` abierto.

8. **`guardrails.test.js` (Auditoría Automatizada de Seguridad y Arnés — `npm run audit:guardrails`):**
   - `TEST-18` (Anti-Mojibake): Escaneo recursivo del código fuente y catálogo JSON contra secuencias UTF-8 corruptas.
   - `TEST-19` (Zero-Windows-Paths): Sin rutas locales de Windows (`C:\`) ni `carpetaFisica` en `ddc-datos.json`.
   - `TEST-20` (Desacople del Bundle): Cero `import` estáticos de `ddc-datos.json` en `app/src/`.
   - `TEST-21` (Tratamiento Formal): Verifica trato de respeto «usted» en textos visibles al usuario docente.
   - `TEST-25` y `TEST-26`: Rutas web limpias `kebab-case` y visualización docente sin prefijos numéricos (`1. `, `2. `).
   - `TEST-27` a `TEST-30`: Existencia física de archivos, nomenclatura `kebab-case` en disco y paridad bidireccional con `ddc-datos.json` (nota: requiere alinear conteos y formatos permitidos con el catálogo real 2027 de 232 registros y extensiones `ZIP`/`DOCX`/`PDF`/`7Z`).

9. **`responsive.test.jsx` (Matriz de 20 Resoluciones Comerciales):**
   - Certifica fidelidad del App Shell, ausencia de desbordamiento horizontal y persistencia de Header/Footer entre 320px y 3840px (4K).

10. **`chaos.test.jsx` (Arnés de Caos y Resiliencia Extrema):**
    - `CHAOS-01` a `CHAOS-08`: Caída de red offline, recuperación con reintento, JSON corrupto, HTTP 500/502, payload no tabular, registros incompletos, ráfaga de clics y generación de ZIP único con `fflate` (`<nivel>_<DD-MM-YYYY>_<HH-MM>.zip`).

11. **`sensory.test.jsx` (Arnés Sensorial, Ley 7600 y WCAG 2.1 AA):**
    - Skip-link, etiquetas accesibles, navegación por teclado en las 4 vistas, modal con `Escape`, anillos de foco visibles, jerarquía semántica (`h1`/`h2`) y soporte de Modo Claro/Oscuro.

---

## 5. Fases de Ejecución

1. **Fase 1 — Estrategia, Diseño y Arquitectura:** Análisis de requerimientos, diseño UI/UX y revisión técnica sin editar producción.
2. **Fase 2 — Implementación y Pruebas Unitarias en Local:** Desarrollo dentro de `app/` y validación exclusiva con `npm run test:unit` (más `npm run lint` / `npm run format:check` según corresponda).
3. **Fase 3 — Certificación Pre-Commit y Sincronización en la Nube:** Solo bajo autorización expresa del Sponsor, ejecución de `npm run lint`, `npm run format:check`, `npm run audit:guardrails`, `npm test` y `npm run build` antes del commit.
