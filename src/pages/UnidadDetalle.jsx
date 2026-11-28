import { useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { ArrowLeft, Plus, CalendarClock, Wrench, CheckCircle2, Users } from 'lucide-react';
import { useStore, can, acreditacion, fmtFecha } from '../store.jsx';
import { Card, PageHeader, Stat, Progress, Badge, Empty } from '../components/ui.jsx';
import { estadoHallazgo, hoyIso } from '../lib/sgsst.js';
import { TablaParadas, NuevaParada, categoriaDe, CATEGORIAS_PARADA } from './Paradas.jsx';

export default function UnidadDetalle({ sedeId }) {
  const params = useParams();
  const { db, user, scopeUnits, visibleUnits, setUnidadFiltro } = useStore();
  // Si se elige una sede en el selector de arriba, la página muestra esa sede
  const elegida = visibleUnits.length === 1 ? visibleUnits[0] : null;
  const id = sedeId || params.id;
  const [estado, setEstado] = useState('todas');
  const [cat, setCat] = useState('');
  const [nueva, setNueva] = useState(false);
  const u = db.unidades.find((x) => x.id === id);
  if (!sedeId && elegida && elegida !== params.id) return <Navigate to={`/unidades/${elegida}`} replace />;
  if (!u || !scopeUnits.includes(id)) return <Navigate to="/unidades" replace />;

  const hoy = hoyIso();
  const todas = db.paradas.filter((p) => p.unidad === id).sort((a, b) => b.inicio.localeCompare(a.inicio));
  const enCurso = todas.filter((p) => p.estado === 'En curso');
  const proximas = todas.filter((p) => p.estado === 'Planificada').sort((a, b) => a.inicio.localeCompare(b.inicio));
  const cerradas = todas.filter((p) => p.estado === 'Cerrada');
  const lista = todas.filter((p) => (estado === 'todas' || p.estado === estado) && (!cat || categoriaDe(p) === cat));
  const pers = db.personal.filter((p) => p.unidad === id);
  const bloq = pers.filter((p) => acreditacion(p) === 'bloqueado').length;
  const hzAbiertos = db.hallazgos.filter((h) => h.sede === id && estadoHallazgo(h, hoy) !== 'Cerrado').length;
  const eventos = db.incidentes.filter((e) => e.unidad === id && e.fecha.startsWith('2026')).length;

  return (
    <>
      {scopeUnits.length > 1 && <Link to="/unidades" className="back" onClick={() => setUnidadFiltro('todas')}><ArrowLeft size={16} /> Todas las sedes</Link>}
      <PageHeader title={u.nombre} subtitle={`${u.titular} · ${u.planta} · ${u.region}`}
        actions={can(user, 'parada.crear') && <button className="btn btn-primary" onClick={() => setNueva(true)}><Plus size={16} /> Planificar parada o proyecto</button>} />

      <div className="stats">
        <Stat label="Paradas en curso" value={enCurso.length} hint={enCurso.length ? `Avance promedio ${Math.round(enCurso.reduce((s, p) => s + p.avance, 0) / enCurso.length)}%` : 'Ninguna en ejecución'} tone={enCurso.length ? 'warn' : ''} />
        <Stat label="Planificadas" value={proximas.length} hint={proximas[0] ? `Próxima: ${fmtFecha(proximas[0].inicio)}` : 'Sin programación'} />
        <Stat label="Cerradas en el año" value={cerradas.length} tone="ok" />
        <Stat label="Personal de la sede" value={pers.length} hint={`${bloq} bloqueados para ingresar`} tone={bloq ? 'warn' : 'ok'} />
        <Stat label="Hallazgos abiertos" value={hzAbiertos} hint={`${eventos} eventos en el año`} tone={hzAbiertos ? 'warn' : 'ok'} />
      </div>

      {enCurso.length > 0 && (
        <div className="ud-curso">
          {enCurso.map((p) => (
            <Link key={p.id} to={`/paradas/${p.id}`} className="ud-curso-card">
              <span className="ud-tag"><Wrench size={13} /> En curso · {categoriaDe(p)}</span>
              <strong>{p.id} · {p.equipo}</strong>
              <span className="muted small">{p.tipo} · hasta {fmtFecha(p.fin)} · {p.cuadrilla?.length || 0} en cuadrilla</span>
              <Progress value={p.avance} /><span className="small muted">{p.avance}% de avance</span>
            </Link>
          ))}
        </div>
      )}

      <Card title="Paradas (PDP) y proyectos de la sede">
        <div className="toolbar" style={{ marginTop: 0 }}>
          <div className="tabs" style={{ margin: 0 }}>
            {['todas', 'En curso', 'Planificada', 'Cerrada'].map((t) => (
              <button key={t} className={estado === t ? 'active' : ''} onClick={() => setEstado(t)}>
                {t === 'todas' ? 'Todas' : t} <span className="muted">{t === 'todas' ? todas.length : todas.filter((p) => p.estado === t).length}</span>
              </button>
            ))}
          </div>
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Tipo"><option value="">Todos los tipos</option>{CATEGORIAS_PARADA.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        {todas.length === 0
          ? <Empty>Esta sede aún no tiene paradas ni proyectos registrados.</Empty>
          : <TablaParadas lista={lista} mostrarUnidad={false} />}
      </Card>

      <div className="grid-2">
        <Card title="Datos de la sede">
          <dl className="dl">
            <dt>Titular</dt><dd>{u.titular}</dd>
            <dt>Planta</dt><dd>{u.planta}</dd>
            <dt>Región</dt><dd>{u.region}</dd>
            <dt>Formato de reporte diario</dt><dd><code>{u.formato}</code></dd>
            <dt>Estándares cargados</dt><dd>{u.estandares}</dd>
            <dt>Contacto SSO del titular</dt><dd>{u.contacto}</dd>
          </dl>
        </Card>
        <Card title="Próximas paradas">
          {proximas.length === 0 && <Empty>Sin paradas planificadas.</Empty>}
          {proximas.slice(0, 5).map((p) => (
            <Link key={p.id} to={`/paradas/${p.id}`} className="row-link">
              <CalendarClock size={16} className="muted" />
              <div className="grow"><strong>{p.equipo}</strong><span className="muted small">{p.tipo} · {fmtFecha(p.inicio)} – {fmtFecha(p.fin)}</span></div>
              <Badge>Planificada</Badge>
            </Link>
          ))}
          <div className="ud-links">
            <Link to="/personal" className="link"><Users size={14} /> Personal y acreditación</Link>
            <Link to="/inspecciones" className="link"><CheckCircle2 size={14} /> Inspecciones</Link>
          </div>
        </Card>
      </div>

      {nueva && <NuevaParada unidad={id} onClose={() => setNueva(false)} />}
    </>
  );
}
