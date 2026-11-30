// Lee el formato del ROSTER del equipo HSE (hoja con COD, ESTADO, APELLIDOS Y NOMBRES, CARGO, …,
// columnas de homologación por cliente y una columna por día con un código).
// No se leen correo, celular ni DNI.
import { leerFecha } from './importHallazgos.js';

const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toUpperCase();
const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SETIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
const mesDe = (v) => { const n = norm(v); const i = MESES.findIndex((m) => n.startsWith(m)); return i >= 0 ? i : n.startsWith('SEPTIEMBRE') ? 8 : -1; };
const pad = (n) => String(n).padStart(2, '0');
const mas = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

// Códigos estándar del roster → código del sistema
export const ESTANDAR = { OFI: 'OFI', OFICINA: 'OFI', COM: 'COM', 'FFF/DES': 'DES', FFF: 'DES', DES: 'DES', DESCANSO: 'DES', VAC: 'VAC', 'DM/PER': 'DM', DM: 'DM', PER: 'DM' };
const OMITIR = ['CORREO', 'CELULAR', 'TELEFONO', 'DNI', 'DOCUMENTO', 'EMAIL'];

export function cargoHSE(v) {
  const n = norm(v);
  if (!n) return 'Supervisor HSE';
  if (n.includes('GERENTE')) return 'Gerente HSE';
  if (n.includes('JEFE')) return 'Jefe HSE';
  if (n.includes('LIDER')) return 'Supervisor líder HSE';
  if (n.includes('JR')) return 'Supervisor Jr HSE';
  if (n.includes('ASISTENTE')) return 'Asistente HSE';
  if (n.includes('MONITOR')) return 'Monitor HSE';
  if (n.includes('ANALISTA')) return 'Analista HSE';
  if (n.includes('SUPERVISOR')) return 'Supervisor HSE';
  return String(v).trim().toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
}
const titulo = (s) => String(s ?? '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/(^|\s)\S/g, (c) => c.toUpperCase());

export function leerRoster(hojas, anio) {
  for (const hoja of hojas) {
    const ci = hoja.data.findIndex((r) => r.some((c) => norm(c) === 'COD') && r.some((c) => norm(c).startsWith('CARGO')));
    if (ci < 0) continue;
    const cab = hoja.data[ci].map(norm);
    const col = (pred) => cab.findIndex(pred);
    const c = {
      cod: col((x) => x === 'COD' || x === 'CODIGO'), est: col((x) => x === 'ESTADO'), nom: col((x) => x.includes('NOMBRE')), cargo: col((x) => x.startsWith('CARGO')),
      contrato: col((x) => x.startsWith('CONTRATO')), dep: col((x) => x.startsWith('DEPARTAMENTO')), esp: col((x) => x.startsWith('ESPECIALIDAD')), cat: col((x) => x.startsWith('CATEGORIA')),
    };
    // Columnas de días: número de día en la cabecera y un mes en alguna fila de arriba
    const diasCol = [];
    let mes = -1; let y = anio; let ultimoMes = -1;
    const fijas = Math.max(...Object.values(c));
    for (let k = fijas + 1; k < cab.length; k++) {
      for (let rr = ci - 1; rr >= 0; rr--) { const mm = mesDe(hoja.data[rr]?.[k]); if (mm >= 0) { mes = mm; break; } }
      const d = parseInt(String(hoja.data[ci][k] ?? '').trim(), 10);
      if (mes < 0 || !(d >= 1 && d <= 31)) continue;
      if (ultimoMes >= 0 && mes < ultimoMes) y += 1;
      ultimoMes = mes;
      const f = `${y}-${pad(mes + 1)}-${pad(d)}`;
      if (new Date(f + 'T00:00:00Z').getUTCDate() === d) diasCol.push([k, f]);
    }
    const primeraDia = diasCol.length ? diasCol[0][0] : cab.length;
    // Homologaciones: columnas cortas entre los datos fijos y los días (excepto datos personales)
    const homoCols = [];
    for (let k = 0; k < primeraDia; k++) {
      if (Object.values(c).includes(k) || !cab[k] || OMITIR.some((o) => cab[k].includes(o))) continue;
      if (cab[k].length <= 6) homoCols.push([k, cab[k]]);
    }
    const personas = [];
    hoja.data.slice(ci + 1).forEach((r, i) => {
      const cod = String(r[c.cod] ?? '').trim();
      const nombre = c.nom >= 0 ? titulo(r[c.nom]) : '';
      if (!cod || !nombre) return;
      const dias = {};
      diasCol.forEach(([k, f]) => { const v = norm(r[k]); if (v) dias[f] = v; });
      personas.push({
        fila: ci + i + 2, id: cod, nombre, estado: norm(r[c.est]).startsWith('CES') ? 'Cesado' : 'Activo', cargo: cargoHSE(r[c.cargo]),
        contratoFin: c.contrato >= 0 ? leerFecha(r[c.contrato]).valor || null : null, departamento: titulo(c.dep >= 0 ? r[c.dep] : ''),
        especialidad: titulo(c.esp >= 0 ? r[c.esp] : ''), categoria: titulo(c.cat >= 0 ? r[c.cat] : ''),
        homoCodigos: homoCols.filter(([k]) => norm(r[k])).map(([, h]) => h), dias,
      });
    });
    const codigos = new Set();
    personas.forEach((p) => { Object.values(p.dias).forEach((v) => { if (!ESTANDAR[v]) codigos.add(v); }); p.homoCodigos.forEach((h) => codigos.add(h)); });
    const fechas = diasCol.map(([, f]) => f);
    return { hoja: hoja.sheet, personas, codigos: [...codigos].sort(), desde: fechas[0], hasta: fechas[fechas.length - 1] };
  }
  return null;
}

// Convierte los días de una persona en rangos con el mismo código
export function rangos(dias, mapa) {
  const out = [];
  Object.keys(dias).sort().forEach((f) => {
    const cod = ESTANDAR[dias[f]] || mapa[dias[f]];
    if (!cod) return;
    const ult = out[out.length - 1];
    if (ult && ult.codigo === cod && mas(ult.hasta, 1) === f) ult.hasta = f;
    else out.push({ codigo: cod, desde: f, hasta: f });
  });
  return out;
}
