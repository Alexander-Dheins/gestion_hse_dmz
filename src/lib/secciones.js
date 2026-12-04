// Secciones del sistema SSOMA DMZ: se usan para el menú, el acceso por usuario y el registro de actividad
export const ALL = ['gerente', 'lider', 'supervisor', 'asistente', 'analista', 'sup_mant', 'medico', 'trabajador'];
export const STAFF = ['gerente', 'lider', 'supervisor', 'asistente', 'analista', 'sup_mant', 'medico'];

export const SECCIONES_SISTEMA = [
  { to: '/', label: 'Tablero', grupo: 'General', roles: ALL, fija: true },
  { to: '/mi-gestion', label: 'Mi gestión', grupo: 'General', roles: ALL, fija: true },
  { to: '/unidades', label: 'Unidades mineras', grupo: 'General', roles: STAFF },
  { to: '/iperc', label: 'IPERC', grupo: 'Operación HSE', roles: ALL },
  { to: '/inspecciones', label: 'Inspecciones', grupo: 'Operación HSE', roles: ALL },
  { to: '/incidentes', label: 'Eventos e incidentes', grupo: 'Operación HSE', roles: ALL },
  { to: '/planes', label: 'Planes de acción', grupo: 'Operación HSE', roles: ALL },
  { to: '/no-conformidades', label: 'No conformidades (SAC)', grupo: 'Operación HSE', roles: STAFF },
  { to: '/ambiente', label: 'Medio ambiente', grupo: 'Operación HSE', roles: STAFF },
  { to: '/personal', label: 'Personal y acreditación', grupo: 'Personas', roles: ALL },
  { to: '/capacitaciones', label: 'Capacitaciones', grupo: 'Personas', roles: STAFF },
  { to: '/programacion', label: 'Programación de líderes', grupo: 'Personas', roles: STAFF },
  { to: '/requerimientos', label: 'Requerimientos', grupo: 'Recursos', roles: STAFF },
  { to: '/estadisticas', label: 'Estadísticas de seguridad', grupo: 'Indicadores', roles: ['gerente', 'lider', 'supervisor', 'asistente', 'analista'] },
  { to: '/reporte-mensual', label: 'Reporte mensual', grupo: 'Indicadores', roles: ['gerente', 'lider', 'analista'] },
  { to: '/sgsst', label: 'Sistema de gestión (SGSST)', grupo: 'Gestión', roles: STAFF },
  { to: '/gestion', label: 'PASSO, comité y auditorías', grupo: 'Gestión', roles: STAFF },
  { to: '/formatos', label: 'Formatos', grupo: 'Gestión', roles: STAFF },
  { to: '/archivos', label: 'Repositorio de archivos', grupo: 'Gestión', roles: ALL },
  { to: '/reportes', label: 'Reportes a la unidad', grupo: 'Gestión', roles: ['gerente', 'lider', 'supervisor', 'asistente', 'analista'] },
  { to: '/roles', label: 'Roles y permisos', grupo: 'Gestión', roles: ALL },
  { to: '/administracion', label: 'Administración de usuarios', grupo: 'Administración', roles: ['gerente'] },
];
// Rutas internas que pertenecen a otra sección
const ALIAS = { '/paradas': '/unidades', '/actos': '/inspecciones', '/panel': '/' };

export const seccionesPorRol = (rol) => SECCIONES_SISTEMA.filter((s) => s.roles.includes(rol)).map((s) => s.to);
export const seccionesDe = (user) => (user?.secciones ? user.secciones : seccionesPorRol(user?.rol));
export function permitido(user, to) {
  const s = SECCIONES_SISTEMA.find((x) => x.to === to);
  if (s?.fija) return true;
  return seccionesDe(user).includes(to);
}
// Sección a la que pertenece una ruta (sin el prefijo /ssoma)
export function seccionDeRuta(path) {
  let p = (path || '/').replace(/^\/ssoma(-t[12])?/, '') || '/';
  Object.entries(ALIAS).forEach(([a, b]) => { if (p === a || p.startsWith(a + '/')) p = b; });
  if (p === '/' || p === '') return SECCIONES_SISTEMA[0];
  return SECCIONES_SISTEMA.filter((s) => s.to !== '/' && (p === s.to || p.startsWith(s.to + '/'))).sort((a, b) => b.to.length - a.to.length)[0] || null;
}

export const TIPOS_ACTIVIDAD = {
  sesion: { label: 'Inicio de sesión', tono: 'muted' },
  vista: { label: 'Ingreso a sección', tono: 'muted' },
  repositorio: { label: 'Repositorio de sede', tono: 'info' },
  archivo: { label: 'Vista de archivo', tono: 'info' },
  descarga: { label: 'Descarga', tono: 'warn' },
  modificacion: { label: 'Modificación', tono: 'ok' },
  admin: { label: 'Administración', tono: 'bad' },
};
