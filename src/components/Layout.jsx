import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Building2, FileSignature, Grid3x3, ClipboardCheck, AlertTriangle, ListChecks,
  Users, GraduationCap, FolderTree, FileText, ShieldCheck, CalendarDays, Leaf, Award, LogOut, RotateCcw, Menu, FileStack, LayoutGrid,
  FileWarning, BarChart3, FileBarChart, Network, UserCog, Lock, X, PackageCheck,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { permitido, seccionDeRuta, ALL, STAFF } from '../lib/secciones.js';
import { useStore } from '../store.jsx';
import { ROLES } from '../data/seed.js';
import { cerrarSesion } from '../acceso/db.jsx';
import { NAVS, rutaPermiso, itemActivo } from '../lib/menus.js';
import { VARIANTE, VERSIONES, VERSION } from '../lib/variante.js';


export const NAV = [
  { grupo: 'General', items: [
    { to: '/', label: 'Tablero', icon: LayoutDashboard, roles: ALL, end: true },
    { to: '/unidades', label: 'Unidades mineras', icon: Building2, roles: STAFF },
  ] },
  { grupo: 'Operación HSE', items: [
    { to: '/iperc', label: 'IPERC', icon: Grid3x3, roles: ALL },
    { to: '/inspecciones', label: 'Inspecciones', icon: ClipboardCheck, roles: ALL },
    { to: '/incidentes', label: 'Eventos e incidentes', icon: AlertTriangle, roles: ALL },
    { to: '/planes', label: 'Planes de acción', icon: ListChecks, roles: ALL },
    { to: '/no-conformidades', label: 'No conformidades (SAC)', icon: FileWarning, roles: STAFF },
    { to: '/ambiente', label: 'Medio ambiente', icon: Leaf, roles: STAFF },
  ] },
  { grupo: 'Personas', items: [
    { to: '/personal', label: 'Personal y acreditación', icon: Users, roles: ALL },
    { to: '/capacitaciones', label: 'Capacitaciones', icon: GraduationCap, roles: STAFF },
    { to: '/programacion', label: 'Programación de líderes', icon: CalendarDays, roles: STAFF },
  ] },
  { grupo: 'Recursos', items: [
    { to: '/requerimientos', label: 'Requerimientos', icon: PackageCheck, roles: STAFF },
  ] },
  { grupo: 'Indicadores', items: [
    { to: '/estadisticas', label: 'Estadísticas de seguridad', icon: BarChart3, roles: ['gerente', 'lider', 'supervisor', 'asistente', 'analista'] },
    { to: '/reporte-mensual', label: 'Reporte mensual', icon: FileBarChart, roles: ['gerente', 'lider', 'analista'] },
  ] },
  { grupo: 'Gestión', items: [
    { to: '/sgsst', label: 'Sistema de gestión (SGSST)', icon: Network, roles: STAFF },
    { to: '/gestion', label: 'PASSO, comité y auditorías', icon: Award, roles: STAFF },
    { to: '/formatos', label: 'Formatos', icon: FileStack, roles: STAFF },
    { to: '/archivos', label: 'Repositorio de archivos', icon: FolderTree, roles: ALL },
    { to: '/reportes', label: 'Reportes a la unidad', icon: FileText, roles: ['gerente', 'lider', 'supervisor', 'asistente', 'analista'] },
    { to: '/roles', label: 'Roles y permisos', icon: ShieldCheck, roles: ALL },
  ] },
  { grupo: 'Administración', items: [
    { to: '/administracion', label: 'Usuarios y actividad', icon: UserCog, roles: ['gerente'] },
  ] },
];

