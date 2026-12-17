# ESPECIFICACIÓN TÉCNICA Y FUNCIONAL (SPEC.MD)
## Sistema Repositorio Oficial de Plantillas de Planeamiento Didáctico 2027
**Ministerio de Educación Pública de Costa Rica (MEP)**  
**Dirección de Desarrollo Curricular (DDC)**  
**Consejo Superior de Educación (CSE)**  

---

| Metadato | Detalle |
| :--- | :--- |
| **Documento:** | `app/docs/spec.md` |
| **Rol en el Proyecto:** | **Única Fuente de Verdad (SSOT - Single Source of Truth)** |
| **Metodología:** | Spec-Driven Development (SDD) |
| **Versión del Sistema:** | `2.1.0` (`[versión].[liberación].[compilado]`) |
| **Rama Activa:** | `ddc-planes-digitales-2.1.0` |
| **Estado:** | Aprobado y Vigente |
| **Repositorio:** | `producciongespro/ddc-planes-digitales` |

---

## 1. Contexto Institucional y Propósito

El **Repositorio de Plantillas de Planeamiento Didáctico 2027** es una plataforma web institucional desarrollada para el Ministerio de Educación Pública de Costa Rica (MEP), concebida bajo la supervisión directa de la Dirección de Desarrollo Curricular (DDC) y aprobada por el Consejo Superior de Educación (CSE).

La aplicación opera dentro de un **App Shell** institucional con soporte completo para **Modo Claro y Modo Oscuro** (certificado WCAG 2.1 AA, detección automática de `prefers-color-scheme` y script anti-FOUC en `index.html`) y guía a la persona docente a través de un **flujo visual progresivo de 4 vistas** con estética CSS-First, efecto bisel interno (`.ddc-bevel-stage`) y el personaje guía institucional `libro.png`:

1. **`1- Ofertas educativas`** (`VistaOfertas.jsx`)
2. **`2- Asignatura`** (`VistaAsignaturas.jsx`)
3. **`3- Nivel`** (`VistaNivel.jsx`)
4. **`4- Plantillas`** (`VistaPlantillas.jsx`)

### 1.1 Objetivo General
Proveer a todo el cuerpo docente de Costa Rica un canal institucional centralizado, veloz, accesible y autónomo para la consulta visual guiada y descarga segura de las plantillas oficiales de planeamiento didáctico y orientaciones de aplicación para el curso lectivo 2027.

### 1.2 Alcance del Catálogo Real 2027
- **Registros Curriculares Oficiales:** 226 registros en `app/public/assets/data/ddc-datos.json` distribuidos en las 7 Ofertas Educativas de la DDC (incluyendo registros de Orientaciones Generales por oferta).
- **Documentos Disponibles:** 217 archivos oficiales en formatos `.zip` (182), `.docx` (15), `.pdf` (12) y `.7z` (8).
- **Soporte Multi-archivo y Empaquetado en Navegador:** Cada nivel curricular puede contener uno o múltiples archivos. Cuando un nivel dispone de 2 o más archivos verificados, el sistema permite descargarlos en un único paquete `.zip` generado dinámicamente en el navegador (`fflate`, modo *store* sin recomprimir).
- **Cobertura Territorial:** Diseñado como aplicación 100% estática y portable (`base: './'`) para funcionar en la raíz o en cualquier subcarpeta de Apache/NGINX, incluso bajo redes con ancho de banda limitado o intermitente.

### 1.3 Coordinación de Desarrollo
El contrato operativo del equipo de 12 roles especializados está documentado en `app/docs/agents.md`. El Sponsor (Chris) toma las decisiones del producto y autoriza de forma exclusiva los commits y despliegues (`git commit` / `git push`).

