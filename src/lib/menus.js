// Menús de cada versión. Las versiones TABLERO y TABLERO 2 siguen el orden de menú de esos documentos;
// los módulos que ya existen y no figuran en el documento quedan al final, en «Fuera del documento».
// «incluye» agrupa varias pantallas bajo una sola opción del menú (se muestran como pestañas arriba).
import {
  LayoutDashboard, Building2, Grid3x3, ClipboardCheck, AlertTriangle, ListChecks, Users, GraduationCap, FolderTree, FileText,
  ShieldCheck, CalendarDays, Leaf, Award, FileStack, FileWarning, BarChart3, FileBarChart, Network, UserCog, PackageCheck, Eye, Inbox,
} from 'lucide-react';
import { ALL, STAFF } from './secciones.js';

const IND = ['gerente', 'lider', 'supervisor', 'asistente', 'analista'];

export const NAV_ACTUAL = [
  { grupo: 'General', items: [
    { to: '/', label: 'Tablero', icon: LayoutDashboard, end: true },
    { to: '/unidades', label: 'Unidades mineras', icon: Building2 },
  ] },
  { grupo: 'Operación HSE', items: [
    { to: '/iperc', label: 'IPERC', icon: Grid3x3 },
    { to: '/inspecciones', label: 'Inspecciones', icon: ClipboardCheck },
    { to: '/incidentes', label: 'Eventos e incidentes', icon: AlertTriangle },
    { to: '/planes', label: 'Planes de acción', icon: ListChecks },
    { to: '/no-conformidades', label: 'No conformidades (SAC)', icon: FileWarning },
    { to: '/ambiente', label: 'Medio ambiente', icon: Leaf },
  ] },
  { grupo: 'Personas', items: [
    { to: '/personal', label: 'Personal y acreditación', icon: Users },
    { to: '/capacitaciones', label: 'Capacitaciones', icon: GraduationCap },
    { to: '/programacion', label: 'Programación de líderes', icon: CalendarDays },
  ] },
  { grupo: 'Recursos', items: [
    { to: '/requerimientos', label: 'Requerimientos', icon: PackageCheck },
  ] },
  { grupo: 'Indicadores', items: [
    { to: '/estadisticas', label: 'Estadísticas de seguridad', icon: BarChart3 },
    { to: '/reporte-mensual', label: 'Reporte mensual', icon: FileBarChart },
  ] },
  { grupo: 'Gestión', items: [
    { to: '/sgsst', label: 'Sistema de gestión (SGSST)', icon: Network },
    { to: '/gestion', label: 'PASSO, comité y auditorías', icon: Award },
    { to: '/formatos', label: 'Formatos', icon: FileStack },
    { to: '/archivos', label: 'Repositorio de archivos', icon: FolderTree },
    { to: '/reportes', label: 'Reportes a la unidad', icon: FileText },
    { to: '/roles', label: 'Roles y permisos', icon: ShieldCheck },
  ] },
  { grupo: 'Administración', items: [
    { to: '/administracion', label: 'Usuarios y actividad', icon: UserCog },
  ] },
];

const KPIS = (label) => ({ to: '/estadisticas', label, icon: BarChart3, incluye: [
  { to: '/estadisticas', label: 'Indicadores de seguridad' }, { to: '/incidentes', label: 'Registro de eventos' }, { to: '/reporte-mensual', label: 'Reporte mensual' },
] });
const PROGRAMAS = (label) => ({ to: '/gestion', label, icon: Award, incluye: [
  { to: '/gestion', label: 'PASST y subprogramas' }, { to: '/capacitaciones', label: 'Programa de capacitaciones' },
] });
const FUERA = { grupo: 'Fuera del documento', nota: 'Módulos que ya existían y el documento no menciona', items: [
  { to: '/ambiente', label: 'Medio ambiente', icon: Leaf },
  { to: '/reportes', label: 'Reportes a la unidad', icon: FileText },
] };

