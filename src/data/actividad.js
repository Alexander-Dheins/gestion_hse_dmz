import { seccionesPorRol, SECCIONES_SISTEMA } from '../lib/secciones.js';

// Registro de actividad ficticio de las últimas dos semanas (para que el panel no empiece vacío)
function rnd(seed) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}
const MODIFICACIONES = [
  'Hallazgo registrado', 'Avance de hallazgo actualizado', 'Plan de acción cerrado', 'Permiso firmado', 'Evento reportado',
  'Checklist de inspección completado', 'IPERC actualizado', 'Archivo subido al repositorio', 'Acción de SAC cerrada con evidencia',
];

export function sedeDeCarpetaSeed(db, folderId) {
  const byId = Object.fromEntries(db.carpetas.map((c) => [c.id, c]));
  let cur = byId[folderId];
  while (cur) { if (cur.unidad) return cur.unidad; cur = byId[cur.parentId]; }
  return null;
}

export function buildActividad(db) {
  const r = rnd(7);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const sedes = db.unidades.map((u) => u.id);
  const nombreSec = (to) => SECCIONES_SISTEMA.find((s) => s.to === to)?.label || to;
  const archivos = db.archivos.map((a) => ({ ...a, sede: sedeDeCarpetaSeed(db, a.folderId) }));
  const out = [];
  const ahora = new Date();
  ahora.setMinutes(0, 0, 0);
  for (let dia = 14; dia >= 0; dia--) {
    db.usuarios.forEach((u) => {
      if (r() < 0.25) return; // no entró ese día
      const base = new Date(ahora.getTime() - dia * 86400000);
      base.setHours(7 + Math.floor(r() * 3), Math.floor(r() * 60));
      let t = base.getTime();
      const push = (tipo, seccion, detalle, extra = {}) => {
        t += (2 + Math.floor(r() * 25)) * 60000;
        if (t > Date.now()) return;
        out.push({ id: `L${out.length + 1}`, fecha: new Date(t).toISOString(), userId: u.id, nombre: u.nombre, tipo, seccion, detalle, sede: extra.sede || null, otraSede: !!extra.otraSede });
      };
      push('sesion', 'Tablero', 'Ingresó al sistema');
      const secs = seccionesPorRol(u.rol).filter((s) => s !== '/');
      const n = 2 + Math.floor(r() * 5);
      const extra = r() < 0.55 ? ['/archivos'] : [];
      const visitas = [...Array.from({ length: n }, () => pick(secs)), ...extra];
      for (const s of visitas) {
        push('vista', nombreSec(s), `Abrió ${nombreSec(s)}`);
        const x = r();
        if (s === '/archivos') {
          // ¿Qué repositorio abrió? Los roles corporativos pueden entrar a cualquier sede;
          // Diego Salas (sede base Pampa Roja) suele revisar el de Cerro Azul
          const corporativo = ['gerente', 'analista', 'medico'].includes(u.rol);
          let sede = u.unidad || pick(sedes);
          if (corporativo && u.unidad && r() < (u.id === 'u6' ? 0.65 : 0.3)) sede = u.id === 'u6' && r() < 0.7 ? 'UM1' : pick(sedes.filter((z) => z !== u.unidad));
          const otra = !!u.unidad && sede !== u.unidad;
          push('repositorio', 'Repositorio de archivos', `Abrió el repositorio de ${db.unidades.find((z) => z.id === sede)?.nombre}`, { sede, otraSede: otra });
          const delaSede = archivos.filter((a) => a.sede === sede);
          if (delaSede.length && r() < 0.7) {
            const a = pick(delaSede);
            push(r() < 0.5 ? 'descarga' : 'archivo', 'Repositorio de archivos', `${a.nombre}`, { sede, otraSede: otra });
          }
        } else if (x < 0.35 && u.rol !== 'trabajador') {
          push('modificacion', nombreSec(s), pick(MODIFICACIONES));
        } else if (x < 0.45 && ['/inspecciones', '/no-conformidades', '/reporte-mensual', '/estadisticas'].includes(s)) {
          push('descarga', nombreSec(s), s === '/reporte-mensual' ? 'Reporte mensual impreso / PDF' : `Exportó ${nombreSec(s)} a Excel`);
        }
      }
    });
  }
  return out.sort((a, b) => b.fecha.localeCompare(a.fecha));
}
