# DDC Planes Digitales (Repositorio Curricular Oficial 2027)

Aplicación web institucional desarrollada para el **Ministerio de Educación Pública de Costa Rica (MEP)** y la **Dirección de Desarrollo Curricular (DDC)**. Permite a las personas docentes de todo el país consultar y descargar las plantillas de planeamiento didáctico oficiales aprobadas por el Consejo Superior de Educación (CSE) para el ciclo lectivo 2027.

---

## Especificaciones Generales
- **Versión del Software:** `2.1.0` (fuente única en `app/package.json` y `app/src/data/version.json`).
- **Total de Planeamientos:** 197 niveles curriculares oficiales en 7 ofertas educativas de la DDC:
  1. Educación Preescolar (Materno Infantil, Interactivo II, Transición y Grupo Heterogéneo)
  2. I y II Ciclos (Primaria regular de 1° a 6° año)
  3. III Ciclo y Educación Diversificada (Secundaria Académica y Técnica)
  4. Educación de Personas Jóvenes y Adultas (EPJA - IPEC / CINDEA)
  5. Educación Especial (Servicios y Centros de Apoyo)
  6. Educación Intercultural (Culturas y Lenguas Indígenas)
  7. Escuelas Unidocentes (Multigrado)

---

## Tecnologías y Arquitectura
- **Frontend:** React 19, JavaScript (ES Modules + JSDoc `checkJs`), Tailwind CSS 4, Vite 8.
- **Arquitectura Modular:** Flujo progresivo de 4 vistas (`src/components/catalogo/`), hooks dedicados (`src/hooks/`), paleta WCAG 2.1 AA (`src/theme/paleta.js`) y capa de datos desacoplada (`src/data/planes2027Data.js`).
- **Temas:** Modo Claro y Oscuro con detección automática de `prefers-color-scheme` y persistencia local sin parpadeo.
- **Despliegue Portátil:** Compila con `base: './'` para funcionar en la raíz o en cualquier subcarpeta de Apache (ver `app/docs/DESPLIEGUE.md`).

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
| `npm run lint` | Auditoría estática con ESLint (`react`, `react-hooks`, `jsx-a11y`) |
| `npm run format:check` | Verificación de formato con Prettier |
| `npm run generar-zips` | Genera un ZIP único por nivel con 2 o más archivos (en `public/data/zips/`, ignorado por Git) |
| `npm run test:unit` | Pruebas unitarias rápidas |
| `npm test` | Suite completa (unitarias, contraste WCAG, `axe-core`, responsividad, caos y guardrails) |
| `npm run build` | Compilación de producción en `app/dist/` |

---

## Créditos Institucionales
- **Institución:** Ministerio de Educación Pública de Costa Rica (MEP).
- **Dependencia:** Dirección de Desarrollo Curricular (DDC).
- **Aprobación:** Consejo Superior de Educación (CSE).
- **Ciclo Lectivo:** Vigencia 2027.