- **Trabajo y pruebas en local:** Durante cambios pequeños, medianos o grandes se ejecutan única y exclusivamente las pruebas unitarias (`npm run test:unit` o suite unitaria específica).
- **Pre-Commit y Sincronización en la nube:** Única y exclusivamente cuando el Sponsor solicita ejecutar commit y sincronización, se ejecutan `npm run lint`, `npm run format:check`, `npm run audit:guardrails`, `npm test` y `npm run build`.

---

## 2. Requisitos Funcionales (RF)

### RF-01: Carga Asíncrona Desacoplada del Catálogo Curricular
- **Descripción:** La aplicación no empaqueta el catálogo dentro del bundle JavaScript de React. Consulta `assets/data/ddc-datos.json` de forma asíncrona al iniciar, resolviendo la ruta mediante `resolverRutaPublica('assets/data/ddc-datos.json')` (`import.meta.env.BASE_URL`).
- **Comportamiento:**
  - Ejecuta `fetch(url, { cache: 'no-cache' })` con revalidación estándar HTTP/ETag (sin query string `?_t=`).
  - Permite actualizar materias, rutas o anexos directamente en el servidor sin recompilar la aplicación (`npm run build`).
  - Valida que la respuesta sea HTTP OK y un arreglo JSON válido; en caso contrario lanza un error descriptivo en español.

### RF-02: Pantalla de Carga Institucional (Splash Screen) y Resiliencia de Red
- **Descripción:** Mientras el catálogo se consulta por red, la interfaz muestra `SplashScreen.jsx` a pantalla completa.
- **Comportamiento:**
  - Mantiene una permanencia mínima de **1200 ms** en carga exitosa para evitar parpadeos; una red lenta puede prolongarla. Los errores aparecen tan pronto como se detectan.
  - Muestra el título oficial **`Plantillas de Planeamiento Didáctico`**, el personaje institucional `libro.png` y un indicador de carga accesible.
  - Ante cualquier falla de red o HTTP (404, 500, offline), conmuta a una vista de contingencia con mensaje claro en español y el botón **"Reintentar conexión"**.

### RF-03: Flujo Visual Guiado en 4 Vistas y Salto de Niveles Virtuales
- **Descripción:** La navegación curricular está orquestada por `CatalogoFlujo.jsx` y `useNavegacionCatalogo.js` sin buscador de texto ni filtros de columna:
  1. **Vista 1 (`1- Ofertas educativas` — `VistaOfertas.jsx`):** Presenta los botones de las 7 Ofertas Educativas ordenados según `ORDEN_OFERTAS_CODIGO` con su paleta WCAG AA e íconos SVG (`OfertaIcon`), junto al personaje `libro.png` y el globo de diálogo `Paso 1 de 4`.
  2. **Vista 2 (`2- Asignatura` — `VistaAsignaturas.jsx`):** Muestra las asignaturas de la oferta seleccionada (excluyendo registros `esOrientaciones`), ordenadas alfabéticamente en español (`es`), con su ícono `AsignaturaIcon` y globo `Paso 2 de 4 • Seleccione la asignatura correspondiente`.
     - **Botón `Orientaciones Generales`:** Si la oferta cuenta con un registro `esOrientaciones: true` (carpeta `orientaciones`), despliega debajo del personaje el botón **`Orientaciones Generales`** (enlace directo en nueva pestaña `target="_blank" rel="noopener noreferrer"` si tiene archivo, o botón deshabilitado `Orientaciones (próximamente)` si aún no posee documento).
  3. **Vista 3 (`3- Nivel` — `VistaNivel.jsx`):** Muestra los niveles/grados aplicables ordenados por progresión académica oficial (`ordenarGrados`: Preescolar → 1° a 12° año → orden alfabético español) y globo `Paso 3 de 4 • Seleccione el nivel correspondiente`.
     - **Salto de Niveles Virtuales:** Cuando una asignatura tiene como único grado un nivel virtual (`'Nivel Único'` o `'Multigrado / Unidocente'`), `useNavegacionCatalogo.js` salta automáticamente la Vista 3 y lleva directo a la Vista 4 (`4- Plantillas`). Al retroceder (`Escape` o píldora `Volver a:`), regresa directamente a la Vista 2 sin quedar atrapado en el nivel virtual.
  4. **Vista 4 (`4- Plantillas` — `VistaPlantillas.jsx`):** Presenta la tabla **`PLANTILLAS DESCARGABLES`** con los documentos del nivel seleccionado y globo `Paso 4 de 4 • Descargue las plantillas oficiales`.

