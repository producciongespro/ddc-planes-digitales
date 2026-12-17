import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { GeneralTable } from '../components/GeneralTable';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';

const mockPlanes = [
  {
    id: 'DDC-2027-001',
    ofertaCodigo: 'PREESCOLAR',
    ofertaNombre: 'Educación Preescolar',
    ofertaBadgeColor: 'teal',
    asignatura: 'Educación Preescolar',
    grado: 'Transición',
    rutaRelativa: 'preescolar/transicion',
    archivos: [
      { nombre: 'plan-transicion.zip', tipo: 'ZIP', ruta: '/assets/data/ddc-planeamientos/preescolar/transicion/plan-transicion.zip', tamanoBytes: 1024, tamanoLegible: '1.0 KB' }
    ],
    archivoPrincipal: 'plan-transicion.zip',
    rutaDescarga: '/assets/data/ddc-planeamientos/preescolar/transicion/plan-transicion.zip',
    vigencia: '2027'
  },
  {
    id: 'DDC-2027-002',
    ofertaCodigo: 'I-II-CICLOS',
    ofertaNombre: 'I y II Ciclos',
    ofertaBadgeColor: 'amber',
    asignatura: 'Matemática',
    grado: 'Sexto Año (6°)',
    rutaRelativa: 'primero-y-segundo-ciclos/matematica/sexto',
    archivos: [
      { nombre: 'plan-mate-6.zip', tipo: 'ZIP', ruta: '/assets/data/ddc-planeamientos/primaria/mate-6.zip', tamanoBytes: 2048, tamanoLegible: '2.0 KB' }
    ],
    archivoPrincipal: 'plan-mate-6.zip',
    rutaDescarga: '/assets/data/ddc-planeamientos/primaria/mate-6.zip',
    vigencia: '2027'
  },
  {
    id: 'DDC-2027-003',
    ofertaCodigo: 'I-II-CICLOS',
    ofertaNombre: 'I y II Ciclos',
    ofertaBadgeColor: 'amber',
    asignatura: 'Ciencias',
    grado: 'Primer Año (1°)',
    rutaRelativa: 'primero-y-segundo-ciclos/ciencias/primero',
    archivos: [
      { nombre: 'plan-ciencias-1.zip', tipo: 'ZIP', ruta: '/assets/data/ddc-planeamientos/primaria/ciencias-1.zip', tamanoBytes: 1024, tamanoLegible: '1.0 KB' }
    ],
    archivoPrincipal: 'plan-ciencias-1.zip',
    rutaDescarga: '/assets/data/ddc-planeamientos/primaria/ciencias-1.zip',
    vigencia: '2027'
  },
  {
    id: 'DDC-2027-004',
    ofertaCodigo: 'I-II-CICLOS',
    ofertaNombre: 'I y II Ciclos',
    ofertaBadgeColor: 'amber',
    asignatura: 'Español',
    grado: 'Segundo Año (2°)',
    rutaRelativa: 'primero-y-segundo-ciclos/espanol/segundo',
    archivos: [
      { nombre: 'plan-espanol-2-s1.zip', tipo: 'ZIP', ruta: '/assets/data/ddc-planeamientos/primaria/espanol-2-s1.zip', tamanoBytes: 1024, tamanoLegible: '1.0 KB' },
      { nombre: 'plan-espanol-2-s2.zip', tipo: 'ZIP', ruta: '/assets/data/ddc-planeamientos/primaria/espanol-2-s2.zip', tamanoBytes: 2048, tamanoLegible: '2.0 KB' }
    ],
    archivoPrincipal: 'plan-espanol-2-s1.zip',
    rutaDescarga: '/assets/data/ddc-planeamientos/primaria/espanol-2-s1.zip',
    vigencia: '2027'
  }
];

