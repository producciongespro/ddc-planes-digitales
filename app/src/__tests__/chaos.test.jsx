import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';
import { GeneralTable } from '../components/GeneralTable';

describe('Suite 6: chaos (Arnés de Caos y Resiliencia Extrema)', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('El flujo guiado de 4 pantallas permite llegar a Contenido y descargar un archivo sin registrar estadísticas', async () => {
    const archivo = { nombre: 'plan.zip', tipo: 'ZIP', ruta: '/assets/data/ddc-planeamientos/plan.zip', tamanoLegible: '1 KB' };
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{
        id: 'DDC-2027-001',
        ofertaCodigo: 'PREESCOLAR',
        ofertaNombre: 'Educación Preescolar',
        asignatura: 'Matemática',
        grado: 'Transición',
        archivos: [archivo]
      }]
    });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(<App />);

    // Recorrer las 4 pantallas progresivas: Ofertas Educativas -> Asignaturas -> Grado -> Contenido
    fireEvent.click(await screen.findByRole('button', { name: /Educación Preescolar/i }));
    fireEvent.click(screen.getByRole('button', { name: /Matemática/i }));
    fireEvent.click(screen.getByRole('button', { name: /Transición/i }));

    const chip = await screen.findByTitle(/Descargar archivo individual: plan.zip/i);
    expect(screen.queryByText(/Top de Descargas Docentes/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Reiniciar datos|Reiniciar descargas/i })).not.toBeInTheDocument();
    fireEvent.click(chip);

    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('mep-ddc-planes-2027-downloads')).toBeNull();
    expect(localStorage.getItem('mep-ddc-planes-2027')).toBeNull();
    clickSpy.mockRestore();
  });

  it('genera y descarga un único archivo ZIP con nivel y fecha/hora al pulsar Descargar todo (2+ archivos)', async () => {
    const archivos = [1, 2].map((n) => ({ nombre: `plan-${n}.pdf`, tipo: 'PDF', ruta: `/assets/data/ddc-planeamientos/plan-${n}.pdf`, tamanoLegible: '1 KB' }));
    global.fetch = vi.fn().mockImplementation((url) => {
      if (String(url).includes('ddc-datos.json')) {
        return Promise.resolve({
          ok: true,
          json: async () => [{
            id: 'DDC-2027-001',
            ofertaCodigo: 'PREESCOLAR',
            ofertaNombre: 'Educación Preescolar',
            asignatura: 'Matemática',
            grado: 'Transición',
            archivos
          }]
        });
      }
      return Promise.resolve({
        ok: true,
        arrayBuffer: async () => new TextEncoder().encode(`contenido-${url}`).buffer
      });
    });

    const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-zip');
    const revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const descargas = [];
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      descargas.push({ href: this.getAttribute('href'), download: this.getAttribute('download') });
    });

    render(<App />);

    // Avanzar hasta Vista 4 (Plantillas)
    fireEvent.click(await screen.findByRole('button', { name: /Educación Preescolar/i }));
    fireEvent.click(screen.getByRole('button', { name: /Matemática/i }));
    fireEvent.click(screen.getByRole('button', { name: /Transición/i }));

    fireEvent.click(await screen.findByRole('button', { name: /Descargar todo \(2\)/i }));
    await waitFor(() => expect(descargas).toHaveLength(1));
    expect(descargas[0].href).toBe('blob:mock-zip');
    expect(descargas[0].download).toMatch(/^transicion_\d{2}-\d{2}-\d{4}_\d{2}-\d{2}\.zip$/);
    expect(await screen.findByRole('status')).toHaveTextContent('paquete ZIP único (2 archivos)');
    expect(localStorage.getItem('mep-ddc-planes-2027-downloads')).toBeNull();

    clickSpy.mockRestore();
    createObjectURLSpy.mockRestore();
    revokeObjectURLSpy.mockRestore();
  });

  it('CHAOS-01: Caída abrupta de red (Failed to fetch / Offline) muestra contingencia sin pantalla blanca', async () => {
    global.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    render(<App />);

    // Debe mostrar SplashScreen de contingencia con mensaje amigable
    const errorTitle = await screen.findByText(/Error al consultar el catálogo/i);
    expect(errorTitle).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /Reintentar conexión/i });
    expect(retryBtn).toBeInTheDocument();

    // No debe renderizar el contenido principal roto
    expect(screen.queryByRole('main')).not.toBeInTheDocument();
  });

  it('CHAOS-02: Recuperación resiliente tras restablecimiento de red mediante botón Reintentar', async () => {
    // 1er intento: Falla la red
    global.fetch = vi.fn().mockRejectedValueOnce(new TypeError('Network down'));

    render(<App />);

    const retryBtn = await screen.findByRole('button', { name: /Reintentar conexión/i });
    expect(retryBtn).toBeInTheDocument();

    // 2do intento: Se restablece la red exitosamente
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          id: 'DDC-2027-001',
          ofertaCodigo: 'I-II-CICLOS',
          ofertaNombre: 'I y II Ciclos',
          ofertaBadgeColor: 'amber',
          asignatura: 'Ciencias',
          grado: 'Cuarto Año (4°)',
          rutaRelativa: 'ciencias/4',
          archivos: [{ nombre: 'Plan.zip', tipo: 'ZIP', ruta: '/assets/data/ddc-planeamientos/p.zip', tamanoBytes: 500, tamanoLegible: '500 B' }],
          archivoPrincipal: 'Plan.zip',
          rutaDescarga: '/assets/data/ddc-planeamientos/p.zip',
          vigencia: '2027'
        }
      ]
    });

    fireEvent.click(retryBtn);

    // Debe salir del SplashScreen y montar la Vista 1 de Ofertas Educativas
    const mainElement = await screen.findByRole('main');
    expect(mainElement).toBeInTheDocument();
    const ofertaBtn = screen.getByRole('button', { name: /I y II Ciclos/i });
    expect(ofertaBtn).toBeInTheDocument();

    // Al seleccionar la oferta debe mostrar la asignatura Ciencias en la Vista 2
    fireEvent.click(ofertaBtn);
    expect(screen.getByRole('button', { name: /Ciencias/i })).toBeInTheDocument();
  });

  it('CHAOS-03: JSON corrupto sintácticamente en el servidor no rompe el ciclo de vida de React', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => {
        throw new SyntaxError('Unexpected token , in JSON at position 140');
      }
    });

    render(<App />);

    const errorCard = await screen.findByText(/Error al consultar el catálogo/i);
    expect(errorCard).toBeInTheDocument();
    expect(screen.getByText(/Unexpected token/i)).toBeInTheDocument();
  });

  it('CHAOS-04: Servidor devolviendo HTTP 502 / 500 Bad Gateway muestra código exacto', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 502
    });

    render(<App />);

    const errorDetails = await screen.findByText(/Código HTTP: 502/i);
    expect(errorDetails).toBeInTheDocument();
  });

  it('CHAOS-05: Catálogo respondiendo payload no tabular (objeto en vez de array) se rechaza defensivamente', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'unauthorized', message: 'Token requerido' })
    });

    render(<App />);

    const errorDetails = await screen.findByText(/no es una lista válida/i);
    expect(errorDetails).toBeInTheDocument();
  });

  it('CHAOS-07: GeneralTable renderiza de forma tolerante ante registros con datos nulos o corruptos a lo largo de las 4 vistas', () => {
    const corruptPlanes = [
      {
        id: 'DDC-2027-ERR-1',
        ofertaCodigo: null,
        ofertaNombre: 'Educación Especial',
        ofertaBadgeColor: undefined,
        asignatura: 'Estimulación Temprana',
        grado: 'Aula Integrada',
        rutaRelativa: '',
        archivos: null,
        archivoPrincipal: null,
        rutaDescarga: '',
        vigencia: null
      },
      {
        id: 'DDC-2027-ERR-2',
        ofertaNombre: 'Escuelas Unidocentes',
        asignatura: 'Guía General',
        grado: 'Primer Año (1°)',
        archivos: []
      }
    ];

    expect(() => {
      render(
        <GeneralTable
          planes={corruptPlanes}
          onDownload={vi.fn()}
          onDownloadAll={vi.fn()}
        />
      );
    }).not.toThrow();

    // Navegar hasta la Vista 4 de un registro con archivos: null sin lanzar excepción
    fireEvent.click(screen.getByRole('button', { name: /Educación Especial/i }));
    fireEvent.click(screen.getByRole('button', { name: /Estimulación Temprana/i }));
    fireEvent.click(screen.getByRole('button', { name: /Aula Integrada/i }));

    expect(screen.getByText(/No se encontraron archivos asociados a este nivel curricular/i)).toBeInTheDocument();
  });

  it('CHAOS-08: Ráfaga de clics frenéticos en descarga individual en Vista 4 mantiene consistencia', () => {
    const mockPlanes = [
      {
        id: 'DDC-2027-RAPID',
        ofertaCodigo: 'I-II-CICLOS',
        ofertaNombre: 'I y II Ciclos',
        asignatura: 'Matemática',
        grado: 'Primer Año (1°)',
        archivos: [{ nombre: 'M.zip', tipo: 'ZIP', ruta: '/assets/data/ddc-planeamientos/m.zip', tamanoBytes: 100, tamanoLegible: '100 B' }]
      }
    ];

    const downloadMock = vi.fn();

    render(
      <GeneralTable
        planes={mockPlanes}
        onDownload={downloadMock}
        onDownloadAll={vi.fn()}
      />
    );

    // Avanzar por las 4 pantallas hasta Contenido
    fireEvent.click(screen.getByRole('button', { name: /I y II Ciclos/i }));
    fireEvent.click(screen.getByRole('button', { name: /Matemática/i }));
    fireEvent.click(screen.getByRole('button', { name: /Primer Año \(1°\)/i }));

    const downloadBtn = screen.getByTitle(/Descargar archivo individual:/i);

    // Simular 8 clics ultra rápidos (docente impaciente)
    for (let i = 0; i < 8; i++) {
      fireEvent.click(downloadBtn);
    }

    expect(downloadMock).toHaveBeenCalledTimes(8);
  });
});