### RF-04: Barra Superior de Navegación (`StageTopBar.jsx`) y Retorno Rápido
- **Descripción:** En la parte superior del escenario `.ddc-bevel-stage`, `StageTopBar.jsx` muestra la pestaña de la etapa actual (`1- Ofertas educativas`, `2- Asignatura`, `3- Nivel`, `4- Plantillas`) y las píldoras clicables **`Volver a:`** con el color exacto de cada selección (`[Oferta]`, `[Asignatura]`, `[Nivel]`, omitiendo niveles virtuales).
- **Comportamiento:**
  - Al cambiar de paso, el foco se traslada automáticamente al encabezado del paso (`headingRef`) y se anuncia mediante una región `aria-live="polite"`.
  - La tecla `Escape` retrocede un paso (cuando no hay un modal abierto).
  - Hacer clic sobre la banda azul del `Header` restablece la navegación a la Vista 1 (`resetKey`).

### RF-05: Validación `HEAD`, Descarga Individual y Paquete ZIP Único en Navegador
- **Descripción:** En la Vista 4 (`VistaPlantillas.jsx`), antes de habilitar los enlaces de descarga, el componente verifica en tiempo real la existencia física de los archivos declarados (excepto en entorno `MODE === 'test'`).
- **Comportamiento:**
  - **Validación `HEAD`:** Ejecuta `fetch(resolverRutaPublica(arch.ruta), { method: 'HEAD', cache: 'no-store' })` para cada archivo y descarta respuestas fallidas o respuestas HTML de fallback (`content-type: text/html`), mostrando únicamente los documentos realmente disponibles.
  - **Descarga Individual:** Cada fila muestra el nombre del archivo y un botón con su formato y tamaño legible (ej. `ZIP (1.2 MB)`, `PDF (450 KB)`, `DOCX (120 KB)`).
  - **Descarga Masiva (`Descargar todo (N)`):** Visible cuando existen **2 o más documentos disponibles**. Gestionada por `useDescargas.js`, descarga los archivos y genera en memoria un único archivo `.zip` mediante `fflate` (`zipSync`, modo *store* sin recomprimir) con nombre normalizado `<nivel-limpio>_<DD-MM-YYYY>_<HH-MM>.zip`, informando el progreso mediante un aviso accesible `role="status"`.

### RF-06: Encabezado (`Header.jsx`), Pie de Página (`Footer.jsx`) y Modal `Acerca de` (`AboutModal.jsx`)
- **Header (`Header.jsx`):** Banda azul institucional esculpida en CSS con logo MEP, título oficial **`Plantillas de Planeamiento Didáctico`** (clic vuelve a Vista 1; sin botón `Inicio`), controles apilados **`Oscuro`/`Claro`** y **`Acerca de`**, y botón **`¡Califícame!`** a la derecha.
- **Footer (`Footer.jsx`):** 100% CSS dividido en 3 secciones: izquierda `©2026 - Dirección de Desarrollo Curricular (DDC).`, centro correo `direccion.curricular@mep.go.cr` (`mailto:`), derecha `• Planeamiento 2027`.
- **Modal `Acerca de` (`AboutModal.jsx`):** Implementado con `<dialog>` nativo accesible (`showModal()` + fallback JSDOM, foco inicial en «Aceptar», retorno de foco al disparador y protección anti-doble disparo en `Escape`). Contiene las secciones oficiales 2027 (*Propósito del Repositorio*, *Dirección de Desarrollo Curricular (DDC)*, *¿Qué encontrará en este repositorio?* con tarjeta única *Paquetes Oficiales ZIP*, *Aprobación Legal y Vigencia* CSE y sección **Créditos** del equipo).

