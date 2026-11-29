// Lectura del archivo «Análisis de inspecciones internas» (formato de DIMARZA) para importar hallazgos.
// Función pura: recibe las filas de la hoja y devuelve hallazgos listos + errores/advertencias por fila.
import { ACTOS, CONDICIONES } from '../data/catalogos.js';
import { BUENAS_PRACTICAS } from '../data/racs.js';
// También lee el «Registro de reporte de actos y condiciones (RACS)»

const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toUpperCase();

const COLUMNAS = {
  fecha: (h) => h === 'FECHA',
  realizadaPor: (h) => h.startsWith('REALIZADA POR'),
  ubicacion: (h) => h === 'UBICACION' || h.startsWith('UBICACION (UNIDAD'),
  area: (h) => h.startsWith('UBICACION DETALLADA') || h === 'LUGAR ESPECIFICO',
  descripcion: (h) => h.startsWith('DESCRIPCION DEL HALLAZGO') || h === 'DESCRIPCION' || h.startsWith('DESCRIPCION DE LA OBSERVACION'),
  riesgo: (h) => h.startsWith('NIVEL DE RIESGO') || h === 'RIESGO' || h.startsWith('TIPO DE RIESGO ('),
  accion: (h) => h.startsWith('CONCLUSIONES') || h.startsWith('PLAN DE ACCION'),
  responsable: (h) => h === 'RESPONSABLE' || h.startsWith('RESPONSABLE DE LA ACCION'),
  plazo: (h) => h.startsWith('FECHA DE PLAZO') || h === 'PLAZO',
  cierre: (h) => h === 'FECHA DE CIERRE',
  avance: (h) => h.startsWith('% DE AVANCE') || h === 'AVANCE',
  status: (h) => h === 'STATUS' || h === 'ESTADO' || h.startsWith('ESTADO DE LA ACCION'),
  clasificacion: (h) => h === 'CLASIFICACION' || h.startsWith('TIPO DE RACS'),
  subtipo: (h) => h === 'TIPO' || h === 'TIPO DE CAUSA',
  zona: (h) => h.startsWith('ZONA'),
  turno: (h) => h.startsWith('TURNO'),
  riesgoCritico: (h) => h === 'TIPO DE RIESGO CRITICO',
  observado: (h) => h === 'NOMBRE DEL OBSERVADO',
  cargoObservado: (h) => h === 'CARGO DEL OBSERVADO',
  supervisor: (h) => h.startsWith('SUPERVISOR O JEFATURA'),
  reportante: (h) => h === 'NOMBRE DEL REPORTANTE',
  cargoReportante: (h) => h === 'CARGO DEL REPORTANTE',
  accionInmediata: (h) => h === 'DESCRIPCION DE LA ACCION',
  tipoAccion: (h) => h.startsWith('TIPO DE ACCION'),
  verificacion: (h) => h.startsWith('VERIFICACION HSE'),
  tipoInspeccion: (h) => h.startsWith('TIPO DE INSPECCION'),
};

export function encontrarHoja(hojas) {
  for (const h of hojas) {
    const i = h.data.findIndex((r) => r.some((c) => norm(c).startsWith('DESCRIPCION DEL HALLAZGO')) && r.some((c) => norm(c).startsWith('NIVEL DE')));
    if (i >= 0) return { hoja: h.sheet, filaCabecera: i, data: h.data, formato: 'analisis' };
    const j = h.data.findIndex((r) => r.some((c) => norm(c).startsWith('DESCRIPCION DE LA OBSERVACION')) && r.some((c) => norm(c).startsWith('TIPO DE RACS')));
    if (j >= 0) return { hoja: h.sheet, filaCabecera: j, data: h.data, formato: 'racs' };
  }
  return null;
}