describe('Suite 2: GeneralTable, Header y Footer (Propuesta Visual CSS-First 4 Pantallas)', () => {
  it('Vista 1 (1- Ofertas educativas): renderiza las ofertas, libro.png, globo Paso 1 de 4 y sin buscador de texto', () => {
    render(<GeneralTable planes={mockPlanes} />);

    expect(screen.getByRole('heading', { name: '1- Ofertas educativas' })).toBeInTheDocument();
    const imgLibro = screen.getByTestId('personaje-guia');
    expect(imgLibro).toBeInTheDocument();
    expect(imgLibro).toHaveAttribute('src', expect.stringContaining('assets/images/libro.png'));
    expect(screen.getByText('Paso 1 de 4')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /Educación Preescolar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /I y II Ciclos/i })).toBeInTheDocument();

    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText(/Buscar/i)).not.toBeInTheDocument();
  });

  it('Vista 2 (2- Asignatura): muestra libro.png, píldora Volver a: y asignaturas en orden alfabético español', () => {
    render(<GeneralTable planes={mockPlanes} />);

    fireEvent.click(screen.getByRole('button', { name: /I y II Ciclos/i }));

    expect(screen.getByRole('heading', { name: '2- Asignatura' })).toBeInTheDocument();
    expect(screen.getByTestId('personaje-guia')).toHaveAttribute(
      'src',
      expect.stringContaining('assets/images/libro.png')
    );
    expect(screen.getByText('Paso 2 de 4')).toBeInTheDocument();

    const nav = screen.getByRole('navigation', { name: 'Ruta de navegación' });
    expect(within(nav).getByText('Volver a:')).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: 'I y II Ciclos' })).toBeInTheDocument();

    const btnCiencias = screen.getByRole('button', { name: /Ciencias/i });
    const btnEspanol = screen.getByRole('button', { name: /Español/i });
    const btnMatematica = screen.getByRole('button', { name: /Matemática/i });

    const allButtons = screen.getAllByRole('button');
    expect(allButtons.indexOf(btnCiencias)).toBeLessThan(allButtons.indexOf(btnEspanol));
    expect(allButtons.indexOf(btnEspanol)).toBeLessThan(allButtons.indexOf(btnMatematica));
  });

  it('Vista 3 (3- Grado): muestra libro.png, globo Paso 3 de 4 y grados ordenados por progresión académica', () => {
    const gradosDesordenados = [
      'Décimo Año (10°)',
      'Grupo Heterogéneo',
      'Segundo Año (2°)',
      'Transición',
      'Primer Año (1°)',
      'Materno Infantil (Interactivo I)',
      'Documento Rector',
      'Interactivo II'
    ];
    const planesGrados = gradosDesordenados.map((grado, idx) => ({
      ...mockPlanes[1],
      id: `DDC-GRADO-${idx}`,
      asignatura: 'Educación Musical',
      grado
    }));

    render(<GeneralTable planes={planesGrados} />);

    fireEvent.click(screen.getByRole('button', { name: /I y II Ciclos/i }));
    fireEvent.click(screen.getByRole('button', { name: /Educación Musical/i }));

    expect(screen.getByRole('heading', { name: '3- Nivel' })).toBeInTheDocument();
    expect(screen.getByTestId('personaje-guia')).toHaveAttribute(
      'src',
      expect.stringContaining('assets/images/libro.png')
    );
    expect(screen.getByText('Paso 3 de 4')).toBeInTheDocument();

    const ordenEsperado = [
      'Materno Infantil (Interactivo I)',
      'Interactivo II',
      'Transición',
      'Grupo Heterogéneo',
      'Primer Año (1°)',
      'Segundo Año (2°)',
      'Décimo Año (10°)',
      'Documento Rector'
    ];

    const botonesVista = screen.getAllByRole('button');
    const indices = ordenEsperado.map((nombreGrado) =>
      botonesVista.findIndex((btn) => btn.textContent.includes(nombreGrado))
    );
    for (let i = 0; i < indices.length - 1; i++) {
      expect(indices[i]).toBeLessThan(indices[i + 1]);
    }
  });

  it('recorre siempre las 4 pantallas completas sin saltar pasos aunque exista solo 1 asignatura y 1 grado', () => {
    const unSoloPlan = [mockPlanes[0]];
    render(<GeneralTable planes={unSoloPlan} />);

    expect(screen.getByRole('heading', { name: '1- Ofertas educativas' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Educación Preescolar/i }));

    expect(screen.getByRole('heading', { name: '2- Asignatura' })).toBeInTheDocument();
    const btnsPreescolar = screen.getAllByRole('button', { name: /Educación Preescolar/i });
    fireEvent.click(btnsPreescolar[btnsPreescolar.length - 1]);

    expect(screen.getByRole('heading', { name: '3- Nivel' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Transición/i }));

    expect(screen.getByRole('heading', { name: '4- Plantillas' })).toBeInTheDocument();
    expect(screen.getByText('PLANTILLAS DESCARGABLES')).toBeInTheDocument();
    expect(screen.getByText('1 documento disponible')).toBeInTheDocument();
  });

  it('Vista 4 (4- Contenido): muestra CONTENIDO DESCARGABLE, descarga individual y botón Descargar todo', () => {
    const onDownload = vi.fn();
    const onDownloadAll = vi.fn();

    render(
      <GeneralTable
        planes={mockPlanes}
        onDownload={onDownload}
        onDownloadAll={onDownloadAll}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /I y II Ciclos/i }));
    fireEvent.click(screen.getByRole('button', { name: /Español/i }));
    fireEvent.click(screen.getByRole('button', { name: /Segundo Año \(2°\)/i }));

    expect(screen.getByRole('heading', { name: '4- Plantillas' })).toBeInTheDocument();
    expect(screen.getByText('PLANTILLAS DESCARGABLES')).toBeInTheDocument();
    expect(screen.getByText('2 documentos disponibles')).toBeInTheDocument();

    const botonesIndividuales = screen.getAllByTitle(/Descargar archivo individual:/i);
    expect(botonesIndividuales).toHaveLength(2);
    fireEvent.click(botonesIndividuales[0]);
    expect(onDownload).toHaveBeenCalledTimes(1);
    expect(onDownload).toHaveBeenCalledWith(mockPlanes[3], mockPlanes[3].archivos[0]);

    const btnDescargarTodo = screen.getByRole('button', { name: /Descargar todo \(2\)/i });
    expect(btnDescargarTodo).toBeInTheDocument();
    fireEvent.click(btnDescargarTodo);
    expect(onDownloadAll).toHaveBeenCalledTimes(1);
    expect(onDownloadAll).toHaveBeenCalledWith(mockPlanes[3]);
  });

  it('permite navegar hacia atrás usando las píldoras «Volver a:» y resetKey', () => {
    const { rerender } = render(<GeneralTable planes={mockPlanes} resetKey={0} />);

    fireEvent.click(screen.getByRole('button', { name: /I y II Ciclos/i }));
    fireEvent.click(screen.getByRole('button', { name: /Español/i }));
    fireEvent.click(screen.getByRole('button', { name: /Segundo Año \(2°\)/i }));
    expect(screen.getByRole('heading', { name: '4- Plantillas' })).toBeInTheDocument();

    const navVista4 = screen.getByRole('navigation', { name: 'Ruta de navegación' });
    fireEvent.click(within(navVista4).getByRole('button', { name: 'Segundo Año (2°)' }));
    expect(screen.getByRole('heading', { name: '3- Nivel' })).toBeInTheDocument();

    const navVista3 = screen.getByRole('navigation', { name: 'Ruta de navegación' });
    fireEvent.click(within(navVista3).getByRole('button', { name: 'Español' }));
    expect(screen.getByRole('heading', { name: '2- Asignatura' })).toBeInTheDocument();

    const navVista2 = screen.getByRole('navigation', { name: 'Ruta de navegación' });
    fireEvent.click(within(navVista2).getByRole('button', { name: 'I y II Ciclos' }));
    expect(screen.getByRole('heading', { name: '1- Ofertas educativas' })).toBeInTheDocument();

    // Avanzar y reiniciar mediante resetKey (clic en Header)
    fireEvent.click(screen.getByRole('button', { name: /I y II Ciclos/i }));
    expect(screen.getByRole('heading', { name: '2- Asignatura' })).toBeInTheDocument();
    rerender(<GeneralTable planes={mockPlanes} resetKey={1} />);
    expect(screen.getByRole('heading', { name: '1- Ofertas educativas' })).toBeInTheDocument();
  });

  it('Header: muestra título oficial sin tooltip, sin botón Inicio, con Oscuro/Claro y Acerca de apilados y clic en banda vuelve al inicio', () => {
    const onGoHome = vi.fn();
    const onOpenAbout = vi.fn();
    const onToggleTheme = vi.fn();

    render(
      <Header
        onGoHome={onGoHome}
        onOpenAbout={onOpenAbout}
        isDark={false}
        onToggleTheme={onToggleTheme}
      />
    );

    expect(screen.getByRole('heading', { name: 'Plantillas de Planeamiento Didáctico' })).toBeInTheDocument();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Inicio$/i })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Volver al inicio de Ofertas Educativas/i }));
    expect(onGoHome).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Cambiar a modo oscuro/i }));
    expect(onToggleTheme).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Acerca de/i }));
    expect(onOpenAbout).toHaveBeenCalledTimes(1);
  });

  it('Footer: muestra 3 secciones (copyright DDC, correo oficial centrado y Planeamiento 2027 en texto plano)', () => {
    render(<Footer />);
    expect(screen.getByText('©2026 - Dirección de Desarrollo Curricular (DDC).')).toBeInTheDocument();
    const correo = screen.getByRole('link', { name: 'direccion.curricular@mep.go.cr' });
    expect(correo).toBeInTheDocument();
    expect(correo).toHaveAttribute('href', 'mailto:direccion.curricular@mep.go.cr');
    expect(screen.getByText('• Planeamiento 2027')).toBeInTheDocument();
  });
});
