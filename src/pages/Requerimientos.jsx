import { useEffect, useRef, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ChevronDown, Plus, Upload, Download, Search, AlertTriangle, Trash2, FolderPlus, Wrench } from 'lucide-react';
import { useStore, nombreUnidad, fmtFecha, hoy, nextId } from '../store.jsx';
import { Card, PageHeader, Modal, Field, Stat, Badge, Empty } from '../components/ui.jsx';
import { ESTADOS_REQ, COLOR_REQ, PRIORIDADES } from '../data/requerimientos.js';
import { leerFecha } from '../lib/importHallazgos.js';
import RegistroRqs from './requerimientos/RegistroRqs.jsx';

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const pad = (n) => String(n).padStart(2, '0');
const NOMBRE_W = 300;
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toUpperCase();
const abierto = (r) => !['Entregado', 'Cancelado'].includes(r.estado);
const mas = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export default function Requerimientos() {
  const [params, setParams] = useSearchParams();
  const vista = params.get('vista') === 'rqs' ? 'rqs' : 'gantt';
  const tabs = (
    <div className="tabs tabs-main">
      <button className={vista === 'gantt' ? 'active' : ''} onClick={() => setParams({}, { replace: true })}>Gantt por parada</button>
      <button className={vista === 'rqs' ? 'active' : ''} onClick={() => setParams({ vista: 'rqs' }, { replace: true })}>Registro de RQs por operación</button>
    </div>
  );
  return vista === 'rqs' ? <RegistroRqs tabs={tabs} /> : <GanttReq tabs={tabs} />;
}

