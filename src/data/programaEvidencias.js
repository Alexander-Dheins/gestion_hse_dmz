// Registros de ejecución del programa anual de inspecciones: documento de referencia de cada actividad,
// quién la ejecutó, resultado, observaciones y evidencias guardadas en el repositorio.
// Los nombres son ficticios.

export const SEDE_NOMBRE = { T1: 'Taller 01', T2: 'Taller 02', T4: 'Taller 04', RESP: 'Gerencias', CSST: 'Comité SST' };
export const RESULTADOS = ['Conforme', 'Con observaciones', 'No conforme'];

// Documento de referencia (formato y procedimiento) por tipo de inspección
const DOCS = [
  ['extintor', 'Formato de inspección de extintores', 'Extintores revisados'],
  ['camilla', 'Formato de inspección de estación de emergencia', 'Estaciones revisadas'],
  ['botiqu', 'Formato de inspección de botiquines', 'Botiquines revisados'],
  ['antiderrame', 'Formato de inspección de kit antiderrames', 'Kits revisados'],
  ['luces', 'Formato de inspección de luces de emergencia', 'Luces probadas'],
  ['lavaojos', 'Formato de inspección de lavaojos y duchas', 'Lavaojos probados'],
  ['oficina', 'Formato de inspección de oficinas', 'Ambientes revisados'],
  ['almac', 'Formato de inspección de almacenes', 'Racks y zonas revisadas'],
  ['fabricaci', 'Formato de inspección de áreas de trabajo', 'Zonas revisadas'],
  ['higi', 'Formato de inspección de servicios higiénicos', 'Servicios revisados'],
  ['químic', 'Formato de inspección de productos químicos (hojas SDS)', 'Productos verificados'],
  ['señaliz', 'Formato de inspección de señalización', 'Señales verificadas'],
  ['eléctric', 'Formato de inspección de herramientas eléctricas', 'Herramientas revisadas'],
  ['soldadura', 'Formato de inspección de equipos de soldadura y oxicorte', 'Equipos revisados'],
  ['izaje', 'Formato de inspección de equipos de izaje', 'Equipos y accesorios revisados'],
  ['vehícul', 'Check list pre-uso de vehículos', 'Check list consolidados'],
  ['gerencial', 'Formato de inspección gerencial', 'Áreas recorridas'],
  ['comité', 'Formato de inspección del Comité SST', 'Áreas recorridas'],
];
const PERSONAS = {
  'Brigadista de sede': ['Renzo Chávez', 'Lidia Paucar', 'Óscar Mena'],
  'Jefe de transporte': ['Walter Rivas'],
  'Supervisor de taller': ['Iván Coaquira', 'Tatiana Flores', 'Edwin Lazo'],
  'Electricista de sede': ['Marco Huallpa', 'Sergio Tapia'],
  'Analista HSE': ['Diego Salas'],
  'Jefe de almacén': ['Paola Gutiérrez', 'Hugo Benítez'],
  'Rigger certificado': ['Freddy Condori'],
  'Gerencia general': ['Gerente general'],
  'Gerencia HSE': ['Carla Mendoza'],
  'Gerencia de operaciones': ['Gerente de operaciones'],
  'Miembros del Comité SST': ['Comité SST (3 miembros)'],
};
const OBS = [
  'Un equipo con la tarjeta de inspección vencida; se renovó en el momento.',
  'Se encontró material obstruyendo el acceso; se coordinó el orden con el área.',
  'Señal deteriorada por exposición al sol; se pidió su reemplazo.',
  'Falta registro de la inspección anterior en el tablero del área.',
  'Un elemento requiere mantenimiento; se generó el hallazgo para su atención.',
];

function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
const pad = (n) => String(n).padStart(2, '0');

export function documentoDe(a, i) {
  const n = a.nombre.toLowerCase();
  const d = DOCS.find(([k]) => n.includes(k)) || ['', `Formato de ${a.nombre.toLowerCase()}`, 'Puntos revisados'];
  const k = DOCS.indexOf(d);
  return { codigo: `DMZ-SSO-F-${String(30 + (k >= 0 ? k : 20 + i)).padStart(3, '0')}`, nombre: d[1], version: 2 + (i % 3), procedimiento: 'DMZ-SSO-P-012 · Procedimiento de inspecciones planeadas', unidad: d[2] };
}

// Carpeta del repositorio donde van las evidencias de una sede del programa
function carpetaPrograma(db, s) {
  const byId = Object.fromEntries(db.carpetas.map((c) => [c.id, c]));
  const nueva = (id, nombre, parentId) => { if (!byId[id]) { const c = { id, nombre, parentId, acl: null, usuarios: {}, unidad: null }; db.carpetas.push(c); byId[id] = c; } return id; };
  const raiz = db.carpetas.find((c) => c.unidad === s && !byId[c.parentId]?.unidad);
  if (raiz) {
    const insp = db.carpetas.find((c) => c.parentId === raiz.id && c.nombre === 'Inspecciones y hallazgos') || byId[nueva(`${raiz.id}-insp`, 'Inspecciones y hallazgos', raiz.id)];
    return nueva(`pinsp-${s}`, `Programa anual de inspecciones ${db.programaInsp.anio}`, insp.id);
  }
  return nueva('pinsp-gen', `Programa anual de inspecciones ${db.programaInsp.anio}`, db.carpetas.some((c) => c.id === 'f01') ? 'f01' : 'root');
}

