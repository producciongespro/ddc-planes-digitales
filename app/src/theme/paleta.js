/**
 * Paleta institucional DDC — fuente única de colores de la aplicación.
 *
 * Todos los colores que llevan texto blanco encima cumplen WCAG 2.1 AA
 * (contraste mínimo 4.5:1). La prueba `contraste.test.js` lo verifica.
 *
 * Colores originales reemplazados por contraste insuficiente (para revertir
 * fácilmente si la DDC así lo decide):
 *   PREESCOLAR     #DC8B1B (2.71:1) → #A36512
 *   EPJA           #359A84 (3.44:1) → #2B8170
 *   INTERCULTURAL  #DC3B53 (4.38:1) → #D53950
 *   Celeste        #1E98C2 (3.32:1) → #187C9F
 */

export const PALETA_OFERTAS = Object.freeze({
  PREESCOLAR: '#A36512',
  'I-II-CICLOS': '#2277B8',
  'III-DIVERSIFICADA': '#4A4B9F',
  EPJA: '#2B8170',
  ESPECIAL: '#6A4196',
  INTERCULTURAL: '#D53950',
  UNIDOCENTES: '#0B6875'
});

export const PALETA_DINAMICA = Object.freeze([
  '#0B6875', // Petróleo
  '#2B8170', // Verde azulado
  '#2277B8', // Azul medio
  '#6A4196', // Morado
  '#D53950', // Rojo coral
  '#A36512', // Ámbar
  '#187C9F', // Celeste
  '#4A4B9F' // Índigo
]);

/** Orden oficial de presentación de las Ofertas Educativas. */
export const ORDEN_OFERTAS_CODIGO = Object.freeze([
  'PREESCOLAR',
  'I-II-CICLOS',
  'III-DIVERSIFICADA',
  'EPJA',
  'ESPECIAL',
  'INTERCULTURAL',
  'UNIDOCENTES'
]);

/**
 * @param {number} index
 * @returns {string}
 */
export function obtenerColorDinamico(index = 0) {
  return PALETA_DINAMICA[Math.max(0, index) % PALETA_DINAMICA.length];
}

/**
 * @param {string} ofertaCodigo
 * @param {number} index
 * @returns {string}
 */
export function obtenerColorOferta(ofertaCodigo = '', index = 0) {
  if (ofertaCodigo && PALETA_OFERTAS[ofertaCodigo]) return PALETA_OFERTAS[ofertaCodigo];
  return obtenerColorDinamico(index);
}

/**
 * Ratio de contraste WCAG 2.1 entre dos colores hexadecimales (#RRGGBB).
 * @param {string} hexA
 * @param {string} hexB
 * @returns {number}
 */
export function ratioContraste(hexA, hexB = '#FFFFFF') {
  const luminancia = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const v = parseInt(hex.slice(i, i + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [claro, oscuro] = [luminancia(hexA), luminancia(hexB)].sort((a, b) => b - a);
  return (claro + 0.05) / (oscuro + 0.05);
}
