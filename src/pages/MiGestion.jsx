import { Link } from 'react-router-dom';
import { ChevronRight, ClipboardCheck, ListChecks, FileWarning, PackageCheck, AlertTriangle, Users, CalendarDays, CalendarCheck } from 'lucide-react';
import { useStore, nombreUnidad, fmtFecha, hoy } from '../store.jsx';
import { Card, PageHeader, Badge, Empty } from '../components/ui.jsx';
import { MESES, MES_ACTUAL } from '../data/seed3.js';
import { CODIGOS } from '../data/equipo.js';
import { SEDE_NOMBRE } from '../data/programaEvidencias.js';
import { ROLES } from '../data/seed.js';

// Bandeja de trabajo «Mi gestión» (documento TABLERO 2): lo pendiente de cada usuario en un solo lugar,
// para no tener que entrar módulo por módulo.
const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

function Bandeja({ icon: Icon, titulo, to, items, vacio, total }) {
  return (
    <Card className="mg-card" title={<span className="mg-tit"><Icon size={16} /> {titulo} <Badge tone={items.some((i) => i.tono === 'bad') ? 'bad' : items.length ? 'warn' : 'ok'}>{total ?? items.length}</Badge></span>}
      actions={<Link to={to} className="ver-mas">Ir al módulo <ChevronRight size={14} /></Link>}>
      {items.length === 0 ? <Empty>{vacio}</Empty> : (
        <div className="mg-lista">
          {items.slice(0, 6).map((i) => (
            <Link key={i.id} to={i.to || to} className={`mg-item ${i.tono || ''}`}>
              <div className="grow"><strong>{i.titulo}</strong><span className="muted small">{i.detalle}</span></div>
              {i.etiqueta && <Badge tone={i.tono || 'muted'}>{i.etiqueta}</Badge>}
            </Link>
          ))}
          {items.length > 6 && <Link to={to} className="muted small mg-mas">y {items.length - 6} más…</Link>}
        </div>
      )}
    </Card>
  );
}

