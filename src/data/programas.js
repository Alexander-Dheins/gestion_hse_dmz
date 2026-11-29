import { BASE } from './programasBase.js';

// Programas anuales con seguimiento Programado / Ejecutado / Aplazado (P/E/A) por mes.
// Estado de cada mes: '' no programado · 'P' programado · 'E' ejecutado en fecha · 'A' ejecutado aplazado (fuera de su mes)
function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
const vacio = () => Array(12).fill('');
const cap = (t) => (t ? t.charAt(0) + t.slice(1).toLowerCase() : t);

function simular(meses, r, pEjec, mesActual) {
  const e = vacio();
  meses.forEach((i) => {
    if (i < mesActual) { const x = r(); e[i] = x < pEjec ? 'E' : x < pEjec + 0.12 ? 'A' : 'P'; }
    else if (i === mesActual) e[i] = r() < 0.3 ? 'E' : 'P';
    else e[i] = 'P';
  });
  return e;
}

export function buildProgramas(mesActual = new Date().getMonth()) {
  const r = rng(404);
  let k = 0;
  const id = (p) => `${p}-${String(++k).padStart(3, '0')}`;
  const passo = {
    id: 'passo', titulo: 'Programa anual de seguridad y salud en el trabajo (PASSO)', codigo: 'DMZ-SE-PL01-PG01', meta: 90, sedes: null,
    columnas: [['indicador', 'Indicador'], ['meta', 'Meta'], ['responsable', 'Responsable'], ['periodicidad', 'Periodicidad']],
    actividades: BASE.passo.map((a) => ({
      id: id('PA'), grupo: a.objetivo, nombre: a.actividad,
      campos: { especifico: a.especifico, indicador: a.indicador, meta: /^\d(\.\d+)?$/.test(a.meta) ? `${Math.round(Number(a.meta) * 100)} %` : a.meta, responsable: a.responsable, periodicidad: a.periodicidad },
      estados: { _: simular(a.meses, r, 0.72, mesActual) },
    })),
  };
  const monitoreos = {
    id: 'monitoreos', titulo: 'Programa anual de monitoreos de agentes ocupacionales', codigo: 'DMZ-SO-PG02', meta: 100, sedes: null,
    columnas: [['area', 'Área'], ['dirigido', 'Dirigido a'], ['frecuencia', 'Frecuencia']],
    actividades: BASE.monitoreos.map((a) => ({ id: id('MO'), grupo: a.grupo, nombre: a.nombre, campos: { area: a.area, dirigido: a.dirigido, frecuencia: cap(a.frecuencia) }, estados: { _: simular(a.meses, r, 0.6, mesActual) } })),
  };
  const simulacros = {
    id: 'simulacros', titulo: 'Programa anual de simulacros', codigo: 'DMZ-SE-PG04', meta: 100, sedes: ['T1', 'T2', 'T4'],
    columnas: [['area', 'Área'], ['dirigido', 'Dirigido a'], ['frecuencia', 'Frecuencia']],
    actividades: BASE.simulacros.map((a) => ({
      id: id('SI'), grupo: 'Simulacros en talleres', nombre: a.nombre.replace(/\s*\(Taller 1,2 y 4\)\s*/i, ' ').trim(),
      campos: { area: cap(a.area), dirigido: a.dirigido, frecuencia: cap(a.frecuencia) },
      estados: Object.fromEntries(Object.entries(a.plan).map(([s, ms]) => [s, simular(ms, r, 0.6, mesActual)])),
    })),
  };
  const auditorias = {
    id: 'auditorias', titulo: 'Programa anual de auditorías', codigo: 'DMZ-SIG-PG01', meta: 100, sedes: null,
    columnas: [['alcance', 'Alcance'], ['criterios', 'Criterios'], ['responsable', 'Responsable']],
    actividades: BASE.auditorias.map((a) => {
      const estados = { _: simular(a.meses, r, 0.7, mesActual) };
      const hecha = estados._.some((x) => x === 'E' || x === 'A');
      const ncm = hecha ? Math.floor(r() * 2) : 0; const ncmen = hecha ? Math.floor(r() * 4) : 0; const obs = hecha ? Math.floor(r() * 5) : 0; const op = hecha ? Math.floor(r() * 3) : 0;
      const ac = ncm + ncmen + obs;
      return { id: id('AU'), grupo: `Auditoría ${a.tipo.toLowerCase()}`, nombre: a.proceso, campos: { alcance: a.alcance, criterios: a.criterios, auditado: a.auditado, equipo: a.equipo, responsable: a.responsable }, estados, resultados: hecha ? { ncm, ncmen, obs, op, ac, acc: Math.round(ac * (0.4 + r() * 0.6)) } : null };
    }),
  };
  const capacitacion = {
    id: 'capacitacion', titulo: 'Programa anual de capacitación, entrenamiento y concientización', codigo: 'DMZ-SE-PG03', meta: 100, sedes: null,
    columnas: [['horas', 'Horas'], ['modalidad', 'Modalidad'], ['ente', 'Ente'], ['dirigido', 'Dirigido a']],
    actividades: BASE.capacitacion.map((a) => {
      const estados = { _: simular(a.meses, r, 0.68, mesActual) };
      const registros = {};
      estados._.forEach((x, i) => {
        if (x !== 'E' && x !== 'A') return;
        const brig = /BRIGADA/i.test(a.linea); const csst = /COMIT/i.test(a.linea);
        const programados = brig ? 24 : csst ? 12 : 280 + Math.floor(r() * 220);
        const participantes = Math.round(programados * (0.7 + r() * 0.32));
        const evaluados = Math.round(participantes * (0.85 + r() * 0.15));
        registros[i] = { programados, participantes: Math.min(programados, participantes), evaluados, aprobados: Math.round(evaluados * (0.82 + r() * 0.18)) };
      });
      return { id: id('CA'), grupo: a.linea, nombre: a.tema, campos: { horas: Number(a.horas) || 0, modalidad: cap(a.modalidad), ente: cap(a.ente), tipo: cap(a.tipo), dirigido: a.dirigido, frecuencia: a.frecuencia }, estados, registros };
    }),
  };
  return { passo, monitoreos, simulacros, auditorias, capacitacion };
}

