# DDC Planes Digitales (Plantillas de Planeamiento Didáctico 2027)

Aplicación web institucional desarrollada para el **Ministerio de Educación Pública de Costa Rica (MEP)** y la **Dirección de Desarrollo Curricular (DDC)**. Permite a las personas docentes de todo el país consultar y descargar las plantillas oficiales de planeamiento didáctico y orientaciones de aplicación aprobadas por el Consejo Superior de Educación (CSE) para el curso lectivo 2027.

---

## Especificaciones Generales
- **Versión del Software:** `2.1.0` (fuente única en `app/package.json` y `app/src/data/version.json`).
- **Catálogo Real 2027 (`app/public/assets/data/ddc-datos.json`):** 226 registros curriculares y 216 archivos descargables (`ZIP`, `DOCX`, `PDF`, `7Z`) organizados en las 7 ofertas educativas de la DDC:
  1. Educación Preescolar (7 registros)
  2. I y II Ciclos (85 registros)
  3. III Ciclo y Educación Diversificada (92 registros)
  4. Educación para Personas Jóvenes y Adultas (10 registros)
  5. Educación Especial (17 registros)
  6. Educación Intercultural (2 registros)
  7. Unidocentes (13 registros)

---

## Tecnologías y Arquitectura
- **Frontend:** React 19, JavaScript (ES Modules + JSDoc `checkJs`), Tailwind CSS 4, Vite 8, `fflate` (generación de paquete ZIP único en navegador sin recomprimir).
- **Arquitectura Modular:** Flujo visual progresivo de 4 vistas (`src/components/catalogo/`), hooks dedicados (`src/hooks/`), paleta WCAG 2.1 AA (`src/theme/paleta.js`) y capa de datos desacoplada (`src/data/planes2027Data.js`).
- **Funcionalidades Clave:**
  - Acceso directo a **Orientaciones Generales** por oferta educativa desde la vista de asignaturas.
  - Salto automático de niveles virtuales (`Nivel Único`, `Multigrado / Unidocente`) hacia las plantillas descargables.
  - Verificación `HEAD` en tiempo real de archivos disponibles antes de habilitar su descarga.
  - Modo Claro y Oscuro con detección automática de `prefers-color-scheme`, persistencia local y script anti-FOUC.
  - Modal accesible `Acerca de` (`<dialog>` nativo) con textos oficiales 2027 y créditos del equipo.
- **Despliegue Portátil:** Compila con `base: './'` y resolución relativa (`resolverRutaPublica`) para funcionar en la raíz o en cualquier subcarpeta de Apache (ver `app/docs/DESPLIEGUE.md`).

---

## Instalación y Comandos Locales

### Prerrequisitos
- Node.js **22 LTS** o superior (ver `app/.nvmrc`)
- Git

### Pasos
```bash
cd app
npm ci
npm run dev
```

### Scripts principales (dentro de `app/`)
| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo (`http://localhost:5173`) |
| `npm run lint` | Auditoría estática con ESLint 9 (`react`, `react-hooks`, `jsx-a11y`, `react-refresh`) |
| `npm run format:check` | Verificación de formato con Prettier |
| `npm run generar-zips` | Genera un ZIP único por nivel con 2 o más archivos (en `public/assets/data/zips/`, ignorado por Git) |
| `npm run test:unit` | Pruebas unitarias rápidas para desarrollo local (6 suites) |
| `npm test` | Suite completa (11 suites: unitarias, contraste WCAG, `axe-core`, responsividad, caos, sensorial y guardrails) |
| `npm run audit:guardrails` | Auditoría de guardrails de seguridad, UTF-8 y catálogo |
| `npm run build` | Compilación de producción en `app/dist/` |

---

## Documentación del Proyecto (`app/docs/`)
- `app/docs/spec.md` — Especificación técnica y funcional (Única Fuente de Verdad - SSOT).
- `app/docs/MEMORY.md` — Memoria técnica persistente, hitos y decisiones del proyecto.
- `app/docs/CHANGELOG.md` — Historial de cambios notables por versión.
- `app/docs/DESPLIEGUE.md` — Guía de preparación de catálogo y publicación en Apache.
- `app/docs/testing-plan.md` — Plan de pruebas automatizadas y detalle de las 11 suites.
- `app/docs/quality-gates.md` — Protocolo de puertas de calidad pre-commit y CI/CD.
- `app/docs/CONTRIBUTING.md` — Guía de contribución y estándares de código.
- `app/docs/agents.md` — Matriz de roles y cadencia operativa del equipo.

---

## Créditos Institucionales
- **Institución:** Ministerio de Educación Pública de Costa Rica (MEP).
- **Dependencia:** Dirección de Desarrollo Curricular (DDC).
- **Aprobación:** Consejo Superior de Educación (CSE).
- **Ciclo Lectivo:** Vigencia 2027.
