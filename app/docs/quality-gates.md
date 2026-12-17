# PROTOCOLO DE PUERTAS DE CALIDAD Y ARNESES PRE-COMMIT (QUALITY-GATES.MD)
## Repositorio Curricular Oficial de Plantillas de Planeamiento Didáctico 2027
**Ministerio de Educación Pública de Costa Rica (MEP)**  
**Dirección de Desarrollo Curricular (DDC)**  

---

| Metadato | Detalle |
| :--- | :--- |
| **Documento:** | `app/docs/quality-gates.md` |
| **Rol en el Proyecto:** | **Protocolo de Blindaje Pre-Commit y CI/CD (SDD)** |
| **Nivel de Estándar:** | Enterprise Quality Gate |
| **Estado:** | Aprobado y Activo |
| **Versión del Sistema:** | `2.1.0` |

---

## 1. Propósito y Filosofía

Garantizar que **ningún error humano, degradación visual, problema de accesibilidad, corrupción de caracteres o falla arquitectónica llegue al repositorio en GitHub ni a producción**.

### Regla Estricta de Trabajo Local vs. Auditoría Pre-Commit y Sincronización
- **Durante el trabajo y pruebas en local (cambios pequeños, medianos o grandes):** Se ejecutan **única y exclusivamente las pruebas unitarias** (`npm run test:unit` o la suite unitaria específica) con los subagentes correspondientes (`qa_engineer`, `frontend_developer`, `backend_developer`). **No** se ejecutan los arneses (`responsive`, `chaos`, `sensory`, `a11y`) ni los guardrails (`guardrails.test.js` / `npm run audit:guardrails`) en pruebas locales.
- **Única y exclusivamente al solicitar Commit y Sincronización en la nube («ejecuta commit y sincroniza»):** Entran en juego todos los subagentes de cierre (`qa_engineer`, `software_tester`, `devops_sre` y `auditor_seguridad`) para ejecutar las **3 Puertas de Calidad en Cascada** antes del commit.

---

## 2. Las 3 Puertas de Calidad en Cascada (Quality Gates)

```
          [Instrucción de Chris: "Ejecuta commit y sincroniza"]
                                 │
                                 ▼
   ┌─────────────────────────────────────────────────────────────┐
   │  PUERTA 1: CALIDAD ESTÁTICA Y GUARDRAILS (auditor_seguridad)│
   │  - ESLint 9 (`react`, `react-hooks`, `jsx-a11y`)            │
   │  - Prettier (`npm run format:check`)                        │
   │  - Auditoría de dependencias (`npm audit --omit=dev`)       │
   │  - 10 Guardrails automatizados (`npm run audit:guardrails`) │
   │    • Cero Mojibake en código y JSON                         │
   │    • Cero rutas físicas de Windows (C:\) en catálogo        │
   │    • Cero imports directos de ddc-datos.json en el bundle   │
   │    • Tratamiento formal institucional («usted»)             │
   │    • Rutas web kebab-case y visualización sin prefijos      │
   │    • Integridad física y paridad con el catálogo            │
   └────────────────────────────┬────────────────────────────────┘
                                │ (Superado al 100%)
                                ▼
   ┌─────────────────────────────────────────────────────────────┐
   │  PUERTA 2: SUITE COMPLETA Y ARNESES (qa_engineer / auditor) │
   │  - Las 11 suites automatizadas (`npm test` / Vitest 5)      │
   │  - 6 Suites unitarias (datos, vistas, splash, error,        │
   │    contraste WCAG 2.1 AA, AboutModal)                       │
   │  - Accesibilidad automatizada `vitest-axe` (`a11y.test.jsx`)│
   │  - Matriz de 20 Resoluciones Comerciales (320px a 4K UHD)   │
   │  - Arnés de Caos (red offline, JSON corrupto, ZIP fflate)   │
   │  - Arnés Sensorial (Ley 7600, WCAG AA, Modo Claro/Oscuro)   │
   └────────────────────────────┬────────────────────────────────┘
                                │ (Superado al 100%)
                                ▼
   ┌─────────────────────────────────────────────────────────────┐
   │  PUERTA 3: COMPILACIÓN DE PRODUCCIÓN (devops_sre)           │
   │  - Compilación limpia con Vite 8 (`npm run build`)          │
   │  - Verificación de peso: Bundle JS principal < 300 KB       │
   │  - Rutas portátiles (`base: './'`) y `.htaccess` en `dist/` │
   └────────────────────────────┬────────────────────────────────┘
                                │ (Superado al 100%)
                                ▼
   ┌─────────────────────────────────────────────────────────────┐
   │  AUTORIZACIÓN DE CONTROL DE VERSIONES (GIT)                 │
   │  - Staging controlado de archivos (`git status` / `git add`)│
   │  - Commit con fecha y descripción institucional             │
   │  - Sincronización con GitHub (`git push`)                   │
   │  - Reporte consolidado de certificación a Chris             │
   └─────────────────────────────────────────────────────────────┘
```

---

## 3. Criterios de Aborto Inmediato (Reglas de Parada)

Si cualquiera de las siguientes condiciones se presenta durante la ejecución pre-commit, el proceso se **aborta de inmediato** y se reporta el archivo y línea exactos del fallo:

1. **Detección de Mojibake:** Secuencias corruptas (`Ã¡`, `Ã©`, `Ã±`, `Â°`, etc.) en código, JSON o documentación.
2. **Presencia de Rutas Locales:** Cadenas como `C:\` o `carpetaFisica` en `app/public/assets/data/ddc-datos.json`.
3. **Acoplamiento del Catálogo:** Cualquier sentencia `import` que cargue estáticamente `ddc-datos.json` en `app/src/`.
4. **Fallo de Lint, Formato o Contraste:** Errores de ESLint/Prettier o contraste inferior a 4.5:1 en la paleta institucional.
5. **Fallo en Pruebas o Arneses:** Cualquier aserción incumplida en las 11 suites de Vitest o desbordamiento horizontal en los 20 viewports.
6. **Datos Físicos en Git:** Presencia de carpetas físicas de planeamientos o archivos ZIP en el área de staging de Git.
7. **Exceso de Peso en Bundle:** Archivo JavaScript principal compilado superior a 300 KB.

---

## 4. Implementación en Git y la Nube (CI/CD)

### 4.1 Entorno Local (Husky + `lint-staged`)
- Configurado en `app/package.json` para ejecutar `eslint --fix` y `prettier --write` sobre `src/**/*.{js,jsx}` y `prettier --write` sobre `src/**/*.{css,json}`.

### 4.2 Pipeline de GitHub Actions (`.github/workflows/ci.yml`)
- Se dispara en `push` y `pull_request` sobre `main` y ramas `ddc-planes-digitales-*`.
- Corre en `ubuntu-latest` con **Node.js 22 LTS** leído desde `app/.nvmrc` y caché de `npm`, dentro de `./app`:
  1. `npm ci`
  2. `npm audit --audit-level=high --omit=dev`
  3. `npm run lint`
  4. `npm run format:check`
  5. `npm test`
  6. `npm run build`
