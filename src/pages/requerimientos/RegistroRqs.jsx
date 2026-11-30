import { useState } from 'react';
import { Plus, Upload, Download, Search, AlertTriangle, Send, ExternalLink } from 'lucide-react';
import { useStore, nombreUnidad, fmtFecha, hoy } from '../../store.jsx';
import { Card, PageHeader, Modal, Field, Stat, Badge, Empty } from '../../components/ui.jsx';
import { BarrasH } from '../../components/charts.jsx';
import { ESTADOS_RQ, PRIORIDADES_RQ, CATEGORIAS_RQ } from '../../data/equipo.js';
import { leerFecha } from '../../lib/importHallazgos.js';

const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toUpperCase();
const dias = (a, b) => Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 86400000));
// Días de retraso: hasta hoy si sigue abierto, hasta la fecha de atención si ya se atendió
export const retraso = (r, h) => dias(r.fecha, r.estado === 'Atendido' && r.fechaAtencion ? r.fechaAtencion : h);
const TONO_ESTADO = { Pendiente: 'bad', 'En proceso': 'warn', Atendido: 'ok' };
const TONO_PRI = { Crítica: 'bad', Alta: 'warn', Media: 'muted' };

export default function RegistroRqs({ tabs }) {
  const { db, user, visibleUnits, update } = useStore();
  const h = hoy();
  const editor = user.rol !== 'trabajador';
  const [estado, setEstado] = useState('abiertos');
  const [cat, setCat] = useState('');
  const [pri, setPri] = useState('');
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null);
  const [importar, setImportar] = useState(false);
  const todos = (db.rqs || []).filter((r) => visibleUnits.includes(r.sede));
  const lista = todos.filter((r) => (estado === 'abiertos' ? r.estado !== 'Atendido' : !estado || r.estado === estado) && (!cat || r.categoria === cat) && (!pri || r.prioridad === pri)
    && (!q || norm(`${r.id} ${r.descripcion} ${r.responsable}`).includes(norm(q))))
    .sort((a, b) => PRIORIDADES_RQ.indexOf(a.prioridad) - PRIORIDADES_RQ.indexOf(b.prioridad) || retraso(b, h) - retraso(a, h));
  const abiertos = todos.filter((r) => r.estado !== 'Atendido');
  const atendidos = todos.filter((r) => r.estado === 'Atendido');
  const prom = abiertos.length ? Math.round(abiertos.reduce((s, r) => s + retraso(r, h), 0) / abiertos.length) : 0;
  const porSede = [...new Set(abiertos.map((r) => r.sede))].map((s) => ({ etiqueta: nombreUnidad(db, s).replace('U.M. ', ''), valor: abiertos.filter((r) => r.sede === s).length })).sort((a, b) => b.valor - a.valor);

  const nuevoId = (d, sede) => { const n = Math.max(0, ...(d.rqs || []).filter((r) => r.sede === sede).map((r) => parseInt(r.id.split('-').pop(), 10) || 0)) + 1; return `${sede}-${String(n).padStart(3, '0')}`; };
  const guardar = (f) => {
    update((d) => {
      d.rqs = d.rqs || [];
      const prev = d.rqs.find((x) => x.id === f.id);
      const seg = [...(f.seguimiento || [])];
      if (f.nota.trim()) seg.push({ fecha: h, texto: f.nota.trim(), por: user.nombre });
      if (prev && prev.estado !== f.estado) seg.push({ fecha: h, texto: `Estado: ${prev.estado} → ${f.estado}`, por: user.nombre });
      const r = { ...f, seguimiento: seg, fechaAtencion: f.estado === 'Atendido' ? (prev?.fechaAtencion && prev.estado === 'Atendido' ? prev.fechaAtencion : h) : null };
      delete r.nota; delete r.nuevo;
      if (prev) Object.assign(prev, r); else d.rqs.push({ ...r, id: nuevoId(d, f.sede) });
    }, `${f.nuevo ? 'RQ registrado' : 'RQ actualizado'}: ${f.nuevo ? nombreUnidad(db, f.sede) : f.id} · ${f.descripcion.slice(0, 60)}`);
    setForm(null);
  };

  return (
    <>
      <PageHeader title="Requerimientos" subtitle="Registro de requerimientos HSE pendientes de atención por operación: categoría, prioridad, días de retraso y el último seguimiento hecho."
        actions={editor && <>
          <button className="btn" onClick={() => setImportar(true)}><Upload size={15} /> Importar Excel</button>
          <button className="btn btn-primary" onClick={() => setForm({ nuevo: true, id: '', fecha: h, sede: visibleUnits[0], categoria: CATEGORIAS_RQ[0], descripcion: '', estado: 'Pendiente', prioridad: 'Media', evidencia: '', responsable: '', seguimiento: [], nota: '' })}><Plus size={16} /> Nuevo RQ</button>
        </>} />
      {tabs}
      <div className="stats">
        <Stat label="Abiertos" value={abiertos.length} hint={`${abiertos.filter((r) => r.estado === 'Pendiente').length} pendientes · ${abiertos.filter((r) => r.estado === 'En proceso').length} en proceso`} />
        <Stat label="Críticos abiertos" value={abiertos.filter((r) => r.prioridad === 'Crítica').length} tone={abiertos.some((r) => r.prioridad === 'Crítica') ? 'bad' : 'ok'} />
        <Stat label="Retraso promedio" value={`${prom} días`} hint="De los abiertos, desde la solicitud" tone={prom > 60 ? 'bad' : prom > 30 ? 'warn' : ''} />
        <Stat label="Atendidos" value={todos.length ? `${Math.round((atendidos.length / todos.length) * 100)}%` : '—'} hint={`${atendidos.length} de ${todos.length}`} />
      </div>
      <div className="toolbar">
        <select value={estado} onChange={(e) => setEstado(e.target.value)} aria-label="Estado"><option value="abiertos">Abiertos</option>{ESTADOS_RQ.map((x) => <option key={x}>{x}</option>)}<option value="">Todos</option></select>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoría"><option value="">Todas las categorías</option>{CATEGORIAS_RQ.map((x) => <option key={x}>{x}</option>)}</select>
        <select value={pri} onChange={(e) => setPri(e.target.value)} aria-label="Prioridad"><option value="">Toda prioridad</option>{PRIORIDADES_RQ.map((x) => <option key={x}>{x}</option>)}</select>
        <div className="search"><Search size={15} /><input placeholder="Buscar RQ o responsable" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      </div>
      <div className="rq-grid">
        <Card>
          {lista.length === 0 ? <Empty>No hay requerimientos con estos filtros.</Empty> : (
            <div className="table-wrap">
              <table className="table compact rq-tabla">
                <thead><tr><th>ID</th><th>Solicitud</th><th>Operación</th><th>Requerimiento</th><th>Estado</th><th>Prioridad</th><th>Retraso</th><th>Último seguimiento</th><th>Responsable</th></tr></thead>
                <tbody>
                  {lista.map((r) => {
                    const ult = r.seguimiento?.[r.seguimiento.length - 1];
                    const rt = retraso(r, h);
                    return (
                      <tr key={r.id} className="clickable" onClick={() => editor && setForm({ ...r, nota: '' })}>
                        <td className="nowrap">{r.id}</td><td className="nowrap">{fmtFecha(r.fecha)}</td><td>{nombreUnidad(db, r.sede).replace('U.M. ', '')}</td>
                        <td><strong>{r.descripcion}</strong><div className="muted small">{r.categoria}</div></td>
                        <td><Badge tone={TONO_ESTADO[r.estado]}>{r.estado}</Badge></td><td><Badge tone={TONO_PRI[r.prioridad]}>{r.prioridad}</Badge></td>
                        <td className={`nowrap ${r.estado !== 'Atendido' && rt > 60 ? 'txt-bad' : ''}`}>{rt} días</td>
                        <td className="small">{ult ? <><span className="muted">{fmtFecha(ult.fecha)}:</span> {ult.texto}</> : '—'}</td>
                        <td className="small">{r.responsable || '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <Card title="Abiertos por operación">
          {porSede.length ? <BarrasH datos={porSede} /> : <Empty>Sin requerimientos abiertos.</Empty>}
        </Card>
      </div>
      {form && <RqModal f={form} onClose={() => setForm(null)} onSave={guardar} />}
      {importar && <ImportarRqs onClose={() => setImportar(false)} />}
    </>
  );
}

function RqModal({ f: inicial, onClose, onSave }) {
  const { db, visibleUnits } = useStore();
  const [f, setF] = useState(inicial);
  const set = (o) => setF({ ...f, ...o });
  const ok = f.descripcion.trim().length > 3 && f.sede && f.fecha;
  return (
    <Modal wide title={f.nuevo ? 'Nuevo requerimiento HSE' : `${f.id} · ${f.estado}`} onClose={onClose}
      footer={<><span className="grow" /><button className="btn" onClick={onClose}>Cancelar</button><button className="btn btn-primary" disabled={!ok} onClick={() => onSave(f)}>Guardar</button></>}>
      <div className="form-2">
        <Field label="Operación"><select value={f.sede} disabled={!f.nuevo} onChange={(e) => set({ sede: e.target.value })}>{visibleUnits.map((u) => <option key={u} value={u}>{nombreUnidad(db, u)}</option>)}</select></Field>
        <Field label="Fecha de solicitud"><input type="date" value={f.fecha} onChange={(e) => set({ fecha: e.target.value })} /></Field>
        <Field label="Categoría"><select value={f.categoria} onChange={(e) => set({ categoria: e.target.value })}>{CATEGORIAS_RQ.map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Prioridad / riesgo"><div className="seg">{PRIORIDADES_RQ.map((x) => <button key={x} type="button" className={f.prioridad === x ? 'on' : ''} onClick={() => set({ prioridad: x })}>{x}</button>)}</div></Field>
      </div>
      <Field label="Descripción del requerimiento"><textarea rows={2} value={f.descripcion} onChange={(e) => set({ descripcion: e.target.value })} /></Field>
      <div className="form-2">
        <Field label="Estado"><div className="seg">{ESTADOS_RQ.map((x) => <button key={x} type="button" className={f.estado === x ? 'on' : ''} onClick={() => set({ estado: x })}>{x}</button>)}</div></Field>
        <Field label="Responsable de atención"><input value={f.responsable} onChange={(e) => set({ responsable: e.target.value })} placeholder="Área o persona que debe atender" /></Field>
      </div>
      <Field label="Evidencia (enlace o referencia)">
        <div className="rq-ev"><input value={f.evidencia} onChange={(e) => set({ evidencia: e.target.value })} placeholder="https://… o código del correo / OC" />{/^https?:\/\//.test(f.evidencia) && <a className="btn btn-sm" href={f.evidencia} target="_blank" rel="noreferrer"><ExternalLink size={14} /></a>}</div>
      </Field>
      {(f.seguimiento || []).length > 0 && (
        <div className="rq-seg">
          {f.seguimiento.map((s, i) => <div key={i}><span className="muted small nowrap">{fmtFecha(s.fecha)}{s.por ? ` · ${s.por}` : ''}</span><span>{s.texto}</span></div>)}
        </div>
      )}
      <Field label="Nuevo seguimiento"><div className="rq-ev"><input value={f.nota} onChange={(e) => set({ nota: e.target.value })} placeholder="Ej.: se reiteró la solicitud en la reunión de coordinación" /><Send size={15} className="muted" /></div></Field>
    </Modal>
  );
}

async function plantilla() {
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  const cols = ['ID Req.', 'Fecha Solicitud', 'OPERACION', 'Categoría', 'Descripción del Requerimiento', 'Estado', 'Prioridad / Riesgo', 'Evidencia (Link/Ref)', 'Detalle de Último Seguimiento Efectuado', 'Responsable Atención'];
  const ej = [['UM1-001', '2026-10-01', 'UM1', 'EPP', 'Chalecos para observadores de conducta', 'Pendiente', 'Crítica', '', 'Se envió la solicitud por correo', 'Logística'], ['UM2-001', '2026-10-15', 'UM2', 'Equipos y accesorios', 'Detector multigas adicional', 'En proceso', 'Alta', '', 'Cotización aprobada', 'Planeamiento']];
  const cab = cols.map((value) => ({ value, fontWeight: 'bold', backgroundColor: '#0E2A4D', color: '#FFFFFF' }));
  await writeExcelFile([cab, ...ej.map((r) => r.map((value) => ({ value, type: String })))], { sheet: 'REGISTRO RQs', columns: [12, 14, 12, 22, 44, 12, 14, 30, 44, 26].map((width) => ({ width })) }).toFile('plantilla_registro_rqs.xlsx');
}

function ImportarRqs({ onClose }) {
  const { db, visibleUnits, update } = useStore();
  const h = hoy();
  const [filas, setFilas] = useState(null);
  const [mapa, setMapa] = useState({});
  const [archivo, setArchivo] = useState('');
  const [error, setError] = useState('');
  const sugerir = (c) => db.unidades.find((u) => norm(u.id) === norm(c) || norm(u.nombre).includes(norm(c)))?.id || '';
  const leer = async (file) => {
    if (!file) return;
    setError('');
    try {
      const { default: readExcelFile } = await import('read-excel-file/browser');
      const hojas = await readExcelFile(file);
      let hoja = null; let ci = -1;
      for (const hh of hojas) { const i = hh.data.findIndex((r) => r.some((c) => norm(c).startsWith('DESCRIPCION')) && r.some((c) => norm(c) === 'OPERACION')); if (i >= 0) { hoja = hh; ci = i; break; } }
      if (!hoja) { setError('No encontré una hoja con las columnas OPERACION y DESCRIPCIÓN. Descarga la plantilla para ver el formato.'); return; }
      const cab = hoja.data[ci].map(norm);
      const col = (p) => cab.findIndex(p);
      const c = { id: col((x) => x.startsWith('ID')), fecha: col((x) => x.startsWith('FECHA')), op: col((x) => x === 'OPERACION'), cat: col((x) => x.startsWith('CATEGORIA')), desc: col((x) => x.startsWith('DESCRIPCION')), est: col((x) => x === 'ESTADO'), pri: col((x) => x.startsWith('PRIORIDAD')), ev: col((x) => x.startsWith('EVIDENCIA')), seg: col((x) => x.includes('SEGUIMIENTO')), resp: col((x) => x.startsWith('RESPONSABLE')) };
      const v = (r, k) => (c[k] >= 0 ? r[c[k]] : null);
      const out = [];
      hoja.data.slice(ci + 1).forEach((r, i) => {
        const desc = String(v(r, 'desc') ?? '').trim();
        if (!desc) return; // filas vacías (solo ID o fórmula de retraso) se ignoran
        const op = String(v(r, 'op') ?? '').trim();
        out.push({
          fila: ci + i + 2, id: String(v(r, 'id') ?? '').trim(), op, fecha: leerFecha(v(r, 'fecha')).valor || h, descripcion: desc,
          categoria: CATEGORIAS_RQ.find((x) => norm(x).replace(/ /g, '') === norm(v(r, 'cat')).replace(/ /g, '')) || CATEGORIAS_RQ[2],
          estado: ESTADOS_RQ.find((x) => norm(x) === norm(v(r, 'est'))) || 'Pendiente', prioridad: PRIORIDADES_RQ.find((x) => norm(x) === norm(v(r, 'pri'))) || 'Media',
          evidencia: String(v(r, 'ev') ?? '').trim(), seguimiento: String(v(r, 'seg') ?? '').trim(), responsable: String(v(r, 'resp') ?? '').trim(),
        });
      });
      const ops = [...new Set(out.map((x) => x.op))];
      setMapa(Object.fromEntries(ops.map((o) => [o, sugerir(o) || (visibleUnits.length === 1 ? visibleUnits[0] : '')])));
      setFilas(out); setArchivo(file.name);
    } catch {
      setError('No se pudo leer el archivo. Debe ser un Excel (.xlsx).');
    }
  };
  const validas = (filas || []).filter((f) => mapa[f.op]);
  const importar = () => {
    update((d) => {
      d.rqs = d.rqs || [];
      validas.forEach((f) => {
        const sede = mapa[f.op];
        const prev = d.rqs.find((x) => x.sede === sede && norm(x.descripcion) === norm(f.descripcion));
        const seg = f.seguimiento ? [{ fecha: f.fecha, texto: f.seguimiento }] : [];
        const r = { fecha: f.fecha, sede, categoria: f.categoria, descripcion: f.descripcion, estado: f.estado, prioridad: f.prioridad, evidencia: f.evidencia, responsable: f.responsable, fechaAtencion: f.estado === 'Atendido' ? h : null };
        if (prev) { Object.assign(prev, r); if (seg.length && !prev.seguimiento.some((s) => s.texto === f.seguimiento)) prev.seguimiento.push({ fecha: h, texto: f.seguimiento }); }
        else { const n = Math.max(0, ...d.rqs.filter((x) => x.sede === sede).map((x) => parseInt(x.id.split('-').pop(), 10) || 0)) + 1; d.rqs.push({ id: `${sede}-${String(n).padStart(3, '0')}`, seguimiento: seg, ...r }); }
      });
    }, `${validas.length} RQs importados desde ${archivo}`);
    onClose();
  };
  return (
    <Modal wide title="Importar registro de RQs" onClose={onClose}
      footer={<><button className="btn" onClick={plantilla}><Download size={15} /> Descargar plantilla</button><span className="grow" /><button className="btn" onClick={onClose}>Cancelar</button><button className="btn btn-primary" disabled={!validas.length} onClick={importar}>Importar {validas.length || ''}</button></>}>
      <p className="muted" style={{ marginTop: 0 }}>Sube el Excel del registro de RQs (columnas ID Req., Fecha Solicitud, OPERACION, Categoría, Descripción, Estado, Prioridad / Riesgo, Evidencia, Último seguimiento y Responsable). Los días de retraso se calculan solos; las filas sin descripción se ignoran.</p>
      <Field label="Archivo (.xlsx)"><input type="file" accept=".xlsx" onChange={(e) => leer(e.target.files?.[0])} /></Field>
      {error && <p className="note"><AlertTriangle size={14} /> {error}</p>}
      {filas && <>
        <h4 className="eq-sub">Asocia cada operación del Excel a una sede</h4>
        <div className="eq-mapa">
          {Object.keys(mapa).map((o) => (
            <label key={o}><code>{o || '(vacío)'}</code>
              <select value={mapa[o]} onChange={(e) => setMapa({ ...mapa, [o]: e.target.value })}><option value="">No importar</option>{db.unidades.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</select>
            </label>
          ))}
        </div>
        <div className="table-wrap" style={{ maxHeight: 280 }}>
          <table className="table compact">
            <thead><tr><th>Fila</th><th>ID</th><th>Operación</th><th>Descripción</th><th>Estado</th><th>Prioridad</th><th>Retraso</th></tr></thead>
            <tbody>{filas.map((f) => <tr key={f.fila} className={mapa[f.op] ? '' : 'row-alerta'}><td>{f.fila}</td><td>{f.id}</td><td>{f.op}</td><td>{f.descripcion}</td><td>{f.estado}</td><td>{f.prioridad}</td><td>{retraso({ ...f, fechaAtencion: null, estado: 'Pendiente' }, h)} días</td></tr>)}</tbody>
          </table>
        </div>
      </>}
    </Modal>
  );
}