export const GES_BASE = BASE.ges;

// Cálculos de avance
export function avancePrograma(p, { sedes, hasta = 11 } = {}) {
  let prog = 0; let ejec = 0; let enFecha = 0; let atras = 0; let progAnual = 0;
  const porMes = Array.from({ length: 12 }, () => ({ prog: 0, ejec: 0 }));
  const sedesP = p.sedes ? (sedes || p.sedes) : ['_'];
  p.actividades.forEach((a) => sedesP.forEach((s) => (a.estados[s] || []).forEach((x, i) => {
    if (!x) return;
    progAnual++;
    porMes[i].prog++;
    if (x === 'E' || x === 'A') porMes[i].ejec++;
    if (i > hasta) return;
    prog++;
    if (x === 'E' || x === 'A') ejec++;
    if (x === 'E') enFecha++;
    if (x === 'P' && i < hasta) atras++;
  })));
  return { prog, ejec, enFecha, atras, progAnual, porMes, pct: prog ? (ejec / prog) * 100 : 0, pctAnual: progAnual ? (porMes.reduce((s, m) => s + m.ejec, 0) / progAnual) * 100 : 0 };
}
export function avanceActividad(a, sedes) {
  const ests = (sedes || Object.keys(a.estados)).flatMap((s) => a.estados[s] || []);
  const prog = ests.filter(Boolean).length;
  const ejec = ests.filter((x) => x === 'E' || x === 'A').length;
  return { prog, ejec, pct: prog ? (ejec / prog) * 100 : 0 };
}
