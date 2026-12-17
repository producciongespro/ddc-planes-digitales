# Guía de Despliegue en Apache (Producción)

## Prerrequisitos
- Node.js **22 LTS** o superior (ver `app/.nvmrc`).
- Estructura física de documentos en `app/public/assets/data/ddc-planeamientos/` (no versionada en Git).

## Preparación del Catálogo Físico (cuando se actualizan plantillas)
Si se incorporan o reemplazan carpetas físicas en `app/public/assets/data/ddc-planeamientos/`, ejecute desde `app/`:
1. Normalizar nombres de carpetas y archivos a `kebab-case` POSIX sin tildes ni espacios:
   ```bash
   node scripts/normalizar-estructura-fisica.mjs
   ```
2. Regenerar el catálogo maestro `app/public/assets/data/ddc-datos.json` (incluyendo registros `esOrientaciones` y niveles virtuales):
   ```bash
   node scripts/generate-catalog-2027.mjs
   ```
3. (Opcional) Generar paquetes ZIP únicos precompilados para niveles con 2 o más archivos (en `app/public/assets/data/zips/`, ignorado por Git):
   ```bash
   npm run generar-zips
   ```
   > Nota: En producción, el navegador también puede empaquetar dinámicamente en un único ZIP (sin recomprimir) mediante `fflate` cuando un nivel posee 2 o más archivos verificados por `HEAD`.

## Pasos de publicación
1. Instalar dependencias limpias:
   ```bash
   cd app
   npm ci
   ```
2. Ejecutar verificación de calidad:
   ```bash
   npm run lint
   npm run format:check
   npm test
   ```
3. Compilar el paquete de producción:
   ```bash
   # Opcional: definir la URL pública para Open Graph (WhatsApp/Teams)
   # Por defecto se toma de app/.env (VITE_SITE_URL)
   # VITE_SITE_URL=https://www.mep.go.cr/ddc-planes npm run build
   npm run build
   ```
4. Copiar el contenido de `app/dist/` al directorio destino en Apache (raíz o cualquier subcarpeta).
   - Vite compila con `base: './'` y todas las rutas se resuelven con `resolverRutaPublica()`, por lo que **no requiere reconfiguración** si cambia la subcarpeta.
   - Copiar también `app/public/assets/data/ddc-planeamientos/` (y `app/public/assets/data/zips/` si se generaron) dentro de `data/` en el servidor si se despliegan por separado.
   - El archivo `.htaccess` incluido en `dist/` configura cabeceras de seguridad (CSP, `nosniff`, `Referrer-Policy`) y caché (ETag para `ddc-datos.json`, caché larga para `assets/`).
