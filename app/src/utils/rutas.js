/**
 * Utilidades de rutas públicas independientes del punto de despliegue.
 *
 * Vite expone `import.meta.env.BASE_URL` según la opción `base` (aquí `./`),
 * de modo que `dist/` funciona en la raíz del dominio o en cualquier subcarpeta
 * de Apache sin reconfigurar.
 */

const BASE = import.meta.env?.BASE_URL ?? '/';

/**
 * Convierte una ruta pública (p. ej. `/assets/data/archivo.pdf` o `assets/x.png`)
 * en una ruta resoluble desde la ubicación real de la aplicación.
 * Las URL absolutas (http, https, data, blob) se devuelven sin cambios.
 * @param {string} ruta
 * @returns {string}
 */
export function resolverRutaPublica(ruta = '') {
  if (!ruta) return '';
  if (/^(?:[a-z]+:)?\/\//i.test(ruta) || /^(data|blob):/i.test(ruta)) return ruta;
  const limpia = String(ruta).replace(/^\.?\/+/, '');
  const codificada = limpia
    .split('/')
    .map((segmento) => {
      try {
        return encodeURIComponent(decodeURIComponent(segmento));
      } catch {
        return encodeURIComponent(segmento);
      }
    })
    .join('/');
  const base = BASE.endsWith('/') ? BASE : `${BASE}/`;
  return `${base}${codificada}`;
}

/** Rutas de imágenes institucionales. */
export const IMAGENES = Object.freeze({
  libro: resolverRutaPublica('assets/images/libro.png'),
  header: resolverRutaPublica('assets/images/header.jpg'),
  calificame: resolverRutaPublica('assets/images/calificame_fullcolor2.png')
});
