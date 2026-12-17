# Guía de Contribución

1. **Ramas:** crear una rama descriptiva a partir de la rama activa antes de iniciar cambios.
2. **Entorno:** usar Node 22 LTS (`app/.nvmrc`) e instalar dependencias con `npm ci` dentro de `app/`.
3. **Estándares de código:**
   - Ejecutar `npm run lint` y `npm run format:check` antes de solicitar revisión.
   - Guardar todos los archivos en **UTF-8 sin BOM** y saltos de línea LF (ver `.editorconfig`).
   - Mantener los textos de la interfaz en tratamiento formal de usted y con ortografía RAE.
   - Mantener las rutas de archivos y carpetas en `kebab-case` sin tildes ni espacios.
4. **Datos físicos:** nunca subir a Git carpetas físicas de planeamientos, archivos PDF de plantillas ni paquetes ZIP. Únicamente se versiona `app/public/assets/data/ddc-datos.json`.
5. **Pruebas:** ejecutar `npm run test:unit` durante el desarrollo local y `npm test` + `npm run build` antes de preparar un commit.
