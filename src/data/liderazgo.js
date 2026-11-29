// Matriz de liderazgo visible: actividades, cuotas por persona y registros de demo
export const ACTIVIDADES_LID = [
  { id: 'insp', nombre: 'Inspecciones programadas / inopinadas', corto: 'Inspecciones' },
  { id: 'racs', nombre: 'Observaciones positivas/negativas (RACS)', corto: 'RACS', auto: true },
  { id: 'vfl', nombre: 'Liderazgo visible (VFL)', corto: 'VFL' },
  { id: 'opt', nombre: 'Observación planeada de tarea (OPT)', corto: 'OPT' },
  { id: 'iperc', nombre: 'Evaluación de calidad IPERC continuo / PETAR', corto: 'IPERC/PETAR' },
  { id: 'control', nombre: 'Identificación de control crítico', corto: 'Control crítico' },
  { id: 'auditoria', nombre: 'Auditorías SIG / HSE', corto: 'Auditorías' },
  { id: 'charla', nombre: 'Charla diaria de pre inicio (tool box)', corto: 'Charla diaria' },
  { id: 'reunion', nombre: 'Reunión de seguridad de más de 30 min', corto: 'Reunión +30′' },
  { id: 'slam', nombre: 'Aplicación / análisis de SLAM', corto: 'SLAM' },
];
export const PERIODOS = ['Diario', 'Mensual', 'Bimestral', 'Trimestral'];

// Cuotas tipo según el puesto (tomadas de la matriz del área)
const PLANTILLAS = {
  gerencia: { insp: [1, 'Trimestral'], racs: [3, 'Mensual'], vfl: [1, 'Mensual'], opt: [1, 'Mensual'], iperc: [2, 'Mensual'], control: [1, 'Mensual'], auditoria: [1, 'Trimestral'], charla: [1, 'Diario'], reunion: [1, 'Mensual'], slam: [2, 'Mensual'] },
  jefatura: { insp: [1, 'Mensual'], racs: [3, 'Mensual'], vfl: [2, 'Mensual'], opt: [1, 'Mensual'], iperc: [2, 'Mensual'], control: [1, 'Mensual'], auditoria: [1, 'Trimestral'], charla: [1, 'Diario'], reunion: [1, 'Mensual'], slam: [2, 'Mensual'] },
  campo: { insp: [1, 'Mensual'], racs: [6, 'Mensual'], vfl: [4, 'Mensual'], opt: [4, 'Mensual'], iperc: [6, 'Mensual'], control: [3, 'Mensual'], auditoria: [1, 'Mensual'], charla: [1, 'Diario'], reunion: [2, 'Mensual'], slam: [4, 'Mensual'] },
  salud: { insp: [1, 'Mensual'], racs: [2, 'Mensual'], vfl: [2, 'Mensual'], opt: [1, 'Mensual'], iperc: [0, 'Mensual'], control: [0, 'Mensual'], auditoria: [1, 'Trimestral'], charla: [1, 'Diario'], reunion: [1, 'Mensual'], slam: [0, 'Mensual'] },
};
export const plantillaDeRol = (rol) => ({ gerente: 'gerencia', analista: 'jefatura', asistente: 'jefatura', medico: 'salud' }[rol] || 'campo');
export const cuotasDePlantilla = (k) => Object.fromEntries(Object.entries(PLANTILLAS[k]).map(([a, [cuota, periodo]]) => [a, { cuota, periodo }]));

function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

export function buildLiderazgo(db) {
  const r = rng(33);
  const personas = db.usuarios.filter((u) => u.rol !== 'trabajador');
  const cuotas = Object.fromEntries(personas.map((u) => [u.id, cuotasDePlantilla(plantillaDeRol(u.rol))]));
  const registros = [];
  let k = 1;
  const hoy = new Date();
  for (let m = 6; m <= hoy.getMonth(); m++) {
    personas.forEach((u, iu) => {
      const constancia = 0.55 + ((iu * 37) % 50) / 100; // cada líder cumple distinto
      ACTIVIDADES_LID.filter((a) => !a.auto).forEach((a) => {
        const { cuota, periodo } = cuotas[u.id][a.id];
        if (!cuota) return;
        const base = periodo === 'Diario' ? cuota * 22 : periodo === 'Mensual' ? cuota : (periodo === 'Bimestral' ? (m % 2 === 1 ? cuota : 0) : (m % 3 === 2 ? cuota : 0));
        const parcial = m === hoy.getMonth() ? Math.min(1, hoy.getDate() / 30) : 1;
        const cant = Math.round(base * parcial * (constancia + r() * 0.45));
        if (cant > 0) {
          const dia = Math.min(28, 5 + Math.floor(r() * 20));
          registros.push({ id: `LV-${String(k++).padStart(4, '0')}`, personaId: u.id, actId: a.id, fecha: `2026-${String(m + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`, cantidad: cant, sede: u.unidad || null, nota: '' });
        }
      });
    });
  }
  return { cuotas, registros };
}
