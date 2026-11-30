import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Copy, MessageSquare } from 'lucide-react';
import { useStore, nombreUnidad, fmtFecha, hoy } from '../../store.jsx';
import { Card, Badge, Empty } from '../../components/ui.jsx';
import { lunesDe } from '../../data/equipo.js';
import { mas, colorSede } from './comun.js';
import { asignadosParada } from './Roster.jsx';

// Reporte de los lunes: por operación, servicios en ejecución o programados de la semana,
// pendientes urgentes y comentarios de la gerencia HSE.
export default function Reporte() {
  const { db, user, visibleUnits, update } = useStore();
  const h = hoy();
  const [lunes, setLunes] = useState(lunesDe(h));
  const [txt, setTxt] = useState({});
  const dom = mas(lunes, 6);
  const rep = db.reporteSemanal || {};
  const semana = rep[lunes] || {};
  const anterior = rep[mas(lunes, -7)] || {};
  const editor = ['gerente', 'lider', 'analista', 'supervisor'].includes(user.rol);
  const gerencia = user.rol === 'gerente';
  const nombreEq = (pid) => (db.equipo || []).find((e) => e.id === pid)?.nombre || pid;

  const sedes = visibleUnits.filter((s) => semana[s] || db.paradas.some((p) => p.unidad === s && (p.movilizacion || p.inicio) <= mas(dom, 7) && p.fin >= lunes));
  const servicios = (s) => db.paradas.filter((p) => p.unidad === s && (p.movilizacion || p.inicio) <= mas(dom, 7) && p.fin >= lunes).sort((a, b) => a.inicio.localeCompare(b.inicio));
  const enSite = (s) => new Set((db.programacion || []).filter((a) => a.codigo === s && a.desde <= dom && a.hasta >= lunes).map((a) => a.personaId));
  const ipercDe = (p) => [...(db.iperc || []), ...(db.ipercContinuo || [])].filter((x) => x.paradaId === p.id).length;

  const agregar = (s, campo) => {
    const k = `${s}-${campo}`; const v = (txt[k] || '').trim();
    if (!v) return;
    update((d) => {
      d.reporteSemanal = d.reporteSemanal || {};
      const w = (d.reporteSemanal[lunes] = d.reporteSemanal[lunes] || {});
      w[s] = w[s] || { pendientes: [], feedback: [] };
      w[s][campo].push(v);
    }, `Reporte semanal ${fmtFecha(lunes)} · ${nombreUnidad(db, s)}: ${campo === 'feedback' ? 'comentario de gerencia' : 'pendiente'} agregado`);
    setTxt({ ...txt, [k]: '' });
  };
  const quitar = (s, campo, i) => update((d) => { d.reporteSemanal[lunes][s][campo].splice(i, 1); });
  const copiar = (s) => update((d) => {
    const w = (d.reporteSemanal[lunes] = d.reporteSemanal[lunes] || {});
    w[s] = w[s] || { pendientes: [], feedback: [] };
    (anterior[s]?.pendientes || []).forEach((p) => { if (!w[s].pendientes.includes(p)) w[s].pendientes.push(p); });
  }, `Reporte semanal ${fmtFecha(lunes)} · ${nombreUnidad(db, s)}: pendientes copiados de la semana anterior`);

  return (
    <>
      <div className="toolbar">
        <div className="cal-nav">
          <button className="icon-btn" onClick={() => setLunes(mas(lunes, -7))} aria-label="Semana anterior"><ChevronLeft size={18} /></button>
          <strong>Semana del {fmtFecha(lunes)} al {fmtFecha(dom)}</strong>
          <button className="icon-btn" onClick={() => setLunes(mas(lunes, 7))} aria-label="Semana siguiente"><ChevronRight size={18} /></button>
          <button className="btn btn-sm" onClick={() => setLunes(lunesDe(h))}>Esta semana</button>
        </div>
        <span className="muted small">Cada lunes, el responsable de cada operación reporta sus servicios, pendientes urgentes y la gerencia HSE deja sus indicaciones.</span>
      </div>
      {sedes.length === 0 && <Card><Empty>No hay servicios ni reportes en las sedes elegidas para esta semana.</Empty></Card>}
      <div className="rp-grid">
        {sedes.map((s) => {
          const sv = servicios(s);
          const w = semana[s] || { pendientes: [], feedback: [] };
          const ant = (anterior[s]?.pendientes || []).filter((x) => !(semana[s]?.pendientes || []).includes(x));
          const resp = (db.equipo || []).find((e) => e.sedeBase === s && ['Supervisor líder HSE', 'Jefe HSE'].includes(e.cargo));
          return (
            <Card key={s} className="rp-card" title={<span className="rp-tit"><i style={{ background: colorSede(db, s) }} />{nombreUnidad(db, s)}</span>}
              actions={<span className="muted small">{resp ? `Responsable: ${resp.nombre} · ` : ''}{enSite(s).size} del equipo HSE en site esta semana</span>}>
              <h4 className="rp-h">Servicios en ejecución o programados</h4>
              {sv.length === 0 ? <p className="muted small">Sin servicios esta semana.</p> : (
                <table className="table compact">
                  <thead><tr><th>Actividad</th><th>Fechas</th><th>Personal</th><th>Sup. HSE</th><th>Plan HSE</th></tr></thead>
                  <tbody>
                    {sv.map((p) => {
                      const as = [...new Set(asignadosParada(db, p).map((x) => x.personaId))];
                      const ip = ipercDe(p);
                      return (
                        <tr key={p.id}>
                          <td><strong>{p.equipo}</strong><div className="muted small">{p.tipo} · {p.inicio <= dom && p.fin >= lunes ? 'en ejecución' : 'programado'}</div></td>
                          <td className="nowrap small">{fmtFecha(p.inicio).slice(0, 5)} – {fmtFecha(p.fin).slice(0, 5)}</td>
                          <td>{p.personal}</td>
                          <td title={as.map(nombreEq).join(', ')}><Badge tone={as.length >= (p.cuotaHSE || 1) ? 'ok' : 'bad'}>{as.length}/{p.cuotaHSE}</Badge></td>
                          <td>{ip ? <Badge tone="ok">{ip} IPERC</Badge> : <Badge tone="warn">Pendiente</Badge>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
              <h4 className="rp-h">Pendientes urgentes {ant.length > 0 && editor && <button className="btn btn-sm btn-ghost" onClick={() => copiar(s)} title="Traer los pendientes de la semana anterior"><Copy size={13} /> Traer de la semana anterior ({ant.length})</button>}</h4>
              {w.pendientes.length === 0 && <p className="muted small">Sin pendientes registrados.</p>}
              <ul className="rp-lista">{w.pendientes.map((p, i) => <li key={i}><span>{p}</span>{editor && <button className="icon-btn" onClick={() => quitar(s, 'pendientes', i)} aria-label="Quitar"><X size={13} /></button>}</li>)}</ul>
              {editor && <div className="rp-add"><input value={txt[`${s}-pendientes`] || ''} placeholder="Agregar pendiente urgente" onChange={(e) => setTxt({ ...txt, [`${s}-pendientes`]: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && agregar(s, 'pendientes')} /><button className="btn btn-sm" onClick={() => agregar(s, 'pendientes')}><Plus size={14} /></button></div>}
              <h4 className="rp-h"><MessageSquare size={13} /> Indicaciones de la gerencia HSE</h4>
              {w.feedback.length === 0 && <p className="muted small">Sin indicaciones.</p>}
              <ul className="rp-lista fb">{w.feedback.map((p, i) => <li key={i}><span>{p}</span>{gerencia && <button className="icon-btn" onClick={() => quitar(s, 'feedback', i)} aria-label="Quitar"><X size={13} /></button>}</li>)}</ul>
              {gerencia && <div className="rp-add"><input value={txt[`${s}-feedback`] || ''} placeholder="Agregar indicación de gerencia" onChange={(e) => setTxt({ ...txt, [`${s}-feedback`]: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && agregar(s, 'feedback')} /><button className="btn btn-sm" onClick={() => agregar(s, 'feedback')}><Plus size={14} /></button></div>}
            </Card>
          );
        })}
      </div>
    </>
  );
}
