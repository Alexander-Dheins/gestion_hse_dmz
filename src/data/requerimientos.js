// Requerimientos del área de seguridad para cada parada: encabezados (tareas) con sus requerimientos (subtareas)
export const ESTADOS_REQ = ['Pendiente', 'Solicitado', 'Aprobado', 'En compra', 'Entregado', 'Cancelado'];
export const COLOR_REQ = { Pendiente: '#98a2b3', Solicitado: '#5b9bd5', Aprobado: '#257de0', 'En compra': '#f2a600', Entregado: '#15803d', Cancelado: '#d9534f' };
export const PRIORIDADES = ['Alta', 'Media', 'Baja'];

const PLANTILLA = [
  ['Cuidado del personal', [
    ['Solicitud de cascos con barbiquejo', 25, 'und', 'Almacén'], ['Compra de guantes dieléctricos clase 0', 8, 'pares', 'Logística'],
    ['Lentes de seguridad claros y oscuros', 40, 'und', 'Almacén'], ['Arnés de cuerpo entero con línea de vida', 10, 'und', 'Logística'], ['Protector auditivo tipo copa', 20, 'und', 'Almacén'],
  ]],
  ['Bloqueo y señalización', [
    ['Candados LOTO personales', 30, 'und', 'Logística'], ['Tarjetas de bloqueo "No operar"', 50, 'und', 'Almacén'], ['Conos, cinta y malla de demarcación', 1, 'kit', 'Almacén'],
  ]],
  ['Respuesta a emergencias', [
    ['Extintores PQS 12 kg recargados', 6, 'und', 'Servicios generales'], ['Botiquín de primeros auxilios completo', 2, 'und', 'Almacén'], ['Camilla rígida con inmovilizadores', 1, 'und', 'Logística'],
  ]],
  ['Monitoreo y control', [
    ['Detector multigas calibrado', 2, 'und', 'Mantenimiento'], ['Calibración de sonómetro', 1, 'servicio', 'Laboratorio'],
  ]],
  ['Documentación HSE', [
    ['IPERC de la parada aprobado', 1, 'doc', 'Líder HSE'], ['Plan de izaje crítico firmado', 1, 'doc', 'Supervisor HSE'], ['Charla de inicio y difusión del plan', 1, 'reunión', 'Líder HSE'],
  ]],
];

const iso = (d) => d.toISOString().slice(0, 10);
const mas = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

export function buildRequerimientos(db, hoyIso = new Date().toISOString().slice(0, 10)) {
  const r = rng(77);
  const out = [];
  let k = 1;
  const id = () => `RQ-${String(k++).padStart(4, '0')}`;
  const paradas = db.paradas.filter((p) => p.fin >= mas(hoyIso, -10)).sort((a, b) => a.inicio.localeCompare(b.inicio));
  paradas.forEach((p) => {
    const grupos = PLANTILLA.filter((_, i) => i < 3 || r() < 0.75);
    grupos.forEach(([cat, items]) => {
      const gid = id();
      out.push({ id: gid, parentId: null, paradaId: p.id, sede: p.unidad, nombre: cat, responsable: '', cantidad: null, unidadMedida: '', inicio: null, fin: null, estado: null, prioridad: 'Media', nota: '', historial: [] });
      items.filter(() => r() < 0.85).forEach(([nombre, cant, um, resp]) => {
        const inicio = mas(p.inicio, -(14 + Math.floor(r() * 10)));
        const fin = mas(p.inicio, -(1 + Math.floor(r() * 4)));
        // Estado según cuánto avanzó el tiempo del requerimiento
        const avance = (Date.parse(hoyIso) - Date.parse(inicio)) / (Date.parse(fin) - Date.parse(inicio) || 1);
        let nivel = avance < 0 ? 0 : avance < 0.25 ? 1 : avance < 0.5 ? 2 : avance < 0.9 ? 3 : 4;
        if (nivel === 4 && r() < 0.18) nivel = 3; // algunos se atrasan
        if (nivel > 0 && r() < 0.12) nivel -= 1;
        const estado = ESTADOS_REQ[nivel];
        const historial = [];
        for (let n = 1; n <= nivel; n++) {
          const f = mas(inicio, Math.round(((Date.parse(fin) - Date.parse(inicio)) / 86400000) * (n / 4.2)));
          historial.push({ fecha: f > hoyIso ? hoyIso : f, estado: ESTADOS_REQ[n], por: n <= 1 ? 'u4' : 'u5' });
        }
        out.push({ id: id(), parentId: gid, paradaId: p.id, sede: p.unidad, nombre, responsable: resp, cantidad: cant, unidadMedida: um, inicio, fin, estado, prioridad: /dieléctricos|Arnés|Extintores|multigas|izaje/i.test(nombre) ? 'Alta' : r() < 0.5 ? 'Media' : 'Baja', nota: '', historial });
      });
    });
  });
  return out;
}
