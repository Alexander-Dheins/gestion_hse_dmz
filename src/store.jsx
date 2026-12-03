import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { buildSeed, ROLES, FLUJO_FIRMAS } from './data/seed.js';
import { sesionModulo } from './acceso/db.jsx';
import { buildActividad } from './data/actividad.js';
import { buildProgramacion } from './data/programacion.js';
import { completarRacs } from './data/racs.js';
import { buildLiderazgo } from './data/liderazgo.js';
import { buildProgramas, GES_BASE } from './data/programas.js';
import { buildRequerimientos } from './data/requerimientos.js';
import { completarParadas, buildEquipo, buildRoster, buildReporteSemanal, buildRqs } from './data/equipo.js';
import { seccionDeRuta } from './lib/secciones.js';
import { completarProgramaInsp } from './data/programaEvidencias.js';
import { MES_ACTUAL } from './data/seed3.js';
import { setGeneradorDemo } from './lib/blobs.js';
import { generarEvidenciaDemo } from './lib/evidenciaDemo.js';

const KEY = 'ssoma-dmz-demo-v3';
const KEY_USER = 'ssoma-dmz-user';
const Ctx = createContext(null);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 3) { parsed.vinculos = parsed.vinculos || {}; return completar(parsed); }
    }
  } catch { /* sin almacenamiento */ }
  return completar(buildSeed());
}

// Cada sede (unidad minera o taller) tiene su propio repositorio de archivos
const SUB_SEDE = { um: ['Estándares y requisitos de la unidad', 'Reportes diarios', 'Paradas', 'Inspecciones y hallazgos'], taller: ['Estándares y requisitos del taller', 'Reportes diarios', 'Inspecciones y hallazgos'] };
// Datos agregados después: usuarios con correo/estado/secciones y registro de actividad
function completar(db) {
  asegurarCarpetasSede(db);
  db.usuarios.forEach((u) => {
    if (u.activo === undefined) u.activo = true;
    if (u.secciones === undefined) u.secciones = null;
    if (!u.correo) u.correo = '';
  });
  if (!db.programacion) db.programacion = buildProgramacion();
  completarRacs(db);
  completarProgramaInsp(db, MES_ACTUAL);
  if (!db.liderazgo) db.liderazgo = buildLiderazgo(db);
  if (!db.programas) db.programas = buildProgramas();
  if (!db.requerimientos) db.requerimientos = buildRequerimientos(db);
  completarParadas(db);
  if (!db.rosterV1) {
    // Gestión del equipo HSE: equipo, roster diario, reporte de los lunes y registro de RQs
    db.equipo = buildEquipo(db);
    db.programacion = buildRoster(db, db.equipo);
    db.reporteSemanal = buildReporteSemanal();
    db.rqs = buildRqs(db);
    db.rosterV1 = true;
  }
  if (!db.ges) db.ges = GES_BASE.map((g) => ({ ...g })) ;
  if (!db.capParams) db.capParams = { brigadistas: 24, csst: 12, notaMinima: 14 };
  if (!db.actividad) {
    // Sede base de un usuario corporativo (para detectar ingresos a repositorios de otras sedes)
    const diego = db.usuarios.find((u) => u.id === 'u6');
    if (diego && !diego.unidad) diego.unidad = 'UM2';
    db.actividad = buildActividad(db);
  }
  return db;
}
export function asegurarCarpetasSede(db) {
  db.unidades.forEach((u) => {
    if (db.carpetas.some((c) => c.unidad === u.id)) return;
    const base = 'sede-' + u.id;
    db.carpetas.push({ id: base, nombre: u.nombre, parentId: 'f02', acl: { lider: 'admin' }, usuarios: {}, unidad: u.id });
    (SUB_SEDE[u.tipo] || SUB_SEDE.um).forEach((nom, i) => db.carpetas.push({ id: `${base}-${i}`, nombre: nom, parentId: base, acl: null, usuarios: {}, unidad: null }));
  });
  return db;
}
export function raizSede(db, sede) {
  const byId = Object.fromEntries(db.carpetas.map((c) => [c.id, c]));
  return db.carpetas.find((c) => c.unidad === sede && !byId[c.parentId]?.unidad)?.id || null;
}

