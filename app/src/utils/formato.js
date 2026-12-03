/**
 * Convierte un nombre de archivo kebab-case en un título legible.
 * `plan-matematica-1.pdf` → `Plan Matematica 1`
 * @param {string} nombreArchivo
 * @returns {string}
 */
export function formatearNombreEditorial(nombreArchivo = '') {
  const sinExt = String(nombreArchivo).replace(/\.[^/.]+$/, '');
  if (!sinExt) return nombreArchivo;
  return sinExt.replace(/[-_]+/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
}

/**
 * Extrae el numeral (1°..12°) o una sigla corta para la insignia de Nivel.
 * @param {string} grado
 * @returns {string}
 */
export function obtenerInsigniaGrado(grado = '') {
  const matchGrado = String(grado).match(/(\d{1,2})°/);
  if (matchGrado) return `${matchGrado[1]}°`;

  const limpio = String(grado).trim();
  if (/interactivo\s*ii\b/i.test(limpio)) return 'II';
  if (/interactivo\s*i\b/i.test(limpio)) return 'I';
  if (/transici/i.test(limpio)) return 'T';
  if (/heterog/i.test(limpio)) return 'GH';

  const palabras = limpio
    .replace(/[()]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !/^(del|los|las|para|con|por)$/i.test(w));
  if (palabras.length >= 2) return `${palabras[0][0]}${palabras[1][0]}`.toUpperCase();
  return (limpio.slice(0, 2) || 'G').toUpperCase();
}

/**
 * Formatea un tamaño en bytes (base 1024).
 * @param {number} bytes
 * @returns {string}
 */
export function formatearTamano(bytes = 0) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const unidades = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), unidades.length - 1);
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${unidades[i]}`;
}