// Documento «TABLERO» (especificación funcional por módulos)
export const NAV_T1 = [
  { grupo: 'Inicio', items: [
    { to: '/', label: 'Panel de control', icon: LayoutDashboard, end: true },
    { to: '/unidades', label: 'Unidades mineras', icon: Building2 },
  ] },
  { grupo: 'Operación HSE', items: [
    { to: '/iperc', label: 'Gestión IPERC', icon: Grid3x3 },
    { to: '/inspecciones', label: 'Inspecciones', icon: ClipboardCheck },
    { to: '/actos', label: 'Actos y condiciones', icon: Eye, nuevo: true },
    { to: '/no-conformidades', label: 'No conformidades (SAC)', icon: FileWarning },
    { to: '/planes', label: 'Gestión de acciones correctivas', icon: ListChecks },
  ] },
  { grupo: 'Gestión de personal', items: [
    { to: '/personal', label: 'Personal y acreditación', icon: Users },
    { to: '/programacion', label: 'Programación de personal', icon: CalendarDays },
  ] },
  { grupo: 'Recursos', items: [
    { to: '/requerimientos', label: 'Requerimientos del área', icon: PackageCheck },
  ] },
  { grupo: 'Indicadores HSE', items: [KPIS('KPIs de seguridad')] },
  { grupo: 'Sistema de gestión', items: [
    { to: '/sgsst', label: 'Gestión del SGSST', icon: Network },
    PROGRAMAS('Indicadores de gestión'),
    { to: '/formatos', label: 'Formatos', icon: FileStack },
    { to: '/archivos', label: 'Repositorio documental', icon: FolderTree },
  ] },
  { grupo: 'Administración', items: [
    { to: '/administracion', label: 'Usuarios y actividad', icon: UserCog },
    { to: '/roles', label: 'Roles y permisos', icon: ShieldCheck },
  ] },
  FUERA,
];

// Documento «TABLERO 2» (mismo orden, con sus nombres alternativos y la bandeja «Mi gestión» al ingresar)
export const NAV_T2 = [
  { grupo: 'Inicio', items: [
    { to: '/', label: 'Mi gestión', icon: Inbox, end: true, nuevo: true },
    { to: '/panel', label: 'Panel de control', icon: LayoutDashboard },
    { to: '/unidades', label: 'Unidades y sedes', icon: Building2 },
  ] },
  { grupo: 'Gestión operativa', items: [
    { to: '/iperc', label: 'Evaluación de riesgos (IPERC)', icon: Grid3x3 },
    { to: '/inspecciones', label: 'Control de inspecciones', icon: ClipboardCheck },
    { to: '/actos', label: 'Reporte de actos y condiciones', icon: Eye, nuevo: true },
    { to: '/no-conformidades', label: 'Gestión de no conformidades', icon: FileWarning },
    { to: '/planes', label: 'Planes de acción (CAS)', icon: ListChecks },
  ] },
  { grupo: 'Gestión del personal', items: [
    { to: '/personal', label: 'Administración del personal', icon: Users },
    { to: '/programacion', label: 'Planificación de personal', icon: CalendarDays },
  ] },
  { grupo: 'Recursos', items: [
    { to: '/requerimientos', label: 'Requerimientos del área', icon: PackageCheck },
  ] },
  { grupo: 'Indicadores HSE', items: [KPIS('Indicadores de seguridad')] },
  { grupo: 'Gestión de seguridad', items: [
    { to: '/sgsst', label: 'Sistema de gestión SGSST', icon: Network },
    PROGRAMAS('Cumplimiento y verificación'),
    { to: '/formatos', label: 'Formatos', icon: FileStack },
    { to: '/archivos', label: 'Gestión documental', icon: FolderTree },
  ] },
  { grupo: 'Administración', items: [
    { to: '/administracion', label: 'Usuarios y actividad', icon: UserCog },
    { to: '/roles', label: 'Roles y permisos', icon: ShieldCheck },
  ] },
  FUERA,
];

export const NAVS = { actual: NAV_ACTUAL, t1: NAV_T1, t2: NAV_T2 };
export { ALL, STAFF, IND };

// Ruta de la sección que da permiso a cada pantalla del menú
export const rutaPermiso = (to) => (to === '/panel' ? '/' : to === '/actos' ? '/inspecciones' : to);
// Opción del menú (y pestaña) que corresponde a una ruta
export function itemActivo(nav, path) {
  const coincide = (to) => (to === '/' ? path === '/' : path === to || path.startsWith(to + '/'));
  for (const g of nav) for (const i of g.items) {
    if (i.incluye ? i.incluye.some((x) => coincide(x.to)) : coincide(i.to)) return i;
  }
  return null;
}