### RF-07: Modo Claro y Modo Oscuro Institucional (WCAG 2.1 AA)
- **Descripción:** Gestionado por `useTheme.js` y variables CSS en `src/index.css` + `src/theme/paleta.js`.
- **Comportamiento:**
  - Detecta la preferencia del sistema (`prefers-color-scheme`) si no existe selección guardada en `localStorage`.
  - Un script inline en `app/index.html` aplica la clase `.dark` antes del primer pintado para evitar parpadeo (FOUC).
  - Todos los colores de `PALETA_OFERTAS`, `PALETA_DINAMICA` y controles interactivos cumplen contraste mínimo **4.5:1** (verificado automáticamente en `contraste.test.js`).

---

## 3. Requisitos No Funcionales (RNF)

| Identificador | Requisito | Criterio de Aceptación |
| :--- | :--- | :--- |
| **RNF-01** | **Arquitectura App Shell y Responsividad Fluida** | Header fijo (`flex-shrink-0 z-20`), Footer fijo (`flex-shrink-0 z-20`). El desplazamiento vertical ocurre en el contenedor interno de cada vista; cero desbordamiento horizontal entre 320px y 4K. |
| **RNF-02** | **Rendimiento y Peso** | Bundle JavaScript principal compilado (`dist/assets/*.js`) < 300 KB. Carga rápida con revalidación HTTP estándar. |
| **RNF-03** | **Portabilidad y Despliegue** | 100% estático con `base: './'` en Vite. Funciona en la raíz o en cualquier subcarpeta de Apache/NGINX sin motores PHP, Node.js ni bases de datos en producción. Incluye `public/.htaccess` con cabeceras de seguridad (CSP, `nosniff`, `Referrer-Policy`) y políticas de caché. |
| **RNF-04** | **Tratamiento y Accesibilidad** | Redacción formal en tratamiento de «usted» (*«seleccione»*, *«descargue»*). Cumplimiento WCAG 2.1 AA y Ley 7600 verificado con `contraste.test.js`, `a11y.test.jsx` (`vitest-axe`) y `sensory.test.jsx`. |
| **RNF-05** | **Dualidad Ortográfica Estricta** | **En UI:** ortografía RAE estricta con tildes y numerales romanos (*Matemática*, *Educación Cívica*, *Sétimo*, *I y II Ciclos*). **En disco / rutas:** carpetas y archivos normalizados en `kebab-case` POSIX sin tildes ni espacios (`normalizar-estructura-fisica.mjs`). |
| **RNF-06** | **Blindaje Anti-Mojibake y UTF-8** | Todos los archivos de código, datos y documentación en **UTF-8 sin BOM** y saltos LF (`.editorconfig`). |
| **RNF-07** | **Certificación Multi-Pantalla (20 Viewports)** | Layout auditado en pre-commit contra 20 resoluciones comerciales (320px a 3840px) en `responsive.test.jsx`. |
| **RNF-08** | **Calidad Estática y Tipado JSDoc** | ESLint 9 (`react`, `react-hooks`, `jsx-a11y`, `react-refresh`), Prettier y `jsconfig.json` con `checkJs` ejecutados en CI sobre Node 22 LTS. |

---

## 4. Contrato de Datos (Data Schema)

El archivo `app/public/assets/data/ddc-datos.json` es la única fuente de verdad taxonómica del catálogo y se genera/actualiza a partir de la estructura física mediante `app/scripts/generate-catalog-2027.mjs` y `app/scripts/normalizar-estructura-fisica.mjs`.

### 4.1 Estructura de Cada Registro Curricular

