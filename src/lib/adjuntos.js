import { nivelCarpeta, rank, rutaCarpeta } from '../store.jsx';
import { guardarBlob } from './blobs.js';

// Secciones del sistema que guardan sus archivos en el repositorio.
// El administrador asocia cada sección a una carpeta; sin carpeta asociada no se puede subir.
export const SECCIONES = {
  hallazgos: { nombre: 'Inspecciones · evidencias de hallazgos', corto: 'Inspecciones', ruta: '/inspecciones' },
  incidentes: { nombre: 'Eventos e incidentes · evidencias', corto: 'Eventos e incidentes', ruta: '/incidentes' },
  programaInsp: { nombre: 'Inspecciones · evidencias del programa anual', corto: 'Programa anual de inspecciones', ruta: '/inspecciones?tab=programa' },
};
export const MAX_MB = 25;

export const extDe = (nombre) => (nombre.split('.').pop() || '').toLowerCase();
export const esImagen = (nombre) => ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(extDe(nombre));
export const esPdf = (nombre) => extDe(nombre) === 'pdf';
export const esVideo = (nombre) => ['mp4', 'webm', 'mov'].includes(extDe(nombre));

const existe = (db, id) => id && db.carpetas.some((c) => c.id === id);
// Clave del vínculo: «seccion» (general) o «seccion@SEDE» (repositorio de una sede)
export const claveVinculo = (seccion, sede) => (sede ? `${seccion}@${sede}` : seccion);
// Carpeta donde se guardan los archivos de la sección: la de la sede si tiene, si no la general
export const carpetaDeSeccion = (db, seccion, sede) => {
  const propia = sede && db.vinculos?.[claveVinculo(seccion, sede)];
  if (existe(db, propia)) return propia;
  const gen = db.vinculos?.[seccion];
  return existe(db, gen) ? gen : null;
};
export const carpetaPropia = (db, seccion, sede) => { const id = db.vinculos?.[claveVinculo(seccion, sede)]; return existe(db, id) ? id : null; };
export const seccionesDeCarpeta = (db, folderId) => [...new Set(Object.entries(db.vinculos || {}).filter(([, v]) => v === folderId).map(([k]) => k.split('@')[0]))].filter((k) => SECCIONES[k]);
export function sedeDeCarpeta(db, folderId) {
  const byId = Object.fromEntries(db.carpetas.map((c) => [c.id, c]));
  let cur = byId[folderId];
  while (cur) { if (cur.unidad) return cur.unidad; cur = byId[cur.parentId]; }
  return null;
}
export const rutaTexto = (db, id) => rutaCarpeta(db, id).map((c) => c.nombre).join(' / ');

// ¿Puede este usuario subir archivos en la sección?
export function estadoSubida(db, user, seccion, sede) {
  const carpeta = carpetaDeSeccion(db, seccion, sede);
  const esAdmin = nivelCarpeta(db, user, 'root') === 'admin';
  if (!carpeta) return { ok: false, motivo: 'sin-carpeta', esAdmin };
  const nivel = nivelCarpeta(db, user, carpeta);
  if (rank(nivel) < rank('subir')) return { ok: false, motivo: 'sin-permiso', carpeta, esAdmin };
  return { ok: true, carpeta, esAdmin };
}

export const puedeVer = (db, user, archivo) => !!archivo && rank(nivelCarpeta(db, user, archivo.folderId)) >= rank('ver');

// 1) Guarda el contenido (asíncrono) y devuelve los registros listos para el repositorio
export async function prepararAdjuntos(files, user) {
  const items = [];
  for (const f of files) {
    const id = 'A' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    await guardarBlob(id, f);
    items.push({ id, nombre: f.name, kb: Math.max(1, Math.round(f.size / 1024)), tipo: f.type || '', autor: user.id, actualizado: new Date().toISOString().slice(0, 10), version: 1 });
  }
  return items;
}

// 2) Dentro de update(): los ubica en la carpeta de la sección, en una subcarpeta por registro
export function registrarAdjuntos(d, seccion, refId, items, sede) {
  const padre = carpetaDeSeccion(d, seccion, sede);
  if (!padre || !items.length) return [];
  let sub = d.carpetas.find((c) => c.parentId === padre && c.nombre === refId);
  if (!sub) {
    sub = { id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nombre: refId, parentId: padre, acl: null, usuarios: {}, unidad: null };
    d.carpetas.push(sub);
  }
  items.forEach((it) => d.archivos.push({ ...it, folderId: sub.id, origen: { seccion, ref: refId } }));
  return items.map((it) => it.id);
}
