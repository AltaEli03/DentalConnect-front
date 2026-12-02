import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Keep this map in sync with App.tsx; /clinics and /clinics/:id set their own SEO title.
const routeTitles: Array<[RegExp, string]> = [
  [/^\/mis-citas$/, 'Mis citas'],
  [/^\/mi-solicitud(?:\/|$)/, 'Mi solicitud'],
  [/^\/notificaciones$/, 'Avisos'],
  [/^\/mi-cuenta$/, 'Mi cuenta'],
  [/^\/registro$/, 'Crear cuenta'],
  [/^\/verificar-correo$/, 'Verifica tu correo'],
  [/^\/iniciar-sesion$/, 'Iniciar sesión'],
  [/^\/recuperar-contrasena$/, 'Recuperar contraseña'],
  [/^\/registrar-consultorio$/, 'Registrar consultorio'],
  [/^\/plataforma\/consultorios$/, 'Revisión de altas'],
  [/^\/consultorio\/citas$/, 'Citas del consultorio'],
  [/^\/consultorio\/configuracion$/, 'Perfil y servicios'],
  [/^\/administrar-dentistas$/, 'Dentistas y horarios'],
  [/^\/administrar-solicitudes$/, 'Solicitudes de cita'],
  [/^\/clinics\/[^/]+\/solicitar$/, 'Solicitar atención'],
  [/^\/clinics\/[^/]+\/dentistas\/[^/]+$/, 'Perfil del especialista'],
];

export function routeTitle(pathname: string) {
  return routeTitles.find(([pattern]) => pattern.test(pathname))?.[1];
}

export function RouteEffects() {
  const { pathname } = useLocation();
  const firstRender = useRef(true);

  useEffect(() => {
    const title = routeTitle(pathname);
    if (title) document.title = `${title} | DentalConnect`;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    document.getElementById('main-content')?.focus();
  }, [pathname]);

  return null;
}
