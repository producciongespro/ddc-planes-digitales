import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { AboutModal } from '../components/AboutModal';
import appVersion from '../data/version.json';

describe('AboutModal (Modal Institucional Acerca de 2027)', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dark');
  });

  it('UT-ABOUT-01: No renderiza nada cuando isOpen={false}', () => {
    const { container } = render(<AboutModal isOpen={false} onClose={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it('UT-ABOUT-02: Renderiza diálogo accesible y las 4 secciones oficiales 2027 con metadatos cuando isOpen={true}', () => {
    render(<AboutModal isOpen={true} onClose={vi.fn()} />);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'Acerca de Plantillas de Planeamiento Didáctico'
    });
    expect(heading).toBeInTheDocument();

    // Sección 1: Propósito del Repositorio
    expect(screen.getByRole('heading', { level: 3, name: 'Propósito del Repositorio' })).toBeInTheDocument();
    expect(
      screen.getByText(
        /espacio oficial del Ministerio de Educación Pública para la consulta y descarga de las plantillas de planeamiento didáctico del curso lectivo 2027/
      )
    ).toBeInTheDocument();

    // Sección 2: Dirección de Desarrollo Curricular (DDC)
    expect(
      screen.getByRole('heading', { level: 3, name: 'Dirección de Desarrollo Curricular (DDC)' })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Define y orienta los lineamientos para el planeamiento didáctico del curso lectivo 2027/)
    ).toBeInTheDocument();

    // Sección 3: ¿Qué encontrará en este repositorio? (Tarjeta única ZIP y ausencia de textos antiguos)
    expect(screen.getByRole('heading', { level: 3, name: '¿Qué encontrará en este repositorio?' })).toBeInTheDocument();
    expect(screen.getByText('Paquetes Oficiales ZIP')).toBeInTheDocument();
    expect(
      screen.getByText(
        /Las plantillas se distribuyen en paquetes comprimidos descargables, que incluyen el documento curricular oficial correspondiente para planificar el curso lectivo 2027\./
      )
    ).toBeInTheDocument();
    expect(screen.queryByText(/7 Ofertas Educativas DDC/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Estructura y Cobertura Normada/i)).not.toBeInTheDocument();

    // Sección 4: Aprobación Legal y Vigencia
    expect(screen.getByRole('heading', { level: 3, name: 'Aprobación Legal y Vigencia:' })).toBeInTheDocument();
    expect(
      screen.getByText(
        /Todas las carpetas con los planeamientos didácticos responden a los programas de estudio aprobados por el/
      )
    ).toBeInTheDocument();
    expect(screen.getByText('Consejo Superior de Educación (CSE)')).toBeInTheDocument();

    // Sección 5: Créditos
    expect(screen.getByRole('heading', { level: 3, name: 'Créditos' })).toBeInTheDocument();
    expect(screen.getByText('Tatiana Navarro Mata')).toBeInTheDocument();
    expect(screen.getByText('Profesional Servicio Civil 2 - Investigación Educativa')).toBeInTheDocument();
    expect(screen.getByText('Christian Vargas Rojas')).toBeInTheDocument();
    expect(screen.getByText('Diseñador gráfico publicitario')).toBeInTheDocument();
    expect(screen.getByText('Christian Vargas Araya')).toBeInTheDocument();
    expect(screen.getByText('Ing. Sistemas Informáticos')).toBeInTheDocument();

    // Metadatos de versión, compilación y contacto oficial
    const expectedVersion =
      appVersion.versionCompleta ||
      (appVersion.compilado
        ? String(appVersion.compilado).startsWith('.')
          ? `${appVersion.version}${appVersion.compilado}`
          : `${appVersion.version}.${appVersion.compilado}`
        : appVersion.version);
    const expectedEnv = appVersion.ambiente || appVersion.liberacion;

    expect(screen.getByText(`Versión del Software: ${expectedVersion} (${expectedEnv})`)).toBeInTheDocument();
    expect(screen.getByText(appVersion.compilacion)).toBeInTheDocument();

    const mailLink = screen.getByRole('link', { name: /direccion\.curricular@mep\.go\.cr/i });
    expect(mailLink).toHaveAttribute('href', 'mailto:direccion.curricular@mep.go.cr');
  });

  describe('UT-ABOUT-03: Interacciones de cierre invocan onClose exactamente 1 vez', () => {
    it('invoca onClose 1 vez al hacer clic en el botón "Cerrar modal"', () => {
      const onClose = vi.fn();
      render(<AboutModal isOpen={true} onClose={onClose} />);

      fireEvent.click(screen.getByRole('button', { name: 'Cerrar modal' }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('invoca onClose 1 vez al hacer clic en el botón "Aceptar"', () => {
      const onClose = vi.fn();
      render(<AboutModal isOpen={true} onClose={onClose} />);

      fireEvent.click(screen.getByRole('button', { name: 'Aceptar' }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('invoca onClose 1 vez al presionar Escape en window sin doble disparo ante cancel simultáneo', () => {
      const onClose = vi.fn();
      render(<AboutModal isOpen={true} onClose={onClose} />);

      const dialog = screen.getByRole('dialog');
      fireEvent.keyDown(window, { key: 'Escape' });
      fireEvent(dialog, new Event('cancel', { bubbles: false, cancelable: true }));

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('invoca onClose 1 vez al disparar el evento cancel directamente en <dialog>', () => {
      const onClose = vi.fn();
      render(<AboutModal isOpen={true} onClose={onClose} />);

      const dialog = screen.getByRole('dialog');
      const cancelEvent = new Event('cancel', { bubbles: false, cancelable: true });
      fireEvent(dialog, cancelEvent);

      expect(cancelEvent.defaultPrevented).toBe(true);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('invoca onClose 1 vez al hacer clic en el backdrop <dialog>, pero NO al hacer clic en el contenido interno', () => {
      const onClose = vi.fn();
      render(<AboutModal isOpen={true} onClose={onClose} />);

      const innerHeading = screen.getByRole('heading', {
        level: 2,
        name: 'Acerca de Plantillas de Planeamiento Didáctico'
      });
      fireEvent.click(innerHeading);
      fireEvent.click(screen.getByText('Paquetes Oficiales ZIP'));
      expect(onClose).not.toHaveBeenCalled();

      const dialog = screen.getByRole('dialog');
      fireEvent.click(dialog);
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  it('UT-ABOUT-04: Restaura el foco al botón disparador cuando isOpen cambia de true a false', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <div>
        <button type="button">Abrir Acerca de</button>
        <AboutModal isOpen={false} onClose={onClose} />
      </div>
    );

    const triggerBtn = screen.getByRole('button', { name: 'Abrir Acerca de' });
    triggerBtn.focus();
    expect(document.activeElement).toBe(triggerBtn);

    rerender(
      <div>
        <button type="button">Abrir Acerca de</button>
        <AboutModal isOpen={true} onClose={onClose} />
      </div>
    );

    const primaryBtn = screen.getByRole('button', { name: 'Aceptar' });
    expect(document.activeElement).toBe(primaryBtn);

    rerender(
      <div>
        <button type="button">Abrir Acerca de</button>
        <AboutModal isOpen={false} onClose={onClose} />
      </div>
    );

    expect(document.activeElement).toBe(triggerBtn);
  });

  describe('UT-ABOUT-05: Cero violaciones de accesibilidad con vitest-axe en Modo Claro y Modo Oscuro', () => {
    it('no presenta violaciones de accesibilidad en Modo Claro', async () => {
      document.documentElement.classList.remove('dark');
      const { container } = render(<AboutModal isOpen={true} onClose={vi.fn()} />);
      const results = await axe(container);
      expect(results.violations).toEqual([]);
    });

    it('no presenta violaciones de accesibilidad en Modo Oscuro (.dark)', async () => {
      document.documentElement.classList.add('dark');
      const { container } = render(<AboutModal isOpen={true} onClose={vi.fn()} />);
      const results = await axe(container);
      expect(results.violations).toEqual([]);
    });
  });
});
