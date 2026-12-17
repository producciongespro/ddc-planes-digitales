import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { CatalogoFlujo } from '../components/catalogo/CatalogoFlujo';
import { AboutModal } from '../components/AboutModal';

const mockPlanes = [
  {
    id: 'DDC-2027-001',
    ofertaCodigo: 'PREESCOLAR',
    ofertaNombre: 'Educación Preescolar',
    asignatura: 'Educación Preescolar',
    grado: 'Transición',
    archivos: [
      {
        nombre: 'plan-transicion.pdf',
        tipo: 'PDF',
        ruta: '/assets/data/ddc-planeamientos/preescolar/transicion/plan-transicion.pdf',
        tamanoLegible: '1.0 KB'
      }
    ]
  }
];

describe('Accesibilidad automatizada (axe-core)', () => {
  it('CatalogoFlujo (Vista 1) no presenta violaciones de accesibilidad', async () => {
    const { container } = render(
      <main>
        <h1>Plantillas de Planeamiento Didáctico</h1>
        <CatalogoFlujo planes={mockPlanes} />
      </main>
    );
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });

  it('AboutModal abierto no presenta violaciones de accesibilidad', async () => {
    const { container } = render(<AboutModal isOpen onClose={() => {}} />);
    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});