```typescript
interface ArchivoCurricular {
  nombre: string;          // Nombre visible o del archivo (ej. "matematica-primer-ano.zip")
  tipo: string;            // Formato en mayúsculas: "ZIP" | "PDF" | "DOCX" | "7Z"
  ruta: string;            // Ruta web relativa normalizada: "/assets/data/ddc-planeamientos/..."
  tamanoBytes: number;     // Tamaño exacto en bytes
  tamanoLegible: string;   // Tamaño formateado (ej. "1.2 MB", "450 KB")
}

interface PlaneamientoCurricular2027 {
  id: string;                    // Identificador único (ej. "DDC-2027-001")
  ofertaCodigo: string;          // "PREESCOLAR" | "I-II-CICLOS" | "III-DIVERSIFICADA" | "EPJA" | "ESPECIAL" | "INTERCULTURAL" | "UNIDOCENTES"
  ofertaNombre: string;          // Nombre visual institucional oficial
  ofertaBadgeColor: string;      // Color temático ("amber" | "blue" | "indigo" | "emerald" | "purple" | "rose" | "teal")
  asignatura: string;            // Nombre de la asignatura o área curricular
  grado: string;                 // Nivel/grado académico o nivel virtual ("Nivel Único", "Multigrado / Unidocente")
  esOrientaciones?: boolean;     // true cuando corresponde al documento de Orientaciones Generales de la oferta
  rutaRelativa: string;          // Subruta normalizada dentro de ddc-planeamientos
  archivos: ArchivoCurricular[]; // Lista de archivos disponibles para este nivel
  archivoPrincipal: string;      // Nombre del archivo representativo principal
  rutaDescarga: string;          // Ruta web del archivo principal
  descargas?: number;            // Metadato numérico heredado (no mostrado como estadística en UI)
  vigencia: string;              // Ciclo lectivo de vigencia ("2027")
}
```

---

## 5. Taxonomía Oficial de las 7 Ofertas Educativas de la DDC

| # | Código | Oferta Curricular Oficial | Registros en Catálogo Real 2027 |
| :---: | :--- | :--- | :---: |
| **1** | `PREESCOLAR` | **Educación Preescolar** | 7 |
| **2** | `I-II-CICLOS` | **I y II Ciclos** | 85 |
| **3** | `III-DIVERSIFICADA` | **III Ciclo y Educación Diversificada** | 92 |
| **4** | `EPJA` | **Educación para Personas Jóvenes y Adultas** | 10 |
| **5** | `ESPECIAL` | **Educación Especial** | 17 |
| **6** | `INTERCULTURAL` | **Educación Intercultural** | 2 |
| **7** | `UNIDOCENTES` | **Unidocentes** | 13 |

**Total en Catálogo Real 2027 (`ddc-datos.json`):** 226 registros curriculares y 216 archivos descargables.

---

## 6. Guardrails y Reglas Inquebrantables

1. **100% Estático en Producción:** Prohibido introducir backend dinámico (PHP, Node runtime o bases de datos) en el sitio publicado.
2. **Desacople del Catálogo:** Prohibido importar `ddc-datos.json` directamente en el bundle de React; siempre debe consultarse mediante `fetch()`.
3. **Control de Versiones Estricto:** Nunca ejecutar `git commit` ni `git push` de forma automática sin autorización expresa del Sponsor.
4. **Codificación UTF-8 sin BOM:** Todo archivo creado o modificado debe guardarse en UTF-8 sin BOM para evitar mojibake.
5. **Preservación del App Shell y WCAG AA:** Header y Footer fijos, cero desbordamiento horizontal y contraste mínimo 4.5:1 en Modo Claro y Oscuro.
6. **Datos Físicos fuera de Git:** Nunca versionar archivos físicos de planeamientos ni paquetes ZIP en Git; únicamente se versiona `app/public/assets/data/ddc-datos.json`.
7. **Única Fuente de Verdad (SSOT):** Todo cambio arquitectónico o funcional relevante debe reflejarse en `app/docs/spec.md`, `app/docs/MEMORY.md` y `app/docs/CHANGELOG.md`.
