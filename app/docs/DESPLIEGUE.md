# Guía de Despliegue en Apache (Producción)

## Prerrequisitos
- Node.js **22 LTS** o superior (ver `app/.nvmrc`).
- Estructura física de documentos en `app/public/data/ddc-planeamientos/` (no versionada en Git).

## Pasos de publicación
1. Instalar dependencias limpias:
   ```bash
   cd app
   npm ci
   ```
2. Generar los paquetes ZIP únicos para niveles con 2 o más archivos (incremental):
   ```bash
   npm run generar-zips
   ```
   Los paquetes se guardan en `app/public/data/zips/` (ignorado por Git) y se registra su ruta y tamaño en `app/public/data/ddc-datos.json`.
3. Ejecutar verificación de calidad:
   ```bash
   npm run lint
   npm test
   ```
4. Compilar el paquete de producción:
   ```bash
   # Opcional: definir la URL pública para Open Graph (WhatsApp/Teams)
   # VITE_SITE_URL=https://www.mep.go.cr/ddc-planes npm run build
   npm run build
   ```
5. Copiar el contenido de `app/dist/` al directorio destino en Apache (raíz o cualquier subcarpeta).
   - Vite compila con `base: './'`, por lo que **no requiere reconfiguración** si cambia la subcarpeta.
   - Copiar también `app/public/data/ddc-planeamientos/` y `app/public/data/zips/` dentro de `data/` en el servidor si se despliegan por separado.
   - El archivo `.htaccess` incluido en `dist/` configura cabeceras de seguridad (CSP, `nosniff`, `Referrer-Policy`) y caché (ETag para `ddc-datos.json`, caché larga para `assets/`).
