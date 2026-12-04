// Versiones del SSOMA DMZ que conviven para comparar el orden del menú:
//   /ssoma     → versión actual
//   /ssoma-t1  → versión según el documento «TABLERO» (especificación funcional)
//   /ssoma-t2  → versión según el documento «TABLERO 2» (con «Mi gestión» al ingresar)
//   /hse-antiguo → copia congelada del sistema tal como estaba el 04/12/2026 (build aparte)
export const VERSIONES = [
  { id: 'actual', base: '/ssoma', nombre: 'Versión actual', corto: 'Actual' },
  { id: 't1', base: '/ssoma-t1', nombre: 'Versión TABLERO', corto: 'TABLERO' },
  { id: 't2', base: '/ssoma-t2', nombre: 'Versión TABLERO 2', corto: 'TABLERO 2' },
  { id: 'antiguo', base: '/hse-antiguo', nombre: 'HSE antiguo (copia del 04/12)', corto: 'HSE antiguo' },
];
const path = typeof window !== 'undefined' ? window.location.pathname : '/ssoma';
const enBase = (b) => path === b || path.startsWith(b + '/');
export const VERSION = VERSIONES.find((v) => v.id !== 'antiguo' && v.id !== 'actual' && enBase(v.base)) || VERSIONES[0];
export const VARIANTE = VERSION.id;
export const BASE = VERSION.base;
export const esBaseSsoma = () => VERSIONES.some((v) => v.id !== 'antiguo' && enBase(v.base));
