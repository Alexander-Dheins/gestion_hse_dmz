import { CODIGOS } from '../../data/equipo.js';

export const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];
export const pad = (n) => String(n).padStart(2, '0');
export const mas = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000) + 1;
export const dow = (s) => new Date(s + 'T00:00:00Z').getUTCDay();
export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toUpperCase();

// Colores fijos por sede (siempre el mismo color para la misma sede)
const PALETA_SEDE = ['#257de0', '#f47230', '#00a383', '#d49000', '#e0679b', '#008a17', '#6a4ce2', '#0b7285', '#8f5b2e', '#5b6b80'];
export const colorSede = (db, id) => {
  if (CODIGOS[id]) return CODIGOS[id].color;
  const i = db.unidades.findIndex((u) => u.id === id);
  return PALETA_SEDE[Math.max(0, i) % PALETA_SEDE.length];
};
export const sedeCorta = (db, id) => {
  if (CODIGOS[id]) return id;
  const u = db.unidades.find((x) => x.id === id);
  return u ? u.nombre.replace('U.M. ', '').replace('DMZ ', '') : id;
};
export const etiquetaCodigo = (db, id) => (CODIGOS[id] ? CODIGOS[id].nombre : db.unidades.find((x) => x.id === id)?.nombre || id);
export const esTaller = (db, id) => db.unidades.find((u) => u.id === id)?.tipo === 'taller';

export const GRUPOS = [
  { id: 'gestion', nombre: 'Gestión y líderes HSE', cargos: ['Gerente HSE', 'Jefe HSE', 'Supervisor líder HSE', 'Analista HSE', 'Asistente HSE'] },
  { id: 'sup', nombre: 'Supervisores HSE de servicio', cargos: ['Supervisor HSE', 'Supervisor Jr HSE'] },
  { id: 'mon', nombre: 'Monitores de taller', cargos: ['Monitor HSE'] },
];
export const grupoDe = (cargo) => GRUPOS.find((g) => g.cargos.includes(cargo))?.id || 'gestion';

// Días que vence el contrato desde hoy (null si no tiene fecha)
export const diasContrato = (e, h) => (e.contratoFin ? diasEntre(h, e.contratoFin) - 1 : null);