function GanttReq({ tabs }) {
  const { db, user, visibleUnits, update } = useStore();
  const [params, setParams] = useSearchParams();
  const h = hoy();
  const reqs = db.requerimientos || [];
  const editor = user.rol !== 'trabajador';

  // Paradas de las sedes visibles que tienen requerimientos o están vigentes
  const paradas = db.paradas.filter((p) => visibleUnits.includes(p.unidad) && (reqs.some((r) => r.paradaId === p.id) || p.fin >= h)).sort((a, b) => a.inicio.localeCompare(b.inicio));
  const paradaSel = params.get('parada') || '';
  const parada = db.paradas.find((p) => p.id === paradaSel);
  const setParada = (id) => setParams(id ? { parada: id } : {});

  const base = parada ? new Date(parada.inicio + 'T00:00:00Z') : new Date(h + 'T00:00:00Z');
  const [ym, setYm] = useState({ y: base.getUTCFullYear(), m: base.getUTCMonth() });
  const [estado, setEstado] = useState('');
  const [q, setQ] = useState('');
  const [cerrados, setCerrados] = useState(() => new Set());
  const [form, setForm] = useState(null);
  const [importar, setImportar] = useState(false);
  // Ancho de cada día: el mes entra completo en la pantalla (mínimo 26 px por día)
  const caja = useRef(null);
  const [ancho, setAncho] = useState(1000);
  useEffect(() => {
    if (!caja.current) return undefined;
    const ro = new ResizeObserver(([e]) => setAncho(e.contentRect.width));
    ro.observe(caja.current);
    return () => ro.disconnect();
  }, []);

  const { y, m } = ym;
  const nDias = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const ini = `${y}-${pad(m + 1)}-01`;
  const fin = `${y}-${pad(m + 1)}-${pad(nDias)}`;
  const dias = Array.from({ length: nDias }, (_, i) => `${y}-${pad(m + 1)}-${pad(i + 1)}`);
  const COL = Math.max(26, Math.floor((ancho - NOMBRE_W - 4) / nDias));
  const idx = (f) => Math.round((Date.parse(f) - Date.parse(ini)) / 86400000);
  const mover = (d) => setYm(({ y: yy, m: mm }) => { const t = mm + d; return { y: yy + Math.floor(t / 12), m: ((t % 12) + 12) % 12 }; });

  const paradasVista = parada ? [parada] : paradas;
  const enVista = (r) => paradasVista.some((p) => p.id === r.paradaId);
  const coincide = (r) => (!estado || (estado === 'Vencido' ? abierto(r) && r.fin < h : r.estado === estado)) && (!q || norm(`${r.nombre} ${r.responsable}`).includes(norm(q)));
  const hijosDe = (g) => reqs.filter((r) => r.parentId === g.id && coincide(r));
  const subtareas = reqs.filter((r) => r.parentId && enVista(r));

  // Filas del Gantt: parada → encabezado → requerimientos
  const filas = [];
  paradasVista.forEach((p) => {
    const grupos = reqs.filter((r) => !r.parentId && r.paradaId === p.id);
    const visibles = grupos.filter((g) => hijosDe(g).length || (!estado && !q));
    if (!visibles.length && (estado || q || !parada)) return;
    if (!parada) filas.push({ tipo: 'parada', p, id: p.id });
    visibles.forEach((g) => {
      filas.push({ tipo: 'grupo', g, p, id: g.id });
      if (!cerrados.has(g.id)) hijosDe(g).sort((a, b) => a.inicio.localeCompare(b.inicio)).forEach((r) => filas.push({ tipo: 'req', r, id: r.id }));
    });
  });

  const total = subtareas.length;
  const entregados = subtareas.filter((r) => r.estado === 'Entregado').length;
  const vencidos = subtareas.filter((r) => abierto(r) && r.fin < h);
  const enProceso = subtareas.filter((r) => ['Solicitado', 'Aprobado', 'En compra'].includes(r.estado)).length;

  const guardar = (f) => {
    const ahora = h;
    update((d) => {
      d.requerimientos = d.requerimientos || [];
      let parentId = f.parentId;
      if (f.tipo === 'req' && parentId === '__nuevo') {
        parentId = nextId(d.requerimientos, 'RQ');
        d.requerimientos.push({ id: parentId, parentId: null, paradaId: f.paradaId, sede: f.sede, nombre: f.nuevoGrupo.trim(), responsable: '', cantidad: null, unidadMedida: '', inicio: null, fin: null, estado: null, prioridad: 'Media', nota: '', historial: [] });
      }
      if (f.id) {
        const x = d.requerimientos.find((r) => r.id === f.id);
        const cambio = x.estado !== f.estado;
        Object.assign(x, { nombre: f.nombre.trim(), parentId: f.tipo === 'req' ? parentId : null, responsable: f.responsable, cantidad: f.cantidad === '' ? null : Number(f.cantidad), unidadMedida: f.unidadMedida, inicio: f.inicio, fin: f.fin, prioridad: f.prioridad, nota: f.nota });
        if (f.tipo === 'req') x.estado = f.estado;
        if (cambio && f.tipo === 'req') x.historial = [...(x.historial || []), { fecha: ahora, estado: f.estado, por: user.id }];
      } else {
        d.requerimientos.push({
          id: nextId(d.requerimientos, 'RQ'), parentId: f.tipo === 'req' ? parentId : null, paradaId: f.paradaId, sede: f.sede, nombre: f.nombre.trim(),
          responsable: f.responsable, cantidad: f.cantidad === '' ? null : Number(f.cantidad), unidadMedida: f.unidadMedida,
          inicio: f.tipo === 'req' ? f.inicio : null, fin: f.tipo === 'req' ? f.fin : null, estado: f.tipo === 'req' ? f.estado : null, prioridad: f.prioridad, nota: f.nota,
          historial: f.tipo === 'req' ? [{ fecha: ahora, estado: f.estado, por: user.id }] : [],
        });
      }
    }, f.id ? `Requerimiento actualizado: ${f.nombre.trim()}${f.estado ? ` · ${f.estado}` : ''}` : `${f.tipo === 'req' ? 'Requerimiento' : 'Encabezado'} creado: ${f.nombre.trim()}`);
    setForm(null);
  };
  const borrar = (f) => {
    update((d) => { d.requerimientos = d.requerimientos.filter((r) => r.id !== f.id && r.parentId !== f.id); }, `${f.tipo === 'req' ? 'Requerimiento' : 'Encabezado y sus requerimientos'} eliminado: ${f.nombre}`);
    setForm(null);
  };
  const nuevo = (tipo, g) => {
    const p = g ? db.paradas.find((x) => x.id === g.paradaId) : parada || paradas.find((x) => x.fin >= h) || paradas[0];
    if (!p) return;
    const grupos = reqs.filter((r) => !r.parentId && r.paradaId === p.id);
    setForm({ id: null, tipo, paradaId: p.id, sede: p.unidad, parentId: g?.id || grupos[0]?.id || '__nuevo', nuevoGrupo: '', nombre: '', responsable: '', cantidad: '', unidadMedida: 'und', inicio: h > mas(p.inicio, -15) ? h : mas(p.inicio, -15), fin: mas(p.inicio, -2) < h ? h : mas(p.inicio, -2), estado: 'Pendiente', prioridad: 'Media', nota: '' });
  };
  const editar = (r) => editor && setForm({ ...r, tipo: r.parentId ? 'req' : 'grupo', cantidad: r.cantidad ?? '', nuevoGrupo: '', historial: r.historial || [] });

  const barra = (desde, hasta) => {
    if (!desde || !hasta || hasta < ini || desde > fin) return null;
    const a = Math.max(0, idx(desde)); const b = Math.min(nDias - 1, idx(hasta));
    return { left: a * COL + 2, width: (b - a + 1) * COL - 4, corteIzq: desde < ini, corteDer: hasta > fin };
  };
  const hoyX = h >= ini && h <= fin ? idx(h) * COL + COL / 2 : null;
  const anchoDias = nDias * COL;

  return (
    <>
      <PageHeader title="Requerimientos" subtitle="Lo que el área de seguridad necesita para cada parada: encabezados (por ejemplo «Cuidado del personal») con sus requerimientos, plazos y cambios de estado en un diagrama de Gantt."
        actions={editor && <>
          <button className="btn" onClick={() => setImportar(true)}><Upload size={15} /> Importar Excel</button>
          <button className="btn" onClick={() => nuevo('grupo')} disabled={!paradas.length}><FolderPlus size={15} /> Encabezado</button>
          <button className="btn btn-primary" onClick={() => nuevo('req')} disabled={!paradas.length}><Plus size={16} /> Requerimiento</button>
        </>} />
      {tabs}

      <div className="stats">
        <Stat label="Requerimientos" value={total} hint={`${enProceso} en proceso · ${subtareas.filter((r) => r.estado === 'Pendiente').length} pendientes`} />
        <Stat label="Entregados" value={total ? `${Math.round((entregados / total) * 100)}%` : '—'} hint={`${entregados} de ${total}`} tone={total && entregados === total ? 'ok' : ''} />
        <Stat label="Vencidos" value={vencidos.length} hint="Pasó su fecha fin y no se entregó" tone={vencidos.length ? 'bad' : 'ok'} />
        <Stat label="Prioridad alta abiertos" value={subtareas.filter((r) => r.prioridad === 'Alta' && abierto(r)).length} tone="warn" />
      </div>

      <div className="toolbar">
        <div className="cal-nav">
          <button className="icon-btn" onClick={() => mover(-1)} aria-label="Mes anterior"><ChevronLeft size={18} /></button>
          <strong>{MESES[m]} {y}</strong>
          <button className="icon-btn" onClick={() => mover(1)} aria-label="Mes siguiente"><ChevronRight size={18} /></button>
          <button className="btn btn-sm" onClick={() => setYm({ y: Number(h.slice(0, 4)), m: Number(h.slice(5, 7)) - 1 })}>Hoy</button>
        </div>
        <select value={paradaSel} onChange={(e) => { setParada(e.target.value); const p = db.paradas.find((x) => x.id === e.target.value); if (p) setYm({ y: Number(p.inicio.slice(0, 4)), m: Number(p.inicio.slice(5, 7)) - 1 }); }} aria-label="Parada">
          <option value="">Todas las paradas ({paradas.length})</option>
          {paradas.map((p) => <option key={p.id} value={p.id}>{p.id} · {nombreUnidad(db, p.unidad).replace('U.M. ', '')} · {p.equipo}</option>)}
        </select>
        <select value={estado} onChange={(e) => setEstado(e.target.value)} aria-label="Estado"><option value="">Todos los estados</option>{ESTADOS_REQ.map((x) => <option key={x}>{x}</option>)}<option value="Vencido">Vencidos</option></select>
        <div className="search"><Search size={15} /><input placeholder="Buscar requerimiento" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>

      <Card className="gt-card"><div ref={caja}>
        <div className="gt-ley">{ESTADOS_REQ.map((x) => <span key={x}><i style={{ background: COLOR_REQ[x] }} />{x}</span>)}<span><b className="gt-dot" /> Cambio de estado</span><span><i className="gt-ley-par" />Días de la parada</span></div>
        {filas.length === 0 ? <Empty>{paradas.length ? 'No hay requerimientos con estos filtros.' : 'No hay paradas vigentes en las sedes elegidas.'}</Empty> : (
          <div className="gt">
            <div className="gt-inner" style={{ width: NOMBRE_W + anchoDias }}>
              <div className="gt-row gt-head">
                <div className="gt-name">Encabezado / requerimiento</div>
                <div className="gt-track" style={{ width: anchoDias }}>
                  {dias.map((f, i) => {
                    const dw = new Date(f + 'T00:00:00Z').getUTCDay();
                    const enPar = parada && f >= parada.inicio && f <= parada.fin;
                    return <div key={f} className={`gt-dh ${dw === 0 || dw === 6 ? 'we' : ''} ${f === h ? 'hoy' : ''} ${enPar ? 'par' : ''}`} style={{ left: i * COL, width: COL }}><span>{DS[dw]}</span><strong>{i + 1}</strong></div>;
                  })}
                </div>
              </div>
              <div className="gt-body">
                <div className="gt-overlay" style={{ width: anchoDias }}>
                  {dias.map((f, i) => {
                    const dw = new Date(f + 'T00:00:00Z').getUTCDay();
                    const enPar = parada && f >= parada.inicio && f <= parada.fin;
                    return (dw === 0 || dw === 6 || enPar) ? <div key={f} className={`gt-col ${enPar ? 'par' : 'we'}`} style={{ left: i * COL, width: COL }} /> : null;
                  })}
                  {hoyX != null && <div className="gt-hoy" style={{ left: hoyX }}><span>Hoy</span></div>}
                </div>
                {filas.map((fl) => {
                  if (fl.tipo === 'parada') {
                    const b = barra(fl.p.inicio, fl.p.fin);
                    return (
                      <div key={fl.id} className="gt-row gt-par">
                        <div className="gt-name"><Wrench size={13} /> <Link to={`/paradas/${fl.p.id}`} className="link-plain"><strong>{fl.p.id}</strong> · {nombreUnidad(db, fl.p.unidad)}</Link></div>
                        <div className="gt-track" style={{ width: anchoDias }}>{b && <div className="gt-bar par" style={{ left: b.left, width: b.width }}><span>Parada: {fl.p.equipo}</span></div>}</div>
                      </div>
                    );
                  }
                  if (fl.tipo === 'grupo') {
                    const hijos = reqs.filter((r) => r.parentId === fl.g.id);
                    const ds = hijos.map((r) => r.inicio).filter(Boolean).sort(); const hs = hijos.map((r) => r.fin).filter(Boolean).sort();
                    const b = barra(ds[0], hs[hs.length - 1]);
                    const ent = hijos.filter((r) => r.estado === 'Entregado').length;
                    const venc = hijos.filter((r) => abierto(r) && r.fin < h).length;
                    const ab = !cerrados.has(fl.g.id);
                    return (
                      <div key={fl.id} className="gt-row gt-grp">
                        <div className="gt-name">
                          <button className="gt-tog" onClick={() => setCerrados((s) => { const n = new Set(s); if (n.has(fl.g.id)) n.delete(fl.g.id); else n.add(fl.g.id); return n; })}>{ab ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</button>
                          <button className="gt-nom" onClick={() => editar(fl.g)}><strong>{fl.g.nombre}</strong></button>
                          <span className="muted small">{ent}/{hijos.length}{venc ? <span className="txt-bad"> · {venc} venc.</span> : ''}</span>
                          {editor && <button className="gt-add" title="Agregar requerimiento a este encabezado" onClick={() => nuevo('req', fl.g)}><Plus size={13} /></button>}
                        </div>
                        <div className="gt-track" style={{ width: anchoDias }}>
                          {b && <div className="gt-bar grp" style={{ left: b.left, width: b.width }}><i style={{ width: `${hijos.length ? (ent / hijos.length) * 100 : 0}%` }} /><span>{hijos.length ? Math.round((ent / hijos.length) * 100) : 0}% entregado</span></div>}
                        </div>
                      </div>
                    );
                  }
                  const r = fl.r;
                  const b = barra(r.inicio, r.fin);
                  const venc = abierto(r) && r.fin < h;
                  return (
                    <div key={fl.id} className="gt-row">
                      <div className="gt-name gt-sub">
                        <button className="gt-nom" onClick={() => editar(r)} title={r.nombre}>{r.nombre}</button>
                        <span className="muted small nowrap">{r.cantidad != null ? `${r.cantidad} ${r.unidadMedida}` : ''}</span>
                      </div>
                      <div className="gt-track" style={{ width: anchoDias }}>
                        {b ? (
                          <button className={`gt-bar ${venc ? 'venc' : ''} ${b.corteIzq ? 'ci' : ''} ${b.corteDer ? 'cd' : ''}`} style={{ left: b.left, width: b.width, background: COLOR_REQ[r.estado] }} onClick={() => editar(r)}
                            title={`${r.nombre} · ${r.estado}${venc ? ' (vencido)' : ''} · ${fmtFecha(r.inicio)} al ${fmtFecha(r.fin)} · ${r.responsable}`}>
                            <span>{r.estado}{r.responsable ? ` · ${r.responsable}` : ''}</span>
                            {venc && <AlertTriangle size={12} />}
                          </button>
                        ) : <span className="gt-fuera">{r.fin < ini ? `← ${fmtFecha(r.fin)}` : `${fmtFecha(r.inicio)} →`}</span>}
                        {(r.historial || []).filter((x) => x.fecha >= ini && x.fecha <= fin).map((x, i) => (
                          <b key={i} className="gt-dot" style={{ left: idx(x.fecha) * COL + COL / 2 - 4, background: COLOR_REQ[x.estado] }} title={`${fmtFecha(x.fecha)}: ${x.estado}`} />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div></Card>

      {vencidos.length > 0 && (
        <Card title="Requerimientos vencidos">
          {vencidos.slice(0, 10).map((r) => (
            <button key={r.id} className="row-link static gt-venc" onClick={() => editar(r)}>
              <div className="grow"><strong>{r.nombre}</strong><span className="muted small">{reqs.find((g) => g.id === r.parentId)?.nombre} · {r.paradaId} · vencía {fmtFecha(r.fin)} · {r.responsable}</span></div>
              <Badge tone="bad">{r.estado}</Badge>
            </button>
          ))}
        </Card>
      )}

      {form && <TareaModal f={form} onClose={() => setForm(null)} onSave={guardar} onDelete={borrar} paradas={paradas} />}
      {importar && <ImportarReq paradas={paradas} paradaIni={paradaSel || paradas.find((p) => p.fin >= h)?.id || paradas[0]?.id} onClose={() => setImportar(false)} onImportado={(pid) => { setImportar(false); setParada(pid); const p = db.paradas.find((x) => x.id === pid); if (p) setYm({ y: Number(p.inicio.slice(0, 4)), m: Number(p.inicio.slice(5, 7)) - 1 }); }} />}
    </>
  );
}

function TareaModal({ f: inicial, onClose, onSave, onDelete, paradas }) {
  const { db } = useStore();
  const [f, setF] = useState(inicial);
  const grupos = (db.requerimientos || []).filter((r) => !r.parentId && r.paradaId === f.paradaId);
  const esReq = f.tipo === 'req';
  const ok = f.nombre.trim().length > 2 && (!esReq || (f.inicio && f.fin >= f.inicio && (f.parentId !== '__nuevo' || f.nuevoGrupo.trim())));
  const hijos = !esReq && f.id ? (db.requerimientos || []).filter((r) => r.parentId === f.id).length : 0;
  return (
    <Modal wide title={f.id ? (esReq ? 'Requerimiento' : 'Encabezado') : (esReq ? 'Nuevo requerimiento' : 'Nuevo encabezado')} onClose={onClose}
      footer={<>
        {f.id && <button className="btn btn-ghost txt-bad" onClick={() => onDelete(f)}><Trash2 size={15} /> {hijos ? `Eliminar con sus ${hijos} requerimientos` : 'Eliminar'}</button>}
        <span className="grow" />
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className="btn btn-primary" disabled={!ok} onClick={() => onSave(f)}>Guardar</button>
      </>}>
      {!f.id && (
        <Field label="Parada">
          <select value={f.paradaId} onChange={(e) => { const p = db.paradas.find((x) => x.id === e.target.value); const g = (db.requerimientos || []).find((r) => !r.parentId && r.paradaId === p.id); setF({ ...f, paradaId: p.id, sede: p.unidad, parentId: g?.id || '__nuevo' }); }}>
            {paradas.map((p) => <option key={p.id} value={p.id}>{p.id} · {nombreUnidad(db, p.unidad)} · {p.equipo} ({fmtFecha(p.inicio)} – {fmtFecha(p.fin)})</option>)}
          </select>
        </Field>
      )}
      {esReq && (
        <div className="form-2">
          <Field label="Encabezado (tarea)">
            <select value={f.parentId} onChange={(e) => setF({ ...f, parentId: e.target.value })}>
              {grupos.map((g) => <option key={g.id} value={g.id}>{g.nombre}</option>)}
              <option value="__nuevo">+ Nuevo encabezado…</option>
            </select>
          </Field>
          {f.parentId === '__nuevo' && <Field label="Nombre del nuevo encabezado"><input value={f.nuevoGrupo} onChange={(e) => setF({ ...f, nuevoGrupo: e.target.value })} placeholder="Ej.: Cuidado del personal" /></Field>}
        </div>
      )}
      <Field label={esReq ? 'Requerimiento (subtarea)' : 'Nombre del encabezado'}><input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} placeholder={esReq ? 'Ej.: Compra de guantes dieléctricos' : 'Ej.: Cuidado del personal'} /></Field>
      {esReq && (
        <>
          <div className="form-3">
            <Field label="Responsable / área"><input value={f.responsable} onChange={(e) => setF({ ...f, responsable: e.target.value })} placeholder="Ej.: Logística" /></Field>
            <Field label="Cantidad"><input type="number" min="0" value={f.cantidad} onChange={(e) => setF({ ...f, cantidad: e.target.value })} /></Field>
            <Field label="Unidad"><input value={f.unidadMedida} onChange={(e) => setF({ ...f, unidadMedida: e.target.value })} placeholder="und, pares, kit" /></Field>
            <Field label="Inicio"><input type="date" value={f.inicio} onChange={(e) => setF({ ...f, inicio: e.target.value, fin: f.fin < e.target.value ? e.target.value : f.fin })} /></Field>
            <Field label="Fecha límite"><input type="date" value={f.fin} min={f.inicio} onChange={(e) => setF({ ...f, fin: e.target.value })} /></Field>
            <Field label="Prioridad"><div className="seg">{PRIORIDADES.map((p) => <button key={p} type="button" className={f.prioridad === p ? 'on' : ''} onClick={() => setF({ ...f, prioridad: p })}>{p}</button>)}</div></Field>
          </div>
          <Field label="Estado">
            <div className="req-est">{ESTADOS_REQ.map((x) => <button key={x} type="button" className={f.estado === x ? 'on' : ''} style={{ '--c': COLOR_REQ[x] }} onClick={() => setF({ ...f, estado: x })}>{x}</button>)}</div>
          </Field>
          <Field label="Nota (opcional)"><input value={f.nota} onChange={(e) => setF({ ...f, nota: e.target.value })} placeholder="Ej.: orden de compra OC-1234" /></Field>
          {f.historial?.length > 0 && (
            <div className="req-hist">
              <span className="lbl-up">Cambios de estado</span>
              {f.historial.map((x, i) => <div key={i}><i style={{ background: COLOR_REQ[x.estado] }} /> {fmtFecha(x.fecha)} · {x.estado} · {db.usuarios.find((u) => u.id === x.por)?.nombre || '—'}</div>)}
            </div>
          )}
        </>
      )}
    </Modal>
  );
}

// ---------- Importar desde Excel ----------
const COLS = [
  ['ENCABEZADO', 'Cuidado del personal'], ['REQUERIMIENTO', 'Solicitud de cascos con barbiquejo'], ['RESPONSABLE', 'Almacén'], ['CANTIDAD', 25], ['UNIDAD', 'und'],
  ['FECHA INICIO', '01/12/2026'], ['FECHA LIMITE', '05/12/2026'], ['ESTADO', 'Solicitado'], ['PRIORIDAD', 'Alta'], ['OBSERVACIONES', ''],
];
const EJEMPLOS = [
  ['Cuidado del personal', 'Compra de guantes dieléctricos clase 0', 'Logística', 8, 'pares', '01/12/2026', '04/12/2026', 'Pendiente', 'Alta', ''],
  ['Bloqueo y señalización', 'Candados LOTO personales', 'Logística', 30, 'und', '02/12/2026', '05/12/2026', 'Pendiente', 'Media', ''],
  ['Respuesta a emergencias', 'Extintores PQS 12 kg recargados', 'Servicios generales', 6, 'und', '01/12/2026', '03/12/2026', 'Aprobado', 'Alta', ''],
];
async function descargarPlantilla() {
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  const cab = COLS.map(([value]) => ({ value, fontWeight: 'bold', backgroundColor: '#0E2A4D', color: '#FFFFFF' }));
  const filas = [COLS.map(([, v]) => v), ...EJEMPLOS].map((r) => r.map((value) => ({ value: typeof value === 'number' ? value : String(value), type: typeof value === 'number' ? Number : String })));
  await writeExcelFile([cab, ...filas], { columns: [26, 40, 20, 10, 10, 14, 14, 14, 12, 30].map((width) => ({ width })), sheet: 'Requerimientos' }).toFile('plantilla_requerimientos_parada.xlsx');
}

function ImportarReq({ paradas, paradaIni, onClose, onImportado }) {
  const { db, user, update } = useStore();
  const [paradaId, setParadaId] = useState(paradaIni);
  const [filas, setFilas] = useState(null);
  const [error, setError] = useState('');
  const [archivo, setArchivo] = useState('');
  const parada = db.paradas.find((p) => p.id === paradaId);

  const leer = async (file) => {
    if (!file) return;
    setError('');
    try {
      const { default: readExcelFile } = await import('read-excel-file/browser');
      const hojas = await readExcelFile(file);
      let hoja = null; let ci = -1;
      for (const hh of hojas) { const i = hh.data.findIndex((r) => r.some((c) => norm(c) === 'REQUERIMIENTO')); if (i >= 0) { hoja = hh; ci = i; break; } }
      if (!hoja) { setError('No encontré una hoja con la columna «REQUERIMIENTO». Descarga la plantilla para ver el formato.'); return; }
      const cab = hoja.data[ci].map(norm);
      const col = (pred) => cab.findIndex(pred);
      const c = {
        enc: col((x) => x.startsWith('ENCABEZADO') || x === 'TAREA' || x === 'CATEGORIA'), req: col((x) => x === 'REQUERIMIENTO' || x === 'SUBTAREA'),
        resp: col((x) => x.startsWith('RESPONSABLE')), cant: col((x) => x.startsWith('CANTIDAD')), um: col((x) => x === 'UNIDAD' || x.startsWith('UNIDAD DE')),
        ini: col((x) => x.startsWith('FECHA INICIO') || x === 'INICIO'), fin: col((x) => x.startsWith('FECHA LIMITE') || x.startsWith('FECHA FIN') || x === 'FIN' || x === 'PLAZO'),
        est: col((x) => x === 'ESTADO'), pri: col((x) => x.startsWith('PRIORIDAD')), obs: col((x) => x.startsWith('OBSERVACION')),
      };
      let grupo = '';
      const out = [];
      hoja.data.slice(ci + 1).forEach((r, i) => {
        const v = (k) => (c[k] >= 0 ? r[c[k]] : null);
        if (String(v('enc') ?? '').trim()) grupo = String(v('enc')).trim();
        const nombre = String(v('req') ?? '').trim();
        if (!nombre) return;
        const errores = []; const avisos = [];
        const fi = leerFecha(v('ini')); const ff = leerFecha(v('fin'));
        if (!grupo) errores.push('Sin encabezado');
        const est = ESTADOS_REQ.find((x) => norm(x) === norm(v('est'))) || 'Pendiente';
        if (v('est') && norm(est) !== norm(v('est'))) avisos.push(`Estado «${v('est')}» no reconocido: queda Pendiente`);
        if (!fi.valor || !ff.valor) avisos.push('Sin fechas: se usan las 2 semanas antes de la parada');
        if (fi.valor && ff.valor && ff.valor < fi.valor) errores.push('La fecha límite es anterior al inicio');
        out.push({ fila: ci + i + 2, grupo, nombre, responsable: String(v('resp') ?? '').trim(), cantidad: v('cant') === null || v('cant') === '' ? null : Number(v('cant')) || null, unidadMedida: String(v('um') ?? '').trim(), inicio: fi.valor, fin: ff.valor, estado: est, prioridad: PRIORIDADES.find((x) => norm(x) === norm(v('pri'))) || 'Media', nota: String(v('obs') ?? '').trim(), errores, avisos });
      });
      setFilas(out); setArchivo(file.name);
    } catch {
      setError('No se pudo leer el archivo. Debe ser un Excel (.xlsx).');
    }
  };
  const validas = (filas || []).filter((f) => !f.errores.length);
  const importar = () => {
    const p = parada;
    update((d) => {
      d.requerimientos = d.requerimientos || [];
      validas.forEach((f) => {
        let g = d.requerimientos.find((r) => !r.parentId && r.paradaId === p.id && norm(r.nombre) === norm(f.grupo));
        if (!g) { g = { id: nextId(d.requerimientos, 'RQ'), parentId: null, paradaId: p.id, sede: p.unidad, nombre: f.grupo, responsable: '', cantidad: null, unidadMedida: '', inicio: null, fin: null, estado: null, prioridad: 'Media', nota: '', historial: [] }; d.requerimientos.push(g); }
        const inicio = f.inicio || mas(p.inicio, -15); const fin = f.fin || mas(p.inicio, -1);
        d.requerimientos.push({ id: nextId(d.requerimientos, 'RQ'), parentId: g.id, paradaId: p.id, sede: p.unidad, nombre: f.nombre, responsable: f.responsable, cantidad: f.cantidad, unidadMedida: f.unidadMedida || 'und', inicio, fin: fin < inicio ? inicio : fin, estado: f.estado, prioridad: f.prioridad, nota: f.nota, historial: [{ fecha: hoy(), estado: f.estado, por: user.id }] });
      });
    }, `${validas.length} requerimientos importados desde ${archivo} para ${p.id}`);
    onImportado(p.id);
  };
  const grupos = [...new Set(validas.map((f) => f.grupo))];
  return (
    <Modal wide title="Importar requerimientos desde Excel" onClose={onClose}
      footer={<>
        <button className="btn" onClick={descargarPlantilla}><Download size={15} /> Descargar plantilla</button>
        <span className="grow" />
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className="btn btn-primary" disabled={!validas.length || !parada} onClick={importar}>Importar {validas.length || ''}</button>
      </>}>
      <p className="muted" style={{ marginTop: 0 }}>Sube un Excel con las columnas ENCABEZADO, REQUERIMIENTO, RESPONSABLE, CANTIDAD, UNIDAD, FECHA INICIO, FECHA LÍMITE, ESTADO y PRIORIDAD. Si el encabezado se escribe solo en la primera fila de su grupo, las filas siguientes se agrupan debajo.</p>
      <div className="form-2">
        <Field label="Parada de destino">
          <select value={paradaId} onChange={(e) => setParadaId(e.target.value)}>
            {paradas.map((p) => <option key={p.id} value={p.id}>{p.id} · {nombreUnidad(db, p.unidad)} · {p.equipo}</option>)}
          </select>
        </Field>
        <Field label="Archivo (.xlsx)"><input type="file" accept=".xlsx" onChange={(e) => leer(e.target.files?.[0])} /></Field>
      </div>
      {error && <p className="note"><AlertTriangle size={14} /> {error}</p>}
      {filas && (
        <>
          <p><strong>{validas.length}</strong> requerimientos en <strong>{grupos.length}</strong> encabezados{filas.length - validas.length ? <span className="txt-bad"> · {filas.length - validas.length} filas con error se omiten</span> : ''}.</p>
          <div className="table-wrap" style={{ maxHeight: 320 }}>
            <table className="table compact">
              <thead><tr><th>Fila</th><th>Encabezado</th><th>Requerimiento</th><th>Cant.</th><th>Fechas</th><th>Estado</th><th>Observaciones</th></tr></thead>
              <tbody>
                {filas.map((f) => (
                  <tr key={f.fila} className={f.errores.length ? 'row-alerta' : ''}>
                    <td>{f.fila}</td><td>{f.grupo}</td><td>{f.nombre}</td><td>{f.cantidad ?? ''} {f.unidadMedida}</td>
                    <td className="nowrap">{f.inicio ? fmtFecha(f.inicio) : '—'} – {f.fin ? fmtFecha(f.fin) : '—'}</td><td>{f.estado}</td>
                    <td className="small">{f.errores.map((e) => <div key={e} className="cell-err">{e}</div>)}{f.avisos.map((a) => <div key={a} className="muted">{a}</div>)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {!filas && <p className="muted small">¿No tienes el formato? Descarga la plantilla con ejemplos (botón de abajo a la izquierda).</p>}
    </Modal>
  );
}
