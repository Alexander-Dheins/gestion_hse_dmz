// Reporte de actos y condiciones (RACS): catálogos y datos de demo agregados a los hallazgos
export const RIESGOS_CRITICOS = ['Altura', 'Trabajo en caliente', 'Espacio confinado', 'Bloqueo y etiquetado', 'Izaje', 'Transporte', 'Equipo en movimiento', 'MATPEL', 'Derrumbe'];
export const ZONAS = ['Mina PDP', 'Mina Task Force', 'Taller', 'Oficina'];
export const TURNOS = ['Día', 'Noche'];
export const TIPOS_ACCION = ['Correctiva', 'Preventiva'];
export const BUENAS_PRACTICAS = ['Orden y limpieza', 'Demarcación de zona de trabajo', 'Demarcación de área de izaje', 'Uso correcto de EPP', 'Detuvo una tarea insegura (stop work)', 'Reporte oportuno de peligro', 'Inspección preuso completa', 'Liderazgo en charla de seguridad'];
export const esBP = (h) => h.clasificacion === 'Buena práctica';

const CARGOS_OBS = ['Mecánico', 'Ayudante mecánico', 'Soldador', 'Electricista', 'Oficial armador', 'Rigger', 'Conductor', 'Almacenero', 'Líder mecánico'];
const NOMBRES = ['Miguel Q.', 'José H.', 'Iván R.', 'Heber M.', 'Yerson C.', 'Cliber Y.', 'Luis B.', 'Mario C.', 'Rubén T.', 'Edwin P.', 'Saúl V.', 'Óscar L.'];
const CRITICO_POR_TIPO = [
  [/caliente|soldad|amolad|chispa|incendio|inflamable/i, 'Trabajo en caliente'], [/altura|andamio|baranda|arn[eé]s|escalera/i, 'Altura'],
  [/izaje|grúa|grua|eslinga|carga suspendida/i, 'Izaje'], [/bloqueo|energ|loto|candado/i, 'Bloqueo y etiquetado'],
  [/químic|quimic|matpel|pintura|solvente|derrame/i, 'MATPEL'], [/veh[ií]culo|conduc|velocidad|tr[aá]nsito/i, 'Transporte'],
  [/confinad/i, 'Espacio confinado'], [/muro|derrumbe|talud|grieta/i, 'Derrumbe'], [/equipo en movimiento|partes m[oó]viles|guarda/i, 'Equipo en movimiento'],
];
const ACCIONES_INM = ['Se detuvo la tarea y se corrigió en el momento.', 'Se retiró al personal de la zona y se demarcó el área.', 'Se brindó retroalimentación al trabajador.', 'Se coordinó con el supervisor para corregir la condición.', 'Se colocó señalización provisional.'];

function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

// Completa los hallazgos existentes con los campos RACS y agrega buenas prácticas (una sola vez)
export function completarRacs(db) {
  if (db.racsV1) return db;
  const r = rng(91);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const tipoSede = (s) => db.unidades.find((u) => u.id === s)?.tipo;
  const staff = db.usuarios.filter((u) => u.rol !== 'trabajador');
  db.hallazgos.forEach((h) => {
    if (h.zona) return;
    const texto = `${h.subtipo} ${h.descripcion}`;
    const critico = CRITICO_POR_TIPO.find(([re]) => re.test(texto))?.[1] || (r() < 0.12 ? pick(RIESGOS_CRITICOS) : '');
    h.zona = tipoSede(h.sede) === 'taller' ? (r() < 0.85 ? 'Taller' : 'Oficina') : (r() < 0.7 ? 'Mina PDP' : 'Mina Task Force');
    h.turno = r() < 0.82 ? 'Día' : 'Noche';
    h.riesgoCritico = critico;
    h.observado = h.clasificacion === 'Acto' ? { nombre: pick(NOMBRES), cargo: pick(CARGOS_OBS) } : null;
    // Reporta un usuario del sistema de esa sede (o uno corporativo); así cuenta en su matriz de liderazgo
    const deSede = staff.filter((u) => u.unidad === h.sede);
    const quien = r() < 0.65 ? pick(deSede.length ? deSede : staff) : null;
    h.reportante = quien ? { nombre: quien.nombre, cargo: quien.cargo || '' } : { nombre: h.inspector || '', cargo: 'Monitor HSE' };
    h.supervisor = h.responsable || '';
    h.accionInmediata = r() < 0.8 ? pick(ACCIONES_INM) : '';
    h.tipoAccion = h.clasificacion === 'Acto' ? 'Correctiva' : (r() < 0.6 ? 'Correctiva' : 'Preventiva');
    h.verificacionHSE = h.avance >= 100 && r() < 0.9;
  });
  // Buenas prácticas reportadas (reconocimientos)
  const sedes = [...new Set(db.hallazgos.map((h) => h.sede))];
  const fechas = db.hallazgos.map((h) => h.fecha).sort();
  let n = db.hallazgos.length;
  for (let i = 0; i < 18; i++) {
    const base = db.hallazgos[Math.floor(r() * db.hallazgos.length)];
    const s = pick(sedes);
    n++;
    db.hallazgos.push({
      id: `HZ-2026-${String(n).padStart(3, '0')}`, fecha: fechas[Math.floor(r() * fechas.length)], sede: s, area: base.area,
      tipoInspeccion: 'Planeada', inspector: base.inspector, clasificacion: 'Buena práctica', subtipo: pick(BUENAS_PRACTICAS),
      descripcion: 'Se reconoce la iniciativa del trabajador durante la tarea.', accion: 'Felicitación y difusión en la charla diaria.', riesgo: 'Bajo',
      responsable: base.responsable, plazo: base.fecha, avance: 100, fechaCierre: base.fecha, evidencia: null,
      zona: tipoSede(s) === 'taller' ? 'Taller' : 'Mina PDP', turno: 'Día', riesgoCritico: r() < 0.3 ? 'Izaje' : '',
      observado: { nombre: pick(NOMBRES), cargo: pick(CARGOS_OBS) }, reportante: { nombre: base.inspector, cargo: 'Monitor HSE' },
      supervisor: base.responsable, accionInmediata: 'Se felicitó al trabajador.', tipoAccion: '', verificacionHSE: true,
    });
  }
  db.hallazgos.forEach((h) => { if (h.clasificacion === 'Buena práctica') { h.plazo = h.fecha; h.fechaCierre = h.fecha; } });
  db.racsV1 = true;
  return db;
}
