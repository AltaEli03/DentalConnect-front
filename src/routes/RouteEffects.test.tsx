import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Link } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { RouteEffects, routeTitle } from './RouteEffects';

describe('RouteEffects', () => {
  it('names the private routes', () => {
    expect(routeTitle('/mis-citas')).toBe('Mis citas');
    expect(routeTitle('/mi-solicitud')).toBe('Mi solicitud');
    expect(routeTitle('/administrar-solicitudes')).toBe('Solicitudes de cita');
    expect(routeTitle('/clinics/clinic-1/solicitar')).toBe('Solicitar atención');
  });

  it('sets the title when a private page is opened directly', () => {
    render(
      <MemoryRouter initialEntries={['/mis-citas']}>
        <RouteEffects />
      </MemoryRouter>,
    );

    expect(document.title).toBe('Mis citas | DentalConnect');
  });

  it('moves focus to the main content and updates the title on navigation', () => {
    render(
      <MemoryRouter initialEntries={['/clinics']}>
        <RouteEffects />
        <Link to="/mis-citas">Ir a mis citas</Link>
        <div id="main-content" tabIndex={-1} />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByRole('link', { name: 'Ir a mis citas' }));

    expect(document.activeElement).toBe(document.getElementById('main-content'));
    expect(document.title).toBe('Mis citas | DentalConnect');
  });
});
