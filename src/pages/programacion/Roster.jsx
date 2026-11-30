import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, Search, AlertTriangle, Trash2, Wrench, Moon, Users } from 'lucide-react';
import { useStore, nombreUnidad, fmtFecha, hoy, nextId } from '../../store.jsx';
import { Card, Modal, Field, Stat, Badge, Empty } from '../../components/ui.jsx';
import { CODIGOS, FUNCIONES_ROSTER } from '../../data/equipo.js';
import { pad, mas, diasEntre, dow, norm, colorSede, sedeCorta, etiquetaCodigo, esTaller, GRUPOS, grupoDe, diasContrato } from './comun.js';

const DS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

// Supervisores HSE asignados a una parada (por parada o por sede y fechas)
export function asignadosParada(db, p) {
  const a = p.movilizacion || p.inicio;
  return (db.programacion || []).filter((x) => x.paradaId === p.id || (!x.paradaId && x.codigo === p.unidad && x.funcion === 'Supervisor HSE de servicio' && x.desde <= p.fin && x.hasta >= a));
}

export default function Roster({ y, m }) {
  const { db, user, visibleUnits, update } = useStore();
  const h = hoy();
  const editor = ['gerente', 'lider', 'analista'].includes(user.rol);
  const [grupo, setGrupo] = useState('');
  const [q, setQ] = useState('');
  const [cerrados, setCerrados] = useState(() => new Set());
  const [form, setForm] = useState(null);
  const caja = useRef(null);
  const [ancho, setAncho] = useState(1000);
  useEffect(() => {
    if (!caja.current) return undefined;
    const ro = new ResizeObserver(([e]) => setAncho(e.contentRect.width));
    ro.observe(caja.current);
    return () => ro.disconnect();
  }, []);

  const NOMBRE_W = ancho < 700 ? 150 : 280;
  const nDias = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const ini = `${y}-${pad(m + 1)}-01`;
  const fin = `${y}-${pad(m + 1)}-${pad(nDias)}`;
  const dias = Array.from({ length: nDias }, (_, i) => `${y}-${pad(m + 1)}-${pad(i + 1)}`);
  const COL = Math.max(24, Math.floor((ancho - NOMBRE_W - 4) / nDias));
  const anchoDias = nDias * COL;
  const idx = (f) => Math.round((Date.parse(f) - Date.parse(ini)) / 86400000);
  const barra = (desde, hasta) => {
    if (!desde || !hasta || hasta < ini || desde > fin) return null;
    const a = Math.max(0, idx(desde)); const b = Math.min(nDias - 1, idx(hasta));
    return { left: a * COL + 1, width: (b - a + 1) * COL - 2, ci: desde < ini, cd: hasta > fin };
  };
  const hoyX = h >= ini && h <= fin ? idx(h) * COL + COL / 2 : null;

  const equipo = db.equipo || [];
  const roster = db.programacion || [];
  const todas = visibleUnits.length === db.unidades.length;
  const delMes = (pid) => roster.filter((a) => a.personaId === pid && a.desde <= fin && a.hasta >= ini);
  const visible = (e) => {
    const mes = delMes(e.id);
    if (e.estado !== 'Activo' && !mes.length) return false;
    if (grupo && grupoDe(e.cargo) !== grupo) return false;
    if (q && !norm(`${e.nombre} ${e.id} ${e.cargo}`).includes(norm(q))) return false;
    if (todas) return true;
    return visibleUnits.includes(e.sedeBase) || mes.some((a) => visibleUnits.includes(a.codigo));
  };
  const personas = equipo.filter(visible);
  const paradas = db.paradas.filter((p) => visibleUnits.includes(p.unidad) && (p.movilizacion || p.inicio) <= fin && p.fin >= ini).sort((a, b) => a.inicio.localeCompare(b.inicio));

  // Cobertura diaria: supervisores HSE de servicio asignados vs requeridos por las paradas activas ese día
  const cobertura = dias.map((f) => {
    const act = paradas.filter((p) => (p.movilizacion || p.inicio) <= f && p.fin >= f);
    const req = act.reduce((s, p) => s + (p.cuotaHSE || 1), 0);
    const asig = act.reduce((s, p) => s + new Set(asignadosParada(db, p).filter((x) => x.desde <= f && x.hasta >= f).map((x) => x.personaId)).size, 0);
    return { f, req, asig };
  });

  // Hoy
  const enHoy = (e) => roster.find((a) => a.personaId === e.id && a.desde <= h && a.hasta >= h);
  const activos = equipo.filter((e) => e.estado === 'Activo' && (todas || visibleUnits.includes(e.sedeBase) || roster.some((a) => a.personaId === e.id && visibleUnits.includes(a.codigo) && a.desde <= h && a.hasta >= h)));
  const enCampo = activos.filter((e) => { const a = enHoy(e); return a && !CODIGOS[a.codigo]; }).length;
  const enDescanso = activos.filter((e) => { const a = enHoy(e); return a && ['COM', 'DES', 'VAC', 'DM'].includes(a.codigo); }).length;
  const brechas = paradas.filter((p) => p.fin >= h && new Set(asignadosParada(db, p).map((x) => x.personaId)).size < (p.cuotaHSE || 1));
  const porVencer = activos.filter((e) => { const d = diasContrato(e, h); return d != null && d >= 0 && d <= 30; });

  const filas = [];
  GRUPOS.forEach((g) => {
    const ps = personas.filter((e) => grupoDe(e.cargo) === g.id).sort((a, b) => a.nombre.localeCompare(b.nombre));
    if (!ps.length) return;
    filas.push({ tipo: 'grupo', g, n: ps.length });
    if (!cerrados.has(g.id)) ps.forEach((e) => filas.push({ tipo: 'persona', e }));
  });

  const nombreDe = (pid) => equipo.find((e) => e.id === pid)?.nombre || pid;
  const nuevo = (e, f) => {
    if (!editor) return;
    const codigo = e.sedeBase && visibleUnits.includes(e.sedeBase) ? e.sedeBase : (visibleUnits.length === 1 ? visibleUnits[0] : e.homologaciones[0] || visibleUnits[0]);
    setForm({ id: null, personaId: e.id, codigo, funcion: esTaller(db, codigo) ? 'Monitor HSE de taller' : 'Supervisor HSE de servicio', paradaId: null, turno: 'Día', desde: f, hasta: mas(f, 13), nota: '' });
  };
  const clicPista = (e, ev) => {
    const r = ev.currentTarget.getBoundingClientRect();
    const i = Math.min(nDias - 1, Math.max(0, Math.floor((ev.clientX - r.left) / COL)));
    nuevo(e, dias[i]);
  };
  const guardar = (f) => {
    const g = { ...f, funcion: CODIGOS[f.codigo] ? '' : f.funcion, paradaId: CODIGOS[f.codigo] ? null : f.paradaId || null };
    update((d) => {
      if (g.id) Object.assign(d.programacion.find((x) => x.id === g.id), g);
      else d.programacion.push({ ...g, id: nextId(d.programacion, 'RS') });
      if (f.conCompensacion && !CODIGOS[f.codigo]) {
        const n = Math.ceil(diasEntre(f.desde, f.hasta) / 2);
        d.programacion.push({ id: nextId(d.programacion, 'RS'), personaId: f.personaId, codigo: 'COM', funcion: '', turno: 'Día', paradaId: null, desde: mas(f.hasta, 1), hasta: mas(f.hasta, n), nota: '' });
      }
    }, `${g.id ? 'Roster actualizado' : 'Roster registrado'}: ${nombreDe(g.personaId)} · ${etiquetaCodigo(db, g.codigo)} del ${fmtFecha(g.desde)} al ${fmtFecha(g.hasta)}`);
    setForm(null);
  };
  const borrar = (f) => {
    update((d) => { d.programacion = d.programacion.filter((x) => x.id !== f.id); }, `Roster eliminado: ${nombreDe(f.personaId)} · ${etiquetaCodigo(db, f.codigo)} del ${fmtFecha(f.desde)} al ${fmtFecha(f.hasta)}`);
    setForm(null);
  };

  // Leyenda: sedes que aparecen en el mes + códigos
  const codigosMes = [...new Set(personas.flatMap((e) => delMes(e.id).map((a) => a.codigo)))];
  const sedesLey = db.unidades.filter((u) => codigosMes.includes(u.id));

  return (
    <>
      <div className="stats">
        <Stat label="Equipo HSE activo" value={activos.length} hint={`${equipo.filter((e) => e.estado === 'Activo').length} en toda la empresa`} />
        <Stat label="En sede hoy" value={enCampo} hint="En operación, taller u oficina de sede" />
        <Stat label="En descanso hoy" value={enDescanso} hint="Compensación, feriado, vacaciones o descanso médico" />
        <Stat label="Paradas con brecha" value={brechas.length} tone={brechas.length ? 'bad' : 'ok'} hint="Menos supervisores HSE que la cuota" />
        <Stat label="Contratos por vencer" value={porVencer.length} tone={porVencer.length ? 'warn' : ''} hint="En los próximos 30 días" />
      </div>

      <div className="toolbar">
        <select value={grupo} onChange={(e) => setGrupo(e.target.value)} aria-label="Grupo"><option value="">Todo el equipo</option>{GRUPOS.map((g) => <option key={g.id} value={g.id}>{g.nombre}</option>)}</select>
        <div className="search"><Search size={15} /><input placeholder="Buscar persona o código HSE" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <span className="muted small">{editor ? 'Haz clic en un día vacío para asignar, o en una barra para cambiarla.' : ''}</span>
      </div>

      <Card className="gt-card"><div ref={caja}>
        <div className="gt-ley">
          {sedesLey.map((u) => <span key={u.id}><i style={{ background: colorSede(db, u.id) }} />{sedeCorta(db, u.id)}</span>)}
          {Object.entries(CODIGOS).map(([k, v]) => <span key={k}><i style={{ background: v.color }} />{k} · {v.nombre}</span>)}
          <span><i className="gt-ley-par" />Servicio o parada (tramo claro: movilización)</span>
          <span><i className="rs-ley-venc" />Sin homologación / brecha de cuota</span>
        </div>
        {filas.length === 0 ? <Empty>No hay personas del equipo HSE con estos filtros.</Empty> : (
          <div className="gt">
            <div className="gt-inner" style={{ width: NOMBRE_W + anchoDias }}>
              <div className="gt-row gt-head">
                <div className="gt-name" style={{ width: NOMBRE_W }}>Equipo HSE</div>
                <div className="gt-track" style={{ width: anchoDias }}>
                  {dias.map((f, i) => { const dw = dow(f); return <div key={f} className={`gt-dh ${dw === 0 || dw === 6 ? 'we' : ''} ${f === h ? 'hoy' : ''}`} style={{ left: i * COL, width: COL }}><span>{DS[dw]}</span><strong>{i + 1}</strong></div>; })}
                </div>
              </div>
              <div className="gt-body">
                <div className="gt-overlay" style={{ width: anchoDias, left: NOMBRE_W }}>
                  {dias.map((f, i) => { const dw = dow(f); return dw === 0 || dw === 6 ? <div key={f} className="gt-col we" style={{ left: i * COL, width: COL }} /> : null; })}
                  {hoyX != null && <div className="gt-hoy" style={{ left: hoyX }}><span>Hoy</span></div>}
                </div>
                {filas.map((fl) => {
                  if (fl.tipo === 'grupo') {
                    const ab = !cerrados.has(fl.g.id);
                    return (
                      <div key={fl.g.id} className="gt-row gt-grp rs-grp">
                        <div className="gt-name" style={{ width: NOMBRE_W }}>
                          <button className="gt-tog" onClick={() => setCerrados((s) => { const n = new Set(s); if (n.has(fl.g.id)) n.delete(fl.g.id); else n.add(fl.g.id); return n; })}>{ab ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</button>
                          <strong>{fl.g.nombre}</strong><span className="muted small">{fl.n}</span>
                        </div>
                        <div className="gt-track" style={{ width: anchoDias }} />
                      </div>
                    );
                  }
                  const e = fl.e;
                  const dc = diasContrato(e, h);
                  return (
                    <div key={e.id} className="gt-row rs-row">
                      <div className="gt-name gt-sub rs-name" style={{ width: NOMBRE_W }}>
                        <div className="rs-who">
                          <strong title={e.nombre}>{e.nombre}</strong>
                          <span className="muted small">{e.id} · {e.cargo}{e.categoria ? ` · ${e.categoria}` : ''}</span>
                        </div>
                        {e.estado !== 'Activo' && <Badge tone="muted">Cesado</Badge>}
                        {e.estado === 'Activo' && dc != null && dc <= 30 && <span className={dc < 0 ? 'txt-bad' : 'txt-warn'} title={dc < 0 ? `Contrato vencido el ${fmtFecha(e.contratoFin)}` : `Contrato vence el ${fmtFecha(e.contratoFin)}`}><AlertTriangle size={14} /></span>}
                      </div>
                      <div className={`gt-track ${editor ? 'rs-click' : ''}`} style={{ width: anchoDias }} onClick={(ev) => clicPista(e, ev)}>
                        {delMes(e.id).map((a) => {
                          const b = barra(a.desde, a.hasta);
                          if (!b) return null;
                          const cod = !!CODIGOS[a.codigo];
                          const noHomo = !cod && !esTaller(db, a.codigo) && !e.homologaciones.includes(a.codigo);
                          return (
                            <button key={a.id} className={`gt-bar rs-bar ${cod ? 'cod' : ''} ${b.ci ? 'ci' : ''} ${b.cd ? 'cd' : ''} ${noHomo ? 'venc' : ''}`}
                              style={{ left: b.left, width: b.width, background: colorSede(db, a.codigo) }}
                              onClick={(ev) => { ev.stopPropagation(); if (editor) setForm({ ...a, conCompensacion: false }); }}
                              title={`${e.nombre} · ${etiquetaCodigo(db, a.codigo)}${a.funcion ? ` · ${a.funcion}` : ''}${a.paradaId ? ` · ${a.paradaId}` : ''} · ${fmtFecha(a.desde)} al ${fmtFecha(a.hasta)} (${diasEntre(a.desde, a.hasta)} días)${noHomo ? ' · sin homologación en esta unidad' : ''}${a.nota ? ` · ${a.nota}` : ''}`}>
                              {a.turno === 'Noche' && <Moon size={11} />}<span>{sedeCorta(db, a.codigo)}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {paradas.length > 0 && <>
                  <div className="gt-row gt-grp rs-grp">
                    <div className="gt-name" style={{ width: NOMBRE_W }}><Wrench size={13} /> <strong>Servicios y paradas</strong><span className="muted small">{paradas.length}</span></div>
                    <div className="gt-track" style={{ width: anchoDias }} />
                  </div>
                  {paradas.map((p) => {
                    const b = barra(p.movilizacion || p.inicio, p.fin);
                    const asig = new Set(asignadosParada(db, p).map((x) => x.personaId)).size;
                    const falta = asig < (p.cuotaHSE || 1);
                    return (
                      <div key={p.id} className="gt-row gt-par">
                        <div className="gt-name gt-sub" style={{ width: NOMBRE_W }}>
                          <Link to={`/paradas/${p.id}`} className="link-plain rs-who"><strong title={p.equipo}>{sedeCorta(db, p.unidad)} · {p.equipo}</strong><span className="muted small">{p.id} · {p.personal} personas · cuota HSE {p.cuotaHSE}</span></Link>
                          <span className={`rs-cuota ${falta ? (p.fin >= h ? 'bad' : 'warn') : 'ok'}`} title="Supervisores HSE asignados / requeridos"><Users size={12} />{asig}/{p.cuotaHSE}</span>
                        </div>
                        <div className="gt-track" style={{ width: anchoDias }}>
                          {b && <div className={`gt-bar par ${falta && p.fin >= h ? 'venc' : ''}`} style={{ left: b.left, width: b.width }} title={`Movilización ${fmtFecha(p.movilizacion)} · ejecución ${fmtFecha(p.inicio)} al ${fmtFecha(p.fin)}`}>
                            {p.movilizacion && p.movilizacion < p.inicio && p.inicio >= ini && <i className="rs-movi" style={{ width: Math.min(b.width, (diasEntre(p.movilizacion < ini ? ini : p.movilizacion, p.inicio) - 1) * COL) }} />}
                            <span>{p.tipo}</span>
                          </div>}
                        </div>
                      </div>
                    );
                  })}
                  <div className="gt-row rs-cob">
                    <div className="gt-name" style={{ width: NOMBRE_W }}><strong>Sup. HSE asignados / requeridos</strong></div>
                    <div className="gt-track" style={{ width: anchoDias }}>
                      {cobertura.map((c, i) => c.req ? (
                        <span key={c.f} className={`rs-cel ${c.asig >= c.req ? 'ok' : c.asig ? 'warn' : 'bad'}`} style={{ left: i * COL + 1, width: COL - 2 }} title={`${fmtFecha(c.f)}: ${c.asig} asignados de ${c.req} requeridos`}>{COL >= 34 ? `${c.asig}/${c.req}` : c.req - c.asig > 0 ? `-${c.req - c.asig}` : '✓'}</span>
                      ) : null)}
                    </div>
                  </div>
                </>}
              </div>
            </div>
          </div>
        )}
      </div></Card>

      {(brechas.length > 0 || porVencer.length > 0) && (
        <div className="grid-2">
          {brechas.length > 0 && (
            <Card title="Paradas con brecha de supervisores HSE">
              {brechas.map((p) => {
                const asig = [...new Set(asignadosParada(db, p).map((x) => x.personaId))];
                return (
                  <div key={p.id} className="row-link static">
                    <div className="grow"><strong>{nombreUnidad(db, p.unidad)} · {p.equipo}</strong><span className="muted small">{p.id} · movilización {fmtFecha(p.movilizacion)} · {fmtFecha(p.inicio)} al {fmtFecha(p.fin)} · {asig.length ? asig.map(nombreDe).join(', ') : 'nadie asignado'}</span></div>
                    <Badge tone="bad">Faltan {(p.cuotaHSE || 1) - asig.length}</Badge>
                  </div>
                );
              })}
            </Card>
          )}
          {porVencer.length > 0 && (
            <Card title="Contratos por vencer (30 días)">
              {porVencer.sort((a, b) => a.contratoFin.localeCompare(b.contratoFin)).map((e) => {
                const prox = roster.filter((a) => a.personaId === e.id && a.hasta > e.contratoFin && !CODIGOS[a.codigo]);
                return (
                  <div key={e.id} className="row-link static">
                    <div className="grow"><strong>{e.nombre}</strong><span className="muted small">{e.cargo} · {e.categoria} · vence {fmtFecha(e.contratoFin)}{prox.length ? ` · tiene ${prox.length} asignación(es) después de esa fecha` : ''}</span></div>
                    <Badge tone={prox.length ? 'bad' : 'warn'}>{diasContrato(e, h)} días</Badge>
                  </div>
                );
              })}
            </Card>
          )}
        </div>
      )}

      {form && <AsignacionRoster f={form} onClose={() => setForm(null)} onSave={guardar} onDelete={borrar} />}
    </>
  );
}

function AsignacionRoster({ f: inicial, onClose, onSave, onDelete }) {
  const { db } = useStore();
  const [f, setF] = useState(inicial);
  const equipo = (db.equipo || []).filter((e) => e.estado === 'Activo' || e.id === f.personaId);
  const per = equipo.find((e) => e.id === f.personaId);
  const cod = !!CODIGOS[f.codigo];
  const ok = f.personaId && f.codigo && f.desde && f.hasta >= f.desde;
  const cruces = (db.programacion || []).filter((a) => a.id !== f.id && a.personaId === f.personaId && a.desde <= f.hasta && a.hasta >= f.desde);
  const paradas = cod ? [] : db.paradas.filter((p) => p.unidad === f.codigo && (p.movilizacion || p.inicio) <= f.hasta && p.fin >= f.desde);
  const noHomo = per && !cod && !esTaller(db, f.codigo) && !per.homologaciones.includes(f.codigo);
  const contrato = per?.contratoFin && f.hasta > per.contratoFin;
  const set = (o) => setF({ ...f, ...o });
  return (
    <Modal title={f.id ? 'Asignación del roster' : 'Asignar en el roster'} onClose={onClose}
      footer={<>
        {f.id && <button className="btn btn-ghost txt-bad" onClick={() => onDelete(f)}><Trash2 size={15} /> Quitar</button>}
        <span className="grow" />
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className="btn btn-primary" disabled={!ok} onClick={() => onSave(f)}>Guardar</button>
      </>}>
      <Field label="Persona del equipo HSE">
        <select value={f.personaId} onChange={(e) => set({ personaId: e.target.value })}>
          {equipo.map((e) => <option key={e.id} value={e.id}>{e.nombre} · {e.cargo}</option>)}
        </select>
      </Field>
      <div className="form-2">
        <Field label="Dónde está / código">
          <select value={f.codigo} onChange={(e) => { const c = e.target.value; set({ codigo: c, paradaId: null, funcion: CODIGOS[c] ? '' : (f.funcion || (esTaller(db, c) ? 'Monitor HSE de taller' : 'Supervisor HSE de servicio')) }); }}>
            <optgroup label="Unidades mineras">{db.unidades.filter((u) => u.tipo !== 'taller').map((u) => <option key={u.id} value={u.id}>{u.nombre}{per && !per.homologaciones.includes(u.id) ? ' (sin homologación)' : ''}</option>)}</optgroup>
            <optgroup label="Talleres DMZ">{db.unidades.filter((u) => u.tipo === 'taller').map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</optgroup>
            <optgroup label="Otros">{Object.entries(CODIGOS).map(([k, v]) => <option key={k} value={k}>{k} · {v.nombre}</option>)}</optgroup>
          </select>
        </Field>
        {!cod ? <Field label="Función"><select value={f.funcion} onChange={(e) => set({ funcion: e.target.value })}>{FUNCIONES_ROSTER.map((x) => <option key={x}>{x}</option>)}</select></Field> : <span />}
        <Field label="Desde"><input type="date" value={f.desde} onChange={(e) => set({ desde: e.target.value, hasta: f.hasta < e.target.value ? e.target.value : f.hasta })} /></Field>
        <Field label="Hasta"><input type="date" value={f.hasta} min={f.desde} onChange={(e) => set({ hasta: e.target.value })} /></Field>
      </div>
      <div className="quick-dias">
        {[4, 7, 10, 14, 21].map((n) => <button key={n} type="button" className="btn btn-sm" onClick={() => set({ hasta: mas(f.desde, n - 1) })}>{n} días</button>)}
        <span className="muted small">{f.hasta >= f.desde ? `${diasEntre(f.desde, f.hasta)} días` : ''}</span>
      </div>
      {!cod && <>
        <div className="form-2">
          <Field label="Servicio / parada (opcional)">
            <select value={f.paradaId || ''} onChange={(e) => { const p = db.paradas.find((x) => x.id === e.target.value); set(p ? { paradaId: p.id, desde: p.movilizacion || p.inicio, hasta: p.fin, funcion: 'Supervisor HSE de servicio' } : { paradaId: null }); }}>
              <option value="">Sin parada (guardia, turno o taller)</option>
              {paradas.map((p) => <option key={p.id} value={p.id}>{p.id} · {p.equipo} · {fmtFecha(p.inicio)}</option>)}
            </select>
          </Field>
          <Field label="Turno"><div className="seg">{['Día', 'Noche'].map((t) => <button key={t} type="button" className={f.turno === t ? 'on' : ''} onClick={() => set({ turno: t })}>{t}</button>)}</div></Field>
        </div>
        {!f.id && <label className="check"><input type="checkbox" checked={!!f.conCompensacion} onChange={(e) => set({ conCompensacion: e.target.checked })} /> Agregar después la compensación (COM) por la mitad de los días</label>}
      </>}
      <Field label="Nota (opcional)"><input value={f.nota || ''} onChange={(e) => set({ nota: e.target.value })} placeholder="Ej.: releva a otro supervisor por descanso médico" /></Field>
      {noHomo && <p className="note"><AlertTriangle size={14} /> {per.nombre} no está homologado en {nombreUnidad(db, f.codigo)}. Tramita la homologación antes de enviarlo.</p>}
      {contrato && <p className="note"><AlertTriangle size={14} /> Su contrato vence el {fmtFecha(per.contratoFin)}, antes del fin de esta asignación.</p>}
      {cruces.length > 0 && <p className="note"><AlertTriangle size={14} /> Ya tiene algo en esas fechas: {cruces.map((a) => `${etiquetaCodigo(db, a.codigo)} (${fmtFecha(a.desde)} al ${fmtFecha(a.hasta)})`).join('; ')}.</p>}
    </Modal>
  );
}