export function StoreProvider({ children }) {
  const [db, setDb] = useState(load);
  const dbRef = useRef(db);
  dbRef.current = db;
  useEffect(() => { setGeneradorDemo(async (id) => { const a = dbRef.current.archivos.find((x) => x.id === id); return a?.demo ? generarEvidenciaDemo(a) : null; }); }, []);
  const [userId, setUserIdState] = useState(() => {
    try { return localStorage.getItem(KEY_USER); } catch { return null; }
  });
  const [unidadFiltro, setUnidadFiltro] = useState('todas');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* ignore */ }
  }, [db]);

  const setUserId = (id) => {
    setUserIdState(id);
    setUnidadFiltro('todas');
    try { id ? localStorage.setItem(KEY_USER, id) : localStorage.removeItem(KEY_USER); } catch { /* ignore */ }
  };

  // La sesión viene del ingreso con correo y contraseña; el perfil SSOMA lo asigna el administrador de accesos
  const [ses] = useState(() => sesionModulo('ssoma'));
  const perfilBase = ses.persona && ses.accesos.ssoma ? db.usuarios.find((u) => u.id === (ses.persona.ssomaPerfil || 'u9')) : null;
  const perfil = perfilBase && perfilBase.activo !== false ? perfilBase : null;
  const user = perfil ? { ...perfil, nombre: ses.persona.nombre } : null;
  void userId;

  const value = useMemo(() => {
    const update = (fn, mensaje) => {
      setDb((prev) => {
        const next = structuredClone(prev);
        fn(next);
        if (mensaje && user) {
          next.bitacora.unshift({ fecha: new Date().toISOString(), userId: user.id, accion: mensaje });
          next.bitacora = next.bitacora.slice(0, 200);
          next.actividad = [nuevoLog(user, 'modificacion', mensaje), ...(next.actividad || [])].slice(0, 2000);
        }
        return next;
      });
      if (mensaje) notify(mensaje);
    };
    // Registro de actividad: quién entra, qué ve, descarga o modifica, y si entra a otra sede
    const registrar = (tipo, detalle, extra = {}) => {
      if (!user) return;
      setDb((prev) => ({ ...prev, actividad: [nuevoLog(user, tipo, detalle, extra), ...(prev.actividad || [])].slice(0, 2000) }));
    };
    const notify = (msg) => {
      setToast(msg);
      clearTimeout(window.__toastT);
      window.__toastT = setTimeout(() => setToast(null), 2800);
    };
    const reset = () => {
      setDb(completar(buildSeed()));
      notify('Datos de demo restablecidos');
    };
    const todas = user ? ROLES[user.rol].todas : false;
    const scopeUnits = !user ? [] : todas ? db.unidades.map((u) => u.id) : [user.unidad];
    const visibleUnits = unidadFiltro === 'todas' ? scopeUnits : scopeUnits.filter((u) => u === unidadFiltro);
    const inScope = (unidad) => visibleUnits.includes(unidad);
    return { db, user, setUserId, update, reset, notify, registrar, toast, unidadFiltro, setUnidadFiltro, scopeUnits, visibleUnits, inScope, todas };
  }, [db, user, unidadFiltro, toast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

function nuevoLog(user, tipo, detalle, extra = {}) {
  const sec = extra.seccion || seccionDeRuta(typeof window !== 'undefined' ? window.location.pathname : '/')?.label || '—';
  const sede = extra.sede || null;
  return {
    id: 'L' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    fecha: new Date().toISOString(), userId: user.id, nombre: user.nombre, tipo, seccion: sec, detalle,
    sede, otraSede: extra.otraSede ?? (!!sede && !!user.unidad && sede !== user.unidad),
  };
}

// ---------- Permisos por acción (matriz rol × módulo) ----------
const PERMS = {
  'parada.crear': ['gerente', 'lider', 'sup_mant'],
  'parada.checklist': ['lider', 'supervisor'],
  'permiso.crear': ['lider', 'supervisor', 'sup_mant', 'trabajador'],
  'iperc.editar': ['lider', 'supervisor', 'analista'],
  'inspeccion.crear': ['gerente', 'lider', 'supervisor', 'asistente', 'analista', 'trabajador'],
  'incidente.crear': ['gerente', 'lider', 'supervisor', 'asistente', 'analista', 'sup_mant', 'medico', 'trabajador'],
  'incidente.investigar': ['gerente', 'lider'],
  'plan.crear': ['gerente', 'lider', 'supervisor', 'analista'],
  'plan.cerrar': ['gerente', 'lider'],
  'personal.editar': ['lider', 'asistente'],
  'emo.detalle': ['medico'],
  'capacitacion.crear': ['lider', 'asistente'],
  'epp.crear': ['asistente', 'lider'],
  'reporte.ver': ['gerente', 'lider', 'supervisor', 'asistente', 'analista'],
  'salud.editar': ['medico'],
  'salud.ver': ['gerente', 'lider', 'supervisor', 'asistente', 'analista', 'medico'],
  'ambiente.crear': ['lider', 'supervisor', 'asistente', 'analista'],
  'gestion.editar': ['gerente', 'analista', 'lider'],
  'ipercc.crear': ['lider', 'supervisor', 'sup_mant', 'trabajador'],
  'hallazgo.gestionar': ['gerente', 'lider', 'supervisor', 'asistente', 'analista'],
  'programa.editar': ['gerente', 'lider', 'analista'],
  'nc.editar': ['gerente', 'lider', 'analista'],
  'estadisticas.editar': ['gerente', 'analista'],
  'sgsst.editar': ['gerente', 'analista'],
  'tablero.ver': ['gerente', 'lider', 'supervisor', 'asistente', 'analista', 'sup_mant', 'medico'],
};
export const can = (user, accion) => !!user && (PERMS[accion] || []).includes(user.rol);
export const MATRIZ_PERMISOS = PERMS;

export const puedeFirmar = (user, permiso) => {
  if (!user || !['Pendiente firmas', 'Borrador'].includes(permiso.estado)) return false;
  const idx = permiso.firmas.findIndex((f) => !f.userId);
  if (idx < 0) return false;
  // las firmas son en orden: solo puede firmar el rol del siguiente paso
  return permiso.firmas[idx].rol === user.rol;
};
export { FLUJO_FIRMAS };

// ---------- Vencimientos ----------
export const hoy = () => new Date().toISOString().slice(0, 10);
export function estadoFecha(fecha) {
  if (!fecha) return 'vencido';
  const d = (new Date(fecha) - new Date(hoy())) / 86400000;
  if (d < 0) return 'vencido';
  if (d <= 30) return 'por vencer';
  return 'vigente';
}
export function acreditacion(p) {
  const docs = [estadoFecha(p.emoVence), estadoFecha(p.sctrVence), estadoFecha(p.induccionVence)];
  if (p.aptitud === 'No apto' || docs.includes('vencido')) return 'bloqueado';
  if (docs.includes('por vencer')) return 'por vencer';
  return 'habilitado';
}
export function motivosBloqueo(p) {
  const m = [];
  if (estadoFecha(p.emoVence) === 'vencido') m.push('EMO vencido');
  if (estadoFecha(p.sctrVence) === 'vencido') m.push('SCTR vencido');
  if (estadoFecha(p.induccionVence) === 'vencido') m.push('Inducción vencida');
  if (p.aptitud === 'No apto') m.push('No apto');
  return m;
}

// ---------- Indicadores ----------
export function indicadores(db, unidades) {
  const hh = unidades.reduce((s, u) => s + (db.hh[u] || 0), 0);
  const inc = db.incidentes.filter((i) => unidades.includes(i.unidad));
  const incap = inc.filter((i) => i.tipo === 'Accidente incapacitante').length;
  const dias = inc.reduce((s, i) => s + (i.diasPerdidos || 0), 0);
  const IF = hh ? (incap * 1e6) / hh : 0;
  const IS = hh ? (dias * 1e6) / hh : 0;
  return { hh, IF, IS, IA: (IF * IS) / 1000, incidentes: inc.length };
}

// ---------- Repositorio: nivel de acceso efectivo ----------
export const NIVELES = ['ninguno', 'ver', 'subir', 'editar', 'admin'];
export const rank = (n) => NIVELES.indexOf(n);

export function nivelCarpeta(db, user, folderId) {
  if (!user) return 'ninguno';
  const byId = Object.fromEntries(db.carpetas.map((c) => [c.id, c]));
  // ¿Restricción de unidad en la cadena?
  let cur = byId[folderId];
  const todas = ROLES[user.rol].todas;
  while (cur) {
    if (cur.unidad && !todas && cur.unidad !== user.unidad) return 'ninguno';
    cur = byId[cur.parentId];
  }
  // Excepción por persona o regla por rol, del más cercano hacia arriba
  cur = byId[folderId];
  while (cur) {
    if (cur.usuarios && cur.usuarios[user.id]) return cur.usuarios[user.id];
    if (cur.acl && cur.acl[user.rol]) return cur.acl[user.rol];
    cur = byId[cur.parentId];
  }
  return 'ninguno';
}

export function rutaCarpeta(db, folderId) {
  const byId = Object.fromEntries(db.carpetas.map((c) => [c.id, c]));
  const path = [];
  let cur = byId[folderId];
  while (cur) { path.unshift(cur); cur = byId[cur.parentId]; }
  return path;
}

export const nombreUsuario = (db, id) => db.usuarios.find((u) => u.id === id)?.nombre || '—';
export const nombreUnidad = (db, id) => db.unidades.find((u) => u.id === id)?.nombre || id;
export const nombrePersonal = (db, id) => db.personal.find((p) => p.id === id)?.nombre || id;
export const fmtFecha = (f) => {
  if (!f) return '—';
  const [y, m, d] = f.slice(0, 10).split('-');
  return `${d}/${m}/${y}${f.length > 10 ? ' ' + f.slice(11, 16) : ''}`;
};
export const nextId = (lista, prefijo) => {
  const nums = lista.map((x) => parseInt(String(x.id).replace(/\D/g, ''), 10)).filter((n) => !isNaN(n));
  const n = (nums.length ? Math.max(...nums) : 0) + 1;
  return `${prefijo}-${String(n).padStart(4, '0')}`;
};
