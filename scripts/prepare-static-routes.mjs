import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

const output = resolve('dist');
const routes = new Set([
  'clinics',
  'clinics/clinic-demo-001',
  'registro',
  'verificar-correo',
  'iniciar-sesion',
  'recuperar-contrasena',
  'mi-cuenta',
  'registrar-consultorio',
  'plataforma/consultorios',
  'consultorio/iniciar-sesion',
  'consultorio/configuracion',
  'consultorio/citas',
  'mis-citas',
  'notificaciones',
  'mi-solicitud',
  // /mi-solicitud/:appointmentId needs a hosting rewrite; all generated links use the query route.
  'administrar-dentistas',
  'administrar-solicitudes',
]);

const apiBaseUrl = process.env.VITE_API_BASE_URL?.replace(/\/$/, '');

async function getJson(url) {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`No se pudieron preparar las rutas públicas: ${response.status} ${url}`);
  }
  return response.json();
}

if (apiBaseUrl) {
  let page = 1;
  let totalPages = 1;
  let totalItems = 0;
  let stagedClinics = 0;

  do {
    const catalog = await getJson(`${apiBaseUrl}/clinics?page=${page}&pageSize=24`);
    const clinics = Array.isArray(catalog.data) ? catalog.data : [];
    if (page === 1) totalItems = Number(catalog.pagination?.totalItems) || clinics.length;
    totalPages = Math.max(1, Number(catalog.pagination?.totalPages) || 1);
    if (totalPages > 1000) {
      throw new Error(`El catálogo devolvió ${totalPages} páginas; revisa la paginación de la API.`);
    }

    for (const clinic of clinics) {
      if (!clinic?.id) continue;
      stagedClinics += 1;
      routes.add(`clinics/${clinic.id}`);
      routes.add(`clinics/${clinic.id}/solicitar`);

      const detail = await getJson(`${apiBaseUrl}/clinics/${encodeURIComponent(clinic.id)}`);
      const dentists = detail.data?.dentists;
      if (!Array.isArray(dentists)) continue;

      for (const dentist of dentists) {
        if (dentist?.id) {
          routes.add(`clinics/${clinic.id}/dentistas/${dentist.id}`);
        }
      }
    }
    page += 1;
  } while (page <= totalPages);

  if (stagedClinics !== totalItems) {
    throw new Error(
      `Se prepararon ${stagedClinics} consultorios de ${totalItems}; la paginación de la API no coincide.`,
    );
  }
}

for (const route of routes) {
  const directory = resolve(output, route);
  await mkdir(directory, { recursive: true });
  await copyFile(resolve(output, 'index.html'), resolve(directory, 'index.html'));
}

await copyFile(resolve('customHttp.yml'), resolve(output, 'customHttp.yml'));

console.log(`Rutas estáticas preparadas: ${routes.size}`);
