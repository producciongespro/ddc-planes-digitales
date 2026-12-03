import { describe, it, expect } from 'vitest';
import { PALETA_OFERTAS, PALETA_DINAMICA, ratioContraste } from '../theme/paleta';

const MIN_WCAG_AA_TEXTO_NORMAL = 4.5;

describe('Contraste de color WCAG 2.1 AA', () => {
  it('todos los colores de PALETA_OFERTAS cumplen >= 4.5:1 con texto blanco', () => {
    for (const [oferta, hex] of Object.entries(PALETA_OFERTAS)) {
      const ratio = ratioContraste(hex, '#FFFFFF');
      expect(
        ratio,
        `La oferta ${oferta} (${hex}) tiene contraste ${ratio.toFixed(2)}:1 < ${MIN_WCAG_AA_TEXTO_NORMAL}:1`
      ).toBeGreaterThanOrEqual(MIN_WCAG_AA_TEXTO_NORMAL);
    }
  });

  it('todos los colores de PALETA_DINAMICA cumplen >= 4.5:1 con texto blanco', () => {
    PALETA_DINAMICA.forEach((hex, idx) => {
      const ratio = ratioContraste(hex, '#FFFFFF');
      expect(
        ratio,
        `PALETA_DINAMICA[${idx}] (${hex}) tiene contraste ${ratio.toFixed(2)}:1 < ${MIN_WCAG_AA_TEXTO_NORMAL}:1`
      ).toBeGreaterThanOrEqual(MIN_WCAG_AA_TEXTO_NORMAL);
    });
  });

  it('el color de texto "Volver a:" (#00818E) cumple >= 4.5:1 sobre fondo blanco', () => {
    const ratio = ratioContraste('#00818E', '#FFFFFF');
    expect(ratio).toBeGreaterThanOrEqual(MIN_WCAG_AA_TEXTO_NORMAL);
  });
});