// Fechas: acepta celdas de fecha y textos dd/mm/aaaa (corrige «//»); marca años fuera de rango
export function leerFecha(v, anioRef) {
  if (v == null || v === '') return { valor: null };
  let d = null;
  if (v instanceof Date) d = v;
  else if (typeof v === 'number') d = new Date(Math.round((v - 25569) * 86400000));
  else {
    const t = String(v).trim().replace(/\/+/g, '/').replace(/-/g, '/');
    const m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
    const m2 = t.match(/^(\d{1,2})\/(\d{2})(\d{4})$/); // 02/032026
    if (m) d = new Date(Date.UTC(Number(m[3].length === 2 ? '20' + m[3] : m[3]), Number(m[2]) - 1, Number(m[1])));
    else if (m2) d = new Date(Date.UTC(Number(m2[3]), Number(m2[2]) - 1, Number(m2[1])));
    else if (/^\d{4}\/\d{2}\/\d{2}/.test(t)) d = new Date(t.slice(0, 10).replace(/\//g, '-') + 'T00:00:00Z');
    if (d && (typeof v === 'string')) return { valor: isNaN(d) ? null : d.toISOString().slice(0, 10), corregida: String(v) };
  }
  if (!d || isNaN(d)) return { valor: null, invalida: String(v) };
  const iso = d.toISOString().slice(0, 10);
  const y = d.getUTCFullYear();
  return { valor: iso, sospechosa: anioRef && (y < anioRef - 1 || y > anioRef + 1) ? iso : null };
}

const buscarCatalogo = (txt, lista) => {
  const n = norm(txt).replace(/[.]/g, '');
  if (!n) return null;
  return lista.find((x) => norm(x).replace(/[.]/g, '') === n) || lista.find((x) => norm(x).startsWith(n.slice(0, 18)) || n.startsWith(norm(x).slice(0, 18))) || null;
};

const RIESGO = { ALTO: 'Alto', MEDIO: 'Medio', BAJO: 'Bajo' };

// sedes: [{ id, nombre }] · mapa: ubicación del archivo (normalizada) -> id de sede elegido por el usuario
const ZONA = (t) => (t.includes('TASK') ? 'Mina Task Force' : t.includes('PDP') ? 'Mina PDP' : t.includes('OFICINA') || t.includes('AREQUIPA') ? 'Oficina' : t.includes('TALLER') ? 'Taller' : '');
const CRITICO = (t) => {
  const m = { ALTURA: 'Altura', CALIENTE: 'Trabajo en caliente', CONFINADO: 'Espacio confinado', BLOQUEO: 'Bloqueo y etiquetado', IZAJE: 'Izaje', TRANSPORTE: 'Transporte', MOVIMIENTO: 'Equipo en movimiento', MATPEL: 'MATPEL', DERRUMBE: 'Derrumbe' };
  const k = Object.keys(m).find((x) => t.includes(x));
  return k ? m[k] : '';
};

export function interpretarFilas({ data, filaCabecera, formato = 'analisis' }, { sedes, mapa = {}, anioRef }) {
  const racs = formato === 'racs';
  const cab = data[filaCabecera].map((c) => norm(c));
  const col = {};
  Object.entries(COLUMNAS).forEach(([k, fn]) => { const i = cab.findIndex((h) => h && fn(h)); if (i >= 0) col[k] = i; });
  const faltan = (racs ? ['fecha', 'ubicacion', 'descripcion', 'clasificacion'] : ['fecha', 'ubicacion', 'descripcion', 'riesgo']).filter((k) => col[k] == null);
  const ubicaciones = new Set();
  const noReconocidas = new Set();
  const filas = [];
  data.slice(filaCabecera + 1).forEach((r, i) => {
    const v = (k) => (col[k] == null ? null : r[col[k]]);
    const desc = String(v('descripcion') ?? '').trim();
    if (!desc || norm(desc).startsWith('DESCRIPCION')) return;
    const errores = []; const avisos = [];
    const fecha = leerFecha(v('fecha'), anioRef);
    const plazo = leerFecha(v(racs ? 'cierre' : 'plazo'), anioRef);
    if (!fecha.valor) errores.push(`Fecha inválida: «${fecha.invalida ?? 'vacía'}»`);
    if (fecha.corregida) avisos.push(`Fecha «${fecha.corregida}» leída como ${fecha.valor}`);
    if (fecha.sospechosa) errores.push(`Año de la fecha fuera de rango (${fecha.sospechosa})`);
    if (plazo.corregida) avisos.push(`Plazo «${plazo.corregida}» leído como ${plazo.valor}`);
    if (plazo.sospechosa) avisos.push(`Año del plazo fuera de rango (${plazo.sospechosa}); revísalo`);
    if (!plazo.valor && !racs) avisos.push('Sin fecha de plazo');
    if (fecha.valor && plazo.valor && plazo.valor < fecha.valor) avisos.push(racs ? 'La fecha de cierre es anterior a la del reporte' : 'El plazo es anterior a la fecha del hallazgo');
    const ubic = norm(v('ubicacion'));
    ubicaciones.add(ubic);
    const sedeAuto = sedes.find((s) => norm(s.nombre) === ubic || norm(s.nombre).endsWith(ubic.replace(/^TALLER /, 'TALLER 0')) || (ubic.match(/TALLER 0?(\d)/) && s.id === `T${ubic.match(/TALLER 0?(\d)/)[1]}`));
    if (!sedeAuto && ubic) noReconocidas.add(ubic);
    const sede = mapa[ubic] || sedeAuto?.id || null;
    if (!sede) errores.push(`Ubicación «${v('ubicacion') ?? ''}» sin sede asignada`);
    const clasTxt = norm(v('clasificacion'));
    const clasificacion = clasTxt.startsWith('BUENA') ? 'Buena práctica' : clasTxt.startsWith('ACTO') || clasTxt.startsWith('AMBAS') ? 'Acto' : 'Condición';
    if (clasTxt.startsWith('AMBAS')) avisos.push('Reportado como «acto y condición»: se registra como acto');
    const bp = clasificacion === 'Buena práctica';
    const riesgo = bp ? 'Bajo' : RIESGO[norm(v('riesgo'))] || (racs ? 'Medio' : null);
    if (!riesgo) errores.push(`Nivel de riesgo «${v('riesgo') ?? ''}» no reconocido`);
    if (racs && !bp && !RIESGO[norm(v('riesgo'))]) avisos.push('Sin tipo de riesgo: se registra como medio');
    const subtipo = bp ? (buscarCatalogo(v('subtipo'), BUENAS_PRACTICAS) || String(v('subtipo') ?? '').trim() || BUENAS_PRACTICAS[0])
      : buscarCatalogo(v('subtipo'), clasificacion === 'Acto' ? ACTOS : CONDICIONES) || (String(v('subtipo') ?? '').trim() || (clasificacion === 'Acto' ? ACTOS[18] : CONDICIONES[0]));
    let avance = Number(v('avance'));
    avance = isNaN(avance) ? 0 : avance <= 1 ? Math.round(avance * 100) : Math.round(avance);
    const st = norm(v('status'));
    if (st === 'CERRADO' || st === 'CERRADA' || bp) avance = 100;
    else if (racs) avance = st === 'EN PROCESO' ? 50 : 0;
    const obs = String(v('observado') ?? '').trim();
    const rep = String(v('reportante') ?? '').trim();
    const tipoTxt = norm(v('tipoInspeccion'));
    filas.push({
      fila: filaCabecera + 2 + i, errores, avisos,
      h: {
        fecha: fecha.valor, sede, area: String(v('area') ?? '').trim() && norm(v('area')) !== ubic ? String(v('area')).trim() : '',
        tipoInspeccion: tipoTxt.startsWith('INOPINADA') ? 'Inopinada' : tipoTxt.includes('GERENC') ? 'Gerencial' : tipoTxt.includes('COMITE') ? 'Comité SST' : 'Planeada',
        inspector: String(v('realizadaPor') ?? '').trim() || rep,
        clasificacion, subtipo, descripcion: desc, riesgo,
        accion: String(v('accion') ?? '').trim() || (racs ? String(v('accionInmediata') ?? '').trim() : ''), responsable: String(v('responsable') ?? '').trim(),
        plazo: plazo.valor || (racs && fecha.valor ? new Date(Date.parse(fecha.valor) + 7 * 86400000).toISOString().slice(0, 10) : fecha.valor), avance,
        fechaCierre: avance >= 100 ? (plazo.valor && fecha.valor && plazo.valor >= fecha.valor ? plazo.valor : fecha.valor) : null,
        evidencia: avance >= 100 && !bp ? `Importado del ${racs ? 'registro RACS' : 'archivo de análisis'}` : null,
        zona: ZONA(norm(v('zona'))), turno: norm(v('turno')).startsWith('NOCHE') ? 'Noche' : 'Día',
        riesgoCritico: CRITICO(norm(v('riesgoCritico'))),
        observado: obs && obs !== '-' ? { nombre: obs, cargo: String(v('cargoObservado') ?? '').trim().replace(/^-$/, '') } : null,
        reportante: rep ? { nombre: rep, cargo: String(v('cargoReportante') ?? '').trim() } : null,
        supervisor: String(v('supervisor') ?? '').trim(), accionInmediata: String(v('accionInmediata') ?? '').trim(),
        tipoAccion: bp ? '' : norm(v('tipoAccion')).startsWith('PREV') ? 'Preventiva' : 'Correctiva',
        verificacionHSE: norm(v('verificacion')) === 'SI' || bp,
      },
    });
  });
  return { faltan, filas, ubicaciones: [...ubicaciones].filter(Boolean), noReconocidas: [...noReconocidas] };
}
