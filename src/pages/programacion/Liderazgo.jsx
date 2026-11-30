import { useState } from 'react';
import { Plus, Settings2, Info } from 'lucide-react';
import { useStore, fmtFecha, hoy, nextId } from '../../store.jsx';
import { Card, Modal, Field, Badge, Stat, Empty } from '../../components/ui.jsx';
import { ROLES } from '../../data/seed.js';
import { ACTIVIDADES_LID, PERIODOS, plantillaDeRol, cuotasDePlantilla } from '../../data/liderazgo.js';
import { valoracion } from '../../lib/sgsst.js';
import { CODIGOS } from '../../data/equipo.js';

const pad = (n) => String(n).padStart(2, '0');
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];

// Meses que abarca el periodo de una cuota, para el mes consultado
function mesesDelPeriodo(periodo, m) {
  if (periodo === 'Bimestral') { const i = m - (m % 2); return [i, i + 1]; }
  if (periodo === 'Trimestral') { const i = m - (m % 3); return [i, i + 1, i + 2]; }
  return [m];
}
const tono = (p) => (p >= 1 ? 'ok' : p >= 0.7 ? 'warn' : 'bad');

export default function Liderazgo({ y, m }) {
  const { db, user, update } = useStore();
  const [reg, setReg] = useState(null);
  const [cuotas, setCuotas] = useState(null);
  const editor = ['gerente', 'lider', 'analista'].includes(user.rol);
  const lid = db.liderazgo || { cuotas: {}, registros: [] };
  const personas = db.usuarios.filter((u) => u.activo !== false && lid.cuotas[u.id]);

  // Días programados en el mes (de la programación de líderes); si no tiene, 22 días hábiles
  const diasProgramados = (pid) => {
    const ini = `${y}-${pad(m + 1)}-01`;
    const fin = `${y}-${pad(m + 1)}-${pad(new Date(Date.UTC(y, m + 1, 0)).getUTCDate())}`;
    let dias = 0;
    const ids = (db.equipo || []).filter((e) => e.usuarioId === pid).map((e) => e.id);
    (db.programacion || []).filter((a) => ids.includes(a.personaId) && !CODIGOS[a.codigo] && a.desde <= fin && a.hasta >= ini).forEach((a) => {
      const d1 = a.desde < ini ? ini : a.desde; const d2 = a.hasta > fin ? fin : a.hasta;
      dias += Math.round((Date.parse(d2) - Date.parse(d1)) / 86400000) + 1;
    });
    return Math.min(dias, 31) || 22;
  };
  const ejecutado = (u, actId, meses) => {
    const enMeses = (f) => Number(f.slice(0, 4)) === y && meses.includes(Number(f.slice(5, 7)) - 1);
    let n = lid.registros.filter((x) => x.personaId === u.id && x.actId === actId && enMeses(x.fecha)).reduce((s, x) => s + (x.cantidad || 1), 0);
    if (actId === 'racs') n += db.hallazgos.filter((h) => (h.reportante?.nombre === u.nombre || h.inspector === u.nombre) && enMeses(h.fecha)).length;
    return n;
  };
  const celda = (u, a) => {
    const c = lid.cuotas[u.id]?.[a.id];
    if (!c || !c.cuota) return null;
    const meses = mesesDelPeriodo(c.periodo, m);
    const meta = c.periodo === 'Diario' ? c.cuota * diasProgramados(u.id) : c.cuota;
    const ej = ejecutado(u, a.id, meses);
    return { meta, ej, p: meta ? ej / meta : 1, periodo: c.periodo };
  };
  const filas = personas.map((u) => {
    const celdas = ACTIVIDADES_LID.map((a) => celda(u, a));
    const validas = celdas.filter(Boolean);
    const cumplimiento = validas.length ? validas.reduce((s, c) => s + Math.min(1, c.p), 0) / validas.length : 0;
    return { u, celdas, cumplimiento };
  });
  const prom = filas.length ? filas.reduce((s, f) => s + f.cumplimiento, 0) / filas.length : 0;
  const porAct = ACTIVIDADES_LID.map((a, i) => {
    const cs = filas.map((f) => f.celdas[i]).filter(Boolean);
    return { a, p: cs.length ? cs.reduce((s, c) => s + Math.min(1, c.p), 0) / cs.length : null };
  }).filter((x) => x.p != null).sort((p1, p2) => p1.p - p2.p);

  const guardarReg = (f) => {
    update((d) => { d.liderazgo.registros.push({ ...f, cantidad: Number(f.cantidad) || 1, id: nextId(d.liderazgo.registros, 'LV') }); },
      `Liderazgo: ${ACTIVIDADES_LID.find((a) => a.id === f.actId).corto} × ${f.cantidad} registrado para ${db.usuarios.find((u) => u.id === f.personaId)?.nombre}`);
    setReg(null);
  };
  const guardarCuotas = (pid, c) => {
    update((d) => { d.liderazgo.cuotas[pid] = c; }, `Cuotas de liderazgo actualizadas: ${db.usuarios.find((u) => u.id === pid)?.nombre}`);
    setCuotas(null);
  };
  const nuevoReg = (personaId, actId) => setReg({ personaId: personaId || (lid.cuotas[user.id] ? user.id : personas[0]?.id), actId: actId || 'vfl', fecha: hoy().slice(0, 7) === `${y}-${pad(m + 1)}` ? hoy() : `${y}-${pad(m + 1)}-15`, cantidad: 1, nota: '' });

  return (
    <>
      <div className="stats">
        <Stat label={`Cumplimiento promedio · ${MESES[m]}`} value={`${Math.round(prom * 100)}%`} tone={tono(prom)} hint={valoracion(prom * 100).nombre} />
        <Stat label="Líderes al 90 % o más" value={`${filas.filter((f) => f.cumplimiento >= 0.9).length} de ${filas.length}`} />
        <Stat label="Actividad más atrasada" value={porAct[0] ? `${Math.round(porAct[0].p * 100)}%` : '—'} hint={porAct[0]?.a.nombre} tone={porAct[0] ? tono(porAct[0].p) : ''} />
        <Stat label="Registros del mes" value={lid.registros.filter((x) => x.fecha.startsWith(`${y}-${pad(m + 1)}`)).reduce((s, x) => s + (x.cantidad || 1), 0)} hint="Sin contar los RACS, que se cuentan solos" />
      </div>
      <div className="toolbar">
        <span className="muted small grow"><Info size={13} /> Cada celda muestra lo ejecutado frente a la cuota del periodo. Las charlas diarias se miden contra los días que la persona está programada en el calendario; las cuotas bimestrales y trimestrales se miden en su bimestre o trimestre. Los RACS se cuentan solos desde los reportes que registra cada persona.</span>
        {editor && <button className="btn btn-primary" onClick={() => nuevoReg()}><Plus size={16} /> Registrar actividad</button>}
      </div>
      <Card>
        {filas.length === 0 ? <Empty>No hay líderes con cuotas definidas.</Empty> : (
          <div className="table-wrap">
            <table className="table compact lid-table">
              <thead><tr><th>Responsable</th>{ACTIVIDADES_LID.map((a) => <th key={a.id} className="center" title={a.nombre}>{a.corto}</th>)}<th className="center">Cumplimiento</th></tr></thead>
              <tbody>
                {filas.map(({ u, celdas, cumplimiento }) => (
                  <tr key={u.id}>
                    <td><strong>{u.nombre}</strong><div className="muted small">{ROLES[u.rol].nombre}</div>{editor && <button className="link-btn small" onClick={() => setCuotas({ u, c: JSON.parse(JSON.stringify(lid.cuotas[u.id])) })}><Settings2 size={11} /> Cuotas</button>}</td>
                    {celdas.map((c, i) => (
                      <td key={i} className="center">
                        {c ? (
                          <button className={`lid-c ${tono(c.p)}`} disabled={!editor || ACTIVIDADES_LID[i].auto} onClick={() => nuevoReg(u.id, ACTIVIDADES_LID[i].id)} title={`${ACTIVIDADES_LID[i].nombre} · cuota ${c.periodo.toLowerCase()}`}>
                            <strong>{c.ej}</strong>/{c.meta}
                            <i style={{ width: `${Math.min(100, c.p * 100)}%` }} />
                            {c.periodo !== 'Mensual' && <em>{c.periodo === 'Diario' ? 'diario' : c.periodo === 'Bimestral' ? 'bim.' : 'trim.'}</em>}
                          </button>
                        ) : <span className="muted">—</span>}
                      </td>
                    ))}
                    <td className="center"><Badge tone={valoracion(cumplimiento * 100).tono}>{Math.round(cumplimiento * 100)}%</Badge><div className="muted small">{valoracion(cumplimiento * 100).nombre}</div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Card title={`Últimos registros de ${MESES[m]}`}>
        {lid.registros.filter((x) => x.fecha.startsWith(`${y}-${pad(m + 1)}`)).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 12).map((x) => (
          <div key={x.id} className="row-link static">
            <div className="grow"><strong>{ACTIVIDADES_LID.find((a) => a.id === x.actId)?.nombre} × {x.cantidad}</strong><span className="muted small">{db.usuarios.find((u) => u.id === x.personaId)?.nombre} · {fmtFecha(x.fecha)}{x.nota ? ` · ${x.nota}` : ''}</span></div>
          </div>
        ))}
        {!lid.registros.some((x) => x.fecha.startsWith(`${y}-${pad(m + 1)}`)) && <Empty>Sin registros este mes.</Empty>}
      </Card>

      {reg && (
        <Modal title="Registrar actividad de liderazgo" onClose={() => setReg(null)}
          footer={<><button className="btn" onClick={() => setReg(null)}>Cancelar</button><button className="btn btn-primary" disabled={!reg.personaId || Number(reg.cantidad) < 1} onClick={() => guardarReg(reg)}>Guardar</button></>}>
          <Field label="Responsable"><select value={reg.personaId} onChange={(e) => setReg({ ...reg, personaId: e.target.value })}>{personas.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</select></Field>
          <Field label="Actividad"><select value={reg.actId} onChange={(e) => setReg({ ...reg, actId: e.target.value })}>{ACTIVIDADES_LID.filter((a) => !a.auto).map((a) => <option key={a.id} value={a.id}>{a.nombre}</option>)}</select></Field>
          <div className="form-2">
            <Field label="Fecha"><input type="date" value={reg.fecha} max={hoy()} onChange={(e) => setReg({ ...reg, fecha: e.target.value })} /></Field>
            <Field label="Cantidad"><input type="number" min="1" value={reg.cantidad} onChange={(e) => setReg({ ...reg, cantidad: e.target.value })} /></Field>
          </div>
          <Field label="Nota (opcional)"><input value={reg.nota} onChange={(e) => setReg({ ...reg, nota: e.target.value })} placeholder="Ej.: VFL en zona de izaje del Taller 04" /></Field>
          <p className="muted small">Los RACS no se registran aquí: se cuentan solos desde Inspecciones → Hallazgos.</p>
        </Modal>
      )}
      {cuotas && (
        <Modal wide title={`Cuotas de liderazgo · ${cuotas.u.nombre}`} onClose={() => setCuotas(null)}
          footer={<>
            <button className="btn" onClick={() => setCuotas({ ...cuotas, c: cuotasDePlantilla(plantillaDeRol(cuotas.u.rol)) })}>Usar cuotas de su puesto</button>
            <span className="grow" />
            <button className="btn" onClick={() => setCuotas(null)}>Cancelar</button>
            <button className="btn btn-primary" onClick={() => guardarCuotas(cuotas.u.id, cuotas.c)}>Guardar</button>
          </>}>
          <table className="table compact">
            <thead><tr><th>Actividad</th><th style={{ width: 90 }}>Cuota</th><th style={{ width: 150 }}>Periodo</th></tr></thead>
            <tbody>
              {ACTIVIDADES_LID.map((a) => {
                const c = cuotas.c[a.id] || { cuota: 0, periodo: 'Mensual' };
                const set = (v) => setCuotas({ ...cuotas, c: { ...cuotas.c, [a.id]: { ...c, ...v } } });
                return (
                  <tr key={a.id}>
                    <td>{a.nombre}</td>
                    <td><input type="number" min="0" value={c.cuota} onChange={(e) => set({ cuota: Math.max(0, Number(e.target.value)) })} /></td>
                    <td><select value={c.periodo} onChange={(e) => set({ periodo: e.target.value })}>{PERIODOS.map((p) => <option key={p}>{p}</option>)}</select></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="muted small">Cuota 0 = la actividad no aplica a esta persona.</p>
        </Modal>
      )}
    </>
  );
}