export const nombreRegistro = (a, s, m) => `${a.id} · ${SEDE_NOMBRE[s] || s} · ${MESES_L[m]}`;
const MESES_L = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];

// Subcarpeta de un registro (actividad, sede y mes)
export function carpetaRegistro(d, a, s, m) {
  const padre = carpetaPrograma(d, s);
  const nombre = nombreRegistro(a, s, m);
  let sub = d.carpetas.find((c) => c.parentId === padre && c.nombre === nombre);
  if (!sub) { sub = { id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nombre, parentId: padre, acl: null, usuarios: {}, unidad: null }; d.carpetas.push(sub); }
  return sub.id;
}

export function completarProgramaInsp(db, mesActual) {
  const prog = db.programaInsp;
  if (!prog || prog.evidV1) return;
  const r = rng(404);
  const anio = prog.anio;
  db.vinculos = db.vinculos || {};
  let k = 0;
  prog.actividades.forEach((a, i) => {
    a.documento = a.documento || documentoDe(a, i);
    a.registros = a.registros || {};
    a.sedes.forEach((s) => {
      db.vinculos[`programaInsp@${s}`] = db.vinculos[`programaInsp@${s}`] || carpetaPrograma(db, s);
      a.registros[s] = a.registros[s] || {};
      a.ejec[s].forEach((e, m) => {
        if (!e) return;
        const dias = new Date(Date.UTC(anio, m + 1, 0)).getUTCDate();
        const dia = Math.min(m === mesActual ? Math.min(new Date().getDate(), dias) : dias, 3 + Math.floor(r() * 22));
        const personas = PERSONAS[a.inspector] || [a.inspector];
        const total = 4 + Math.floor(r() * 14);
        const x = r();
        const resultado = x < 0.62 ? 'Conforme' : x < 0.93 ? 'Con observaciones' : 'No conforme';
        const obs = resultado === 'Conforme' ? '' : OBS[Math.floor(r() * OBS.length)];
        const reg = {
          fecha: `${anio}-${pad(m + 1)}-${pad(dia)}`, ejecutor: personas[Math.floor(r() * personas.length)], revisados: total,
          observados: resultado === 'Conforme' ? 0 : 1 + Math.floor(r() * 2), resultado, observaciones: obs, adjuntos: [],
        };
        // Evidencias digitales en los meses recientes; antes, archivo físico
        if (m >= mesActual - 3) {
          const folderId = carpetaRegistro(db, a, s, m);
          const base = `${a.documento.codigo} ${a.nombre.replace('Inspección de ', '').replace('Inspección ', '')} - ${SEDE_NOMBRE[s]} - ${MESES_L[m]}`;
          const arch = [{ nombre: `${base}.png`, demo: 'registro', kb: 180 + Math.floor(r() * 300) }, { nombre: `Foto 1 - ${SEDE_NOMBRE[s]} ${MESES_L[m].toLowerCase()}.png`, demo: 'foto', kb: 900 + Math.floor(r() * 1500) }];
          if (resultado !== 'Conforme') arch.push({ nombre: `Foto 2 - observación ${SEDE_NOMBRE[s]}.png`, demo: 'foto-obs', kb: 800 + Math.floor(r() * 1200) });
          arch.forEach((f) => {
            const id = `PE${(k++).toString(36)}${i}${s}${m}`;
            db.archivos.push({ id, nombre: f.nombre, kb: f.kb, tipo: 'image/png', autor: 'u6', actualizado: reg.fecha, version: 1, folderId, origen: { seccion: 'programaInsp', ref: nombreRegistro(a, s, m) }, demo: { tipo: f.demo, actividad: a.nombre, documento: a.documento.codigo, sede: SEDE_NOMBRE[s], mes: `${MESES_L[m]} ${anio}`, fecha: reg.fecha, ejecutor: reg.ejecutor, resultado, revisados: total, observados: reg.observados, unidad: a.documento.unidad } });
            reg.adjuntos.push(id);
          });
        } else reg.fisico = true;
        a.registros[s][m] = reg;
      });
    });
  });
  prog.evidV1 = true;
}

// Estado de una actividad en una sede y mes
export function estadoCelda(a, s, m, mesActual) {
  const p = a.plan[s]?.[m]; const e = a.ejec[s]?.[m];
  if (e) return p ? { tipo: 'ok', nombre: 'Ejecutada', tono: 'ok' } : { tipo: 'extra', nombre: 'Ejecutada sin programar', tono: 'info' };
  if (!p) return { tipo: 'vacio', nombre: 'No programada', tono: 'muted' };
  if (m < mesActual) return { tipo: 'falta', nombre: 'No ejecutada', tono: 'bad' };
  return { tipo: 'pend', nombre: m === mesActual ? 'Pendiente este mes' : 'Programada', tono: 'warn' };
}