export default function Layout() {
  const { user, db, setUserId, reset, todas, unidadFiltro, setUnidadFiltro, toast, registrar } = useStore();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const ultima = useRef(null);
  // Registro: inicio de sesión (una vez por pestaña) e ingreso a cada sección
  useEffect(() => {
    try { if (!sessionStorage.getItem('dmz-log-sesion')) { sessionStorage.setItem('dmz-log-sesion', '1'); registrar('sesion', 'Ingresó al sistema', { seccion: 'Tablero' }); } } catch { /* sin almacenamiento */ }
  }, []); // eslint-disable-line
  const sec = seccionDeRuta(loc.pathname);
  useEffect(() => {
    if (!sec || ultima.current === sec.to) return;
    ultima.current = sec.to;
    registrar('vista', `Abrió ${sec.label}`, { seccion: sec.label });
  }, [sec?.to]); // eslint-disable-line
  const sinAcceso = sec && !permitido(user, sec.to);
  // En móvil el menú se cierra al cambiar de página, al tocar fuera o con Escape
  useEffect(() => { setOpen(false); }, [loc.pathname, loc.search]);
  useEffect(() => {
    if (!open) return undefined;
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [open]);
  const navegar = useNavigate();
  const unidad = db.unidades.find((u) => u.id === user.unidad);
  const nav = NAVS[VARIANTE] || NAVS.actual;
  const activo = itemActivo(nav, loc.pathname);
  const subnav = activo?.incluye?.filter((x) => permitido(user, rutaPermiso(x.to)));
  // Cambiar de versión conservando la pantalla actual
  const irVersion = (v) => { window.location.href = v.base + (v.id === 'antiguo' ? '' : loc.pathname === '/' ? '' : loc.pathname) + loc.search; };

  return (
    <div className={`app ${open ? 'nav-open' : ''}`}>
      <aside className="sidebar">
        <div className="brand">
          <img src="/logo-dimarza.png" alt="DMZ Corp." className="brand-img" />
          <div>
            <strong>SSOMA DMZ</strong>
            <span>Gestión HSE · demo</span>
          </div>
          <button className="icon-btn nav-close" onClick={() => setOpen(false)} aria-label="Cerrar menú"><X size={20} /></button>
        </div>
        <nav onClick={() => setOpen(false)}>
          {nav.map((g) => {
            const items = g.items.filter((i) => (i.incluye ? i.incluye.some((x) => permitido(user, rutaPermiso(x.to))) : permitido(user, rutaPermiso(i.to))));
            if (!items.length) return null;
            return (
              <div key={g.grupo} className={`nav-group ${g.nota ? 'nav-fuera' : ''}`}>
                <span className="nav-title" title={g.nota || ''}>{g.grupo}</span>
                {items.map((i) => (
                  <NavLink key={i.label} to={i.to} end={i.end} className={() => `nav-item ${activo === i ? 'active' : ''}`}>
                    <i.icon size={17} />
                    <span>{i.label}</span>
                    {i.nuevo && <em className="nav-nuevo">nuevo</em>}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>
        <a href="/" className="nav-item sidebar-portal" onClick={() => setOpen(false)}><LayoutGrid size={17} /><span>Panel de acceso</span></a>
        <div className="sidebar-foot">Datos ficticios para demostración</div>
      </aside>
      {open && <div className="nav-scrim" onClick={() => setOpen(false)} aria-hidden="true" />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn burger" onClick={() => setOpen(!open)} aria-label="Menú"><Menu size={20} /></button>
          <div className="scope">
            {todas ? (
              <select value={unidadFiltro} onChange={(e) => setUnidadFiltro(e.target.value)} aria-label="Unidad minera">
                <option value="todas">Todas las sedes ({db.unidades.length})</option>
                <optgroup label="Talleres DMZ">{db.unidades.filter((u) => u.tipo === 'taller').map((u) => <option key={u.id} value={u.id}>{u.nombre} · {u.detalle}</option>)}</optgroup>
                <optgroup label="Unidades mineras">{db.unidades.filter((u) => u.tipo !== 'taller').map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</optgroup>
              </select>
            ) : (
              <span className="scope-fixed"><Building2 size={15} /> {unidad?.nombre}</span>
            )}
          </div>
          <div className="topbar-right">
            <label className="ver-switch" title="Versiones del sistema para comparar">
              <span className="hide-sm">Versión</span>
              <select value={VERSION.id} onChange={(e) => irVersion(VERSIONES.find((v) => v.id === e.target.value))} aria-label="Versión del sistema">
                {VERSIONES.map((v) => <option key={v.id} value={v.id}>{v.nombre}</option>)}
              </select>
            </label>
            <button className="btn btn-ghost btn-sm" onClick={() => { if (confirmReset()) reset(); }} title="Restablecer datos de la demo">
              <RotateCcw size={15} /> <span className="hide-sm">Restablecer demo</span>
            </button>
            <div className="user-chip">
              <div className="avatar">{user.nombre.replace('Dra. ', '').split(' ').map((x) => x[0]).slice(0, 2).join('')}</div>
              <div className="hide-sm">
                <strong>{user.nombre}</strong>
                <span>{ROLES[user.rol].nombre}</span>
              </div>
            </div>
            <button className="icon-btn" title="Cerrar sesión" aria-label="Cerrar sesión" onClick={() => { setUserId(null); cerrarSesion('ssoma'); }}><LogOut size={18} /></button>
          </div>
        </header>
        <main className="content">
          {sinAcceso ? (
            <div className="sin-acceso"><Lock size={28} /><h2>No tienes acceso a «{sec.label}»</h2><p className="muted">El administrador del sistema define a qué secciones puede entrar cada usuario. Si lo necesitas, pídele que te lo habilite.</p></div>
          ) : <>
            {subnav?.length > 1 && (
              <div className="tabs tabs-main subnav">
                {subnav.map((x) => <NavLink key={x.to} to={x.to} className={({ isActive }) => (isActive ? 'active' : '')}>{x.label}</NavLink>)}
              </div>
            )}
            <Outlet />
          </>}
        </main>
      </div>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

// Sin diálogos bloqueantes del navegador: restablecer directamente
function confirmReset() { return true; }