export default function MiGestion() {
  const { db, user, inScope, visibleUnits } = useStore();
  const h = hoy();
  const mio = (nombre) => nombre && user.nombre && nombre.toLowerCase().includes(user.nombre.split(' ')[0].toLowerCase()) && nombre.toLowerCase().includes((user.nombre.split(' ')[1] || '').toLowerCase());
  const plazo = (f) => { const d = dias(h, f); return d < 0 ? { tono: 'bad', etiqueta: `Vencido hace ${-d} d` } : d <= 7 ? { tono: 'warn', etiqueta: d === 0 ? 'Vence hoy' : `Vence en ${d} d` } : { tono: '', etiqueta: fmtFecha(f) }; };
  const orden = (a, b) => (a.fecha || '').localeCompare(b.fecha || '');

  // Hallazgos y reportes abiertos
  const hz = db.hallazgos.filter((x) => inScope(x.sede) && x.clasificacion !== 'Buena práctica' && !x.fechaCierre && x.avance < 100)
    .map((x) => ({ id: x.id, fecha: x.plazo, titulo: x.descripcion, detalle: `${x.id} · ${nombreUnidad(db, x.sede)} · ${x.clasificacion} · riesgo ${x.riesgo} · responsable ${x.responsable || '—'}${mio(x.responsable) ? ' (tú)' : ''}`, to: '/inspecciones', ...plazo(x.plazo), mio: mio(x.responsable) }))
    .sort((a, b) => (b.mio - a.mio) || orden(a, b));
  // Planes de acción
  const pl = db.planes.filter((p) => inScope(p.unidad) && p.estado !== 'Cerrado' && p.estado !== 'Cerrada')
    .map((p) => ({ id: p.id, fecha: p.vence, titulo: p.descripcion, detalle: `${p.id} · ${nombreUnidad(db, p.unidad)} · origen ${p.origen}${p.responsable === user.id ? ' · a tu cargo' : ''}`, to: '/planes', ...plazo(p.vence), mio: p.responsable === user.id }))
    .sort((a, b) => (b.mio - a.mio) || orden(a, b));
  // Acciones de SAC
  const sac = db.noConformidades.filter((n) => inScope(n.sede)).flatMap((n) => (n.acciones || []).filter((a) => (a.avance ?? 0) < 100).map((a, i) => ({ id: `${n.id}-${i}`, fecha: a.plazo, titulo: a.accion, detalle: `${n.id} · ${nombreUnidad(db, n.sede)} · responsable ${a.responsable}`, to: '/no-conformidades', ...plazo(a.plazo) }))).sort(orden);
  // Programa anual de inspecciones del mes
  const prog = db.programaInsp;
  const progSedes = prog ? (visibleUnits.length === db.unidades.length ? null : visibleUnits) : [];
  const insp = prog ? prog.actividades.flatMap((a) => a.sedes.filter((s) => (!progSedes || progSedes.includes(s) || !['T1', 'T2', 'T4'].includes(s)) && a.plan[s]?.[MES_ACTUAL] && !a.ejec[s]?.[MES_ACTUAL])
    .map((s) => ({ id: `${a.id}-${s}`, titulo: a.nombre, detalle: `${SEDE_NOMBRE[s] || s} · ${a.frecuencia} · responsable ${a.inspector}`, to: `/inspecciones/programa/${a.id}?mes=${MES_ACTUAL}&sede=${s}`, tono: 'warn', etiqueta: 'Pendiente' }))) : [];
  // Eventos en investigación
  const ev = db.incidentes.filter((e) => inScope(e.unidad) && /investig/i.test(e.estado)).map((e) => ({ id: e.id, fecha: e.fecha, titulo: e.descripcion, detalle: `${e.id} · ${nombreUnidad(db, e.unidad)} · ${e.tipo} · ${fmtFecha(e.fecha)}`, to: '/incidentes', tono: dias(e.fecha, h) > 10 ? 'bad' : 'warn', etiqueta: `${dias(e.fecha, h)} d en investigación` }));
  // Requerimientos abiertos
  const rq = (db.rqs || []).filter((r) => inScope(r.sede) && r.estado !== 'Atendido').sort((a, b) => ['Crítica', 'Alta', 'Media'].indexOf(a.prioridad) - ['Crítica', 'Alta', 'Media'].indexOf(b.prioridad))
    .map((r) => ({ id: r.id, titulo: r.descripcion, detalle: `${r.id} · ${nombreUnidad(db, r.sede)} · ${r.estado} · desde ${fmtFecha(r.fecha)}`, to: '/requerimientos?vista=rqs', tono: r.prioridad === 'Crítica' ? 'bad' : r.prioridad === 'Alta' ? 'warn' : '', etiqueta: r.prioridad }));
  // Acreditaciones por vencer del personal
  const acr = db.personal.filter((p) => inScope(p.unidad)).flatMap((p) => [['EMO', p.emoVence], ['SCTR', p.sctrVence], ['Inducción', p.induccionVence]]
    .filter(([, f]) => f && dias(h, f) <= 30).map(([k, f]) => ({ id: `${p.id}-${k}`, fecha: f, titulo: `${p.nombre} · ${k}`, detalle: `${p.cargo} · ${nombreUnidad(db, p.unidad)}`, to: '/personal', ...plazo(f) }))).sort(orden);
  // Mi programación (roster)
  const yo = (db.equipo || []).find((e) => e.usuarioId === user.id);
  const prox = yo ? (db.programacion || []).filter((a) => a.personaId === yo.id && a.hasta >= h).sort((a, b) => a.desde.localeCompare(b.desde)).slice(0, 4) : [];

  const urgentes = [...hz, ...pl, ...sac, ...acr].filter((i) => i.tono === 'bad').length;
  const saludo = Number(new Date().getHours()) < 12 ? 'Buenos días' : Number(new Date().getHours()) < 19 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <>
      <PageHeader title={`${saludo}, ${user.nombre.split(' ')[0]}`} subtitle={`Mi gestión · lo que tienes pendiente hoy ${fmtFecha(h)} como ${ROLES[user.rol]?.nombre || user.rol}${user.unidad ? ` en ${nombreUnidad(db, user.unidad)}` : ''}, sin entrar a cada módulo.`} />
      <div className="mg-resumen">
        <div className={urgentes ? 'bad' : 'ok'}><strong>{urgentes}</strong><span>vencidos</span></div>
        <div><strong>{hz.length}</strong><span>hallazgos abiertos</span></div>
        <div><strong>{pl.length + sac.length}</strong><span>acciones por cerrar</span></div>
        <div><strong>{insp.length}</strong><span>inspecciones del programa en {MESES[MES_ACTUAL].toLowerCase()}</span></div>
        <div><strong>{ev.length}</strong><span>eventos en investigación</span></div>
      </div>
      {prox.length > 0 && (
        <Card title={<span className="mg-tit"><CalendarDays size={16} /> Mi programación</span>} actions={<Link to="/programacion" className="ver-mas">Ver roster <ChevronRight size={14} /></Link>}>
          <div className="mg-prog">
            {prox.map((a) => <div key={a.id} className={a.desde <= h ? 'hoy' : ''}><strong>{CODIGOS[a.codigo]?.nombre || nombreUnidad(db, a.codigo)}</strong><span className="muted small">{fmtFecha(a.desde)} al {fmtFecha(a.hasta)}{a.funcion ? ` · ${a.funcion}` : ''}</span></div>)}
          </div>
        </Card>
      )}
      <div className="mg-grid">
        <Bandeja icon={ClipboardCheck} titulo="Hallazgos y reportes abiertos" to="/inspecciones" items={hz} vacio="No hay hallazgos abiertos en tu ámbito." />
        <Bandeja icon={ListChecks} titulo="Planes de acción" to="/planes" items={pl} vacio="No hay planes de acción pendientes." />
        <Bandeja icon={CalendarCheck} titulo={`Programa de inspecciones · ${MESES[MES_ACTUAL]}`} to="/inspecciones?tab=programa" items={insp} vacio="Todas las inspecciones del mes están ejecutadas." />
        <Bandeja icon={FileWarning} titulo="Acciones de no conformidades (SAC)" to="/no-conformidades" items={sac} vacio="No hay acciones de SAC pendientes." />
        <Bandeja icon={AlertTriangle} titulo="Eventos en investigación" to="/incidentes" items={ev} vacio="No hay eventos pendientes de investigación." />
        <Bandeja icon={PackageCheck} titulo="Requerimientos abiertos" to="/requerimientos?vista=rqs" items={rq} vacio="No hay requerimientos abiertos." />
        <Bandeja icon={Users} titulo="Acreditaciones por vencer (30 días)" to="/personal" items={acr} vacio="No hay acreditaciones por vencer." />
      </div>
    </>
  );
}
