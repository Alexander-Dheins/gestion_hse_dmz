import { useState } from 'react';
import { Plus, Upload, Download, Search, AlertTriangle, Check } from 'lucide-react';
import { useStore, nombreUnidad, fmtFecha, hoy } from '../../store.jsx';
import { Card, Modal, Field, Badge, Empty } from '../../components/ui.jsx';
import { CARGOS_HSE, CATEGORIAS_EQ, CODIGOS } from '../../data/equipo.js';
import { leerRoster, rangos, ESTANDAR } from '../../lib/importRoster.js';
import { pad, norm, diasEntre, diasContrato, sedeCorta, colorSede, MESES } from './comun.js';

export default function Equipo({ y, m }) {
  const { db, user, visibleUnits, update } = useStore();
  const h = hoy();
  const editor = ['gerente', 'lider', 'analista'].includes(user.rol);
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('Activo');
  const [form, setForm] = useState(null);
  const [importar, setImportar] = useState(false);
  const ums = db.unidades.filter((u) => u.tipo !== 'taller');
  const todas = visibleUnits.length === db.unidades.length;
  const nDias = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const ini = `${y}-${pad(m + 1)}-01`; const fin = `${y}-${pad(m + 1)}-${pad(nDias)}`;
  const diasMes = (pid, pred) => (db.programacion || []).filter((a) => a.personaId === pid && pred(a) && a.desde <= fin && a.hasta >= ini)
    .reduce((s, a) => s + diasEntre(a.desde < ini ? ini : a.desde, a.hasta > fin ? fin : a.hasta), 0);

  const lista = (db.equipo || []).filter((e) => (!estado || e.estado === estado) && (!q || norm(`${e.nombre} ${e.id} ${e.cargo} ${e.especialidad}`).includes(norm(q)))
    && (todas || visibleUnits.includes(e.sedeBase) || e.homologaciones.some((x) => visibleUnits.includes(x))))
    .sort((a, b) => CARGOS_HSE.indexOf(a.cargo) - CARGOS_HSE.indexOf(b.cargo) || a.nombre.localeCompare(b.nombre));

  const guardar = (f) => {
    update((d) => {
      const i = d.equipo.findIndex((x) => x.id === f.id);
      if (i >= 0 && !f.nuevo) d.equipo[i] = { ...d.equipo[i], ...f };
      else d.equipo.push({ ...f });
      delete d.equipo.find((x) => x.id === f.id).nuevo;
    }, `${f.nuevo ? 'Integrante agregado al equipo HSE' : 'Equipo HSE actualizado'}: ${f.id} · ${f.nombre}`);
    setForm(null);
  };
  const nuevoId = () => { const n = Math.max(0, ...(db.equipo || []).map((e) => parseInt(e.id.replace(/\D/g, ''), 10) || 0)) + 1; return `HSE-${String(n).padStart(3, '0')}`; };

  return (
    <>
      <div className="toolbar">
        <div className="search"><Search size={15} /><input placeholder="Buscar por nombre, código o especialidad" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select value={estado} onChange={(e) => setEstado(e.target.value)} aria-label="Estado"><option value="Activo">Activos</option><option value="Cesado">Cesados</option><option value="">Todos</option></select>
        <span className="grow" />
        {editor && <>
          <button className="btn" onClick={() => setImportar(true)}><Upload size={15} /> Importar roster (Excel)</button>
          <button className="btn btn-primary" onClick={() => setForm({ nuevo: true, id: nuevoId(), nombre: '', cargo: 'Supervisor HSE', categoria: 'Intermitente', estado: 'Activo', sedeBase: null, departamento: '', especialidad: '', contratoFin: null, homologaciones: [], usuarioId: null })}><Plus size={16} /> Agregar</button>
        </>}
      </div>
      <Card>
        {lista.length === 0 ? <Empty>No hay integrantes con estos filtros.</Empty> : (
          <div className="table-wrap">
            <table className="table compact eq-tabla">
              <thead>
                <tr><th>Código</th><th>Nombre</th><th>Cargo</th><th>Categoría</th><th>Sede base</th>
                  {ums.map((u) => <th key={u.id} className="eq-h" title={`Homologado en ${u.nombre}`}>{sedeCorta(db, u.id)}</th>)}
                  <th>Contrato</th><th title={`Días en sede en ${MESES[m].toLowerCase()}`}>Días en sede</th><th title="Compensación, descanso, vacaciones o descanso médico">Días de descanso</th></tr>
              </thead>
              <tbody>
                {lista.map((e) => {
                  const dc = diasContrato(e, h);
                  return (
                    <tr key={e.id} className={editor ? 'clickable' : ''} onClick={() => editor && setForm({ ...e })}>
                      <td className="nowrap">{e.id}</td>
                      <td><strong>{e.nombre}</strong>{e.estado !== 'Activo' && <> <Badge tone="muted">Cesado</Badge></>}<div className="muted small">{[e.especialidad, e.departamento].filter(Boolean).join(' · ')}</div></td>
                      <td>{e.cargo}</td><td>{e.categoria}</td>
                      <td>{e.sedeBase ? <span className="eq-sede"><i style={{ background: colorSede(db, e.sedeBase) }} />{sedeCorta(db, e.sedeBase)}</span> : <span className="muted">Rotativo</span>}</td>
                      {ums.map((u) => <td key={u.id} className="eq-h">{e.homologaciones.includes(u.id) ? <Check size={15} className="txt-ok" /> : <span className="muted">·</span>}</td>)}
                      <td className="nowrap">{e.contratoFin ? <span className={dc < 0 ? 'txt-bad' : dc <= 30 ? 'txt-warn' : ''}>{fmtFecha(e.contratoFin)}{dc != null && dc <= 30 && <> <AlertTriangle size={12} /></>}</span> : <span className="muted">Indeterminado</span>}</td>
                      <td>{diasMes(e.id, (a) => !CODIGOS[a.codigo]) || ''}</td>
                      <td>{diasMes(e.id, (a) => ['COM', 'DES', 'VAC', 'DM'].includes(a.codigo)) || ''}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted small" style={{ marginBottom: 0 }}>La homologación indica en qué unidades mineras puede trabajar cada persona. El roster avisa si asignas a alguien en una unidad donde no está homologado. No se guardan DNI, correo ni celular.</p>
      </Card>
      {form && <Integrante f={form} onClose={() => setForm(null)} onSave={guardar} />}
      {importar && <ImportarRoster onClose={() => setImportar(false)} />}
    </>
  );
}

function Integrante({ f: inicial, onClose, onSave }) {
  const { db } = useStore();
  const [f, setF] = useState(inicial);
  const set = (o) => setF({ ...f, ...o });
  const ok = f.nombre.trim() && f.id.trim() && (!f.nuevo || !(db.equipo || []).some((e) => e.id === f.id));
  return (
    <Modal title={f.nuevo ? 'Agregar al equipo HSE' : `${f.id} · ${f.nombre}`} onClose={onClose}
      footer={<><span className="grow" /><button className="btn" onClick={onClose}>Cancelar</button><button className="btn btn-primary" disabled={!ok} onClick={() => onSave({ ...f, nombre: f.nombre.trim() })}>Guardar</button></>}>
      <div className="form-2">
        <Field label="Código"><input value={f.id} disabled={!f.nuevo} onChange={(e) => set({ id: e.target.value.toUpperCase() })} /></Field>
        <Field label="Estado"><div className="seg">{['Activo', 'Cesado'].map((t) => <button key={t} type="button" className={f.estado === t ? 'on' : ''} onClick={() => set({ estado: t })}>{t}</button>)}</div></Field>
      </div>
      <Field label="Apellidos y nombres"><input value={f.nombre} onChange={(e) => set({ nombre: e.target.value })} /></Field>
      <div className="form-2">
        <Field label="Cargo"><select value={f.cargo} onChange={(e) => set({ cargo: e.target.value })}>{[...new Set([...CARGOS_HSE, f.cargo])].map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Categoría"><select value={f.categoria} onChange={(e) => set({ categoria: e.target.value })}>{[...new Set([...CATEGORIAS_EQ, f.categoria])].filter(Boolean).map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Sede base"><select value={f.sedeBase || ''} onChange={(e) => set({ sedeBase: e.target.value || null })}><option value="">Rotativo (sin sede fija)</option>{db.unidades.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</select></Field>
        <Field label="Fin de contrato"><input type="date" value={f.contratoFin || ''} onChange={(e) => set({ contratoFin: e.target.value || null })} /></Field>
        <Field label="Especialidad"><input value={f.especialidad || ''} onChange={(e) => set({ especialidad: e.target.value })} /></Field>
        <Field label="Departamento"><input value={f.departamento || ''} onChange={(e) => set({ departamento: e.target.value })} /></Field>
      </div>
      <Field label="Homologado en">
        <div className="eq-homo">
          {db.unidades.filter((u) => u.tipo !== 'taller').map((u) => (
            <label key={u.id} className={`eq-pill ${f.homologaciones.includes(u.id) ? 'on' : ''}`}>
              <input type="checkbox" checked={f.homologaciones.includes(u.id)} onChange={(e) => set({ homologaciones: e.target.checked ? [...f.homologaciones, u.id] : f.homologaciones.filter((x) => x !== u.id) })} />{u.nombre}
            </label>
          ))}
        </div>
      </Field>
    </Modal>
  );
}

async function descargarPlantilla(db) {
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  const anio = new Date().getFullYear(); const mes = new Date().getMonth();
  const n = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();
  const ums = db.unidades.filter((u) => u.tipo !== 'taller');
  const fijas = ['COD', 'ESTADO', 'APELLIDOS Y NOMBRES', 'CARGO', 'CONTRATO', 'DEPARTAMENTO', 'ESPECIALIDAD', 'CATEGORIA', ...ums.map((u) => u.id)];
  const cel = (value, extra = {}) => ({ value: value == null ? '' : String(value), type: String, ...extra });
  const head = { fontWeight: 'bold', backgroundColor: '#0E2A4D', color: '#FFFFFF' };
  const fila1 = [cel('ROSTER HSE', { fontWeight: 'bold' }), ...fijas.slice(1).map((x, i) => cel(i === 7 ? 'HOMOLOGACION' : '')), ...Array.from({ length: n }, (_, i) => cel(i === 0 ? MESES[mes].toUpperCase() : '', { fontWeight: 'bold' }))];
  const fila2 = [...fijas.map(() => cel('')), ...Array.from({ length: n }, (_, i) => cel(['DOMINGO', 'LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO'][new Date(Date.UTC(anio, mes, i + 1)).getUTCDay()]))];
  const fila3 = [...fijas.map((x) => cel(x, head)), ...Array.from({ length: n }, (_, i) => cel(pad(i + 1), head))];
  const ej = (cod, nom, cargo, cat, homo, patron) => [cel(cod), cel('ACTIVO'), cel(nom), cel(cargo), cel(''), cel('AREQUIPA'), cel('INGENIERIA INDUSTRIAL'), cel(cat), ...ums.map((u) => cel(homo.includes(u.id) ? 'X' : '')), ...Array.from({ length: n }, (_, i) => cel(patron(i)))];
  const filas = [fila1, fila2, fila3,
    ej('HSE-901', 'APELLIDO EJEMPLO UNO', 'SUPERVISOR HSE', 'INTERMITENTE', [ums[0].id], (i) => (i < 14 ? ums[0].id : i < 21 ? 'COM' : 'FFF/DES')),
    ej('HSE-902', 'APELLIDO EJEMPLO DOS', 'ASISTENTE HSE', 'STAFF', [ums[1].id], (i) => ([0, 6].includes(new Date(Date.UTC(anio, mes, i + 1)).getUTCDay()) ? 'FFF/DES' : 'OFI')),
  ];
  await writeExcelFile(filas, { sheet: 'ROSTER', columns: [...fijas.map((x, i) => ({ width: i === 2 ? 34 : i < 8 ? 16 : 6 })), ...Array.from({ length: n }, () => ({ width: 8 }))] }).toFile('plantilla_roster_hse.xlsx');
}

function ImportarRoster({ onClose }) {
  const { db, update } = useStore();
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [res, setRes] = useState(null);
  const [archivo, setArchivo] = useState(null);
  const [error, setError] = useState('');
  const [mapa, setMapa] = useState({});
  const sedes = db.unidades;

  const sugerir = (c) => {
    const u = sedes.find((x) => norm(x.id) === c || norm(x.nombre).includes(c));
    if (u) return u.id;
    if (['TALL', 'TAL', 'TALLER'].includes(c)) return 'T1';
    if (['CMA', 'OTR', 'OTROS'].includes(c)) return 'OFI';
    return '';
  };
  const leer = async (file, a = anio) => {
    if (!file) return;
    setError(''); setArchivo(file);
    try {
      const { default: readExcelFile } = await import('read-excel-file/browser');
      const r = leerRoster(await readExcelFile(file), a);
      if (!r) { setError('No encontré una hoja con las columnas COD y CARGO. Descarga la plantilla para ver el formato.'); setRes(null); return; }
      setRes(r);
      setMapa(Object.fromEntries(r.codigos.map((c) => [c, sugerir(c)])));
    } catch {
      setError('No se pudo leer el archivo. Debe ser un Excel (.xlsx).');
    }
  };
  const importar = () => {
    let n = 0;
    update((d) => {
      res.personas.forEach((p) => {
        const homologaciones = [...new Set(p.homoCodigos.map((c) => mapa[c]).filter((x) => x && !CODIGOS[x]))];
        const prev = d.equipo.find((e) => e.id === p.id) || d.equipo.find((e) => norm(e.nombre) === norm(p.nombre));
        const datos = { nombre: p.nombre, estado: p.estado, cargo: p.cargo, categoria: p.categoria || prev?.categoria || 'Intermitente', contratoFin: p.contratoFin, departamento: p.departamento, especialidad: p.especialidad, homologaciones: homologaciones.length ? homologaciones : prev?.homologaciones || [] };
        let pid;
        if (prev) { Object.assign(prev, datos); pid = prev.id; } else { d.equipo.push({ id: p.id, sedeBase: null, usuarioId: null, ...datos }); pid = p.id; }
        const rs = rangos(p.dias, mapa);
        if (!rs.length) return;
        const a = rs[0].desde; const b = rs[rs.length - 1].hasta;
        // Reemplaza lo que tenía en el rango importado (recortando lo que queda afuera)
        const nuevos = [];
        d.programacion = d.programacion.flatMap((x) => {
          if (x.personaId !== pid || x.hasta < a || x.desde > b) return [x];
          const out = [];
          if (x.desde < a) out.push({ ...x, hasta: new Date(Date.parse(a) - 86400000).toISOString().slice(0, 10) });
          if (x.hasta > b) nuevos.push({ ...x, desde: new Date(Date.parse(b) + 86400000).toISOString().slice(0, 10) });
          return out;
        });
        let k = d.programacion.length + 1;
        const sid = () => { let id; do { id = `RS-${String(k++).padStart(4, '0')}`; } while (d.programacion.some((x) => x.id === id) || nuevos.some((x) => x.id === id)); return id; };
        nuevos.forEach((x) => { x.id = sid(); d.programacion.push(x); });
        rs.forEach((r) => { d.programacion.push({ id: sid(), personaId: pid, codigo: r.codigo, funcion: CODIGOS[r.codigo] ? '' : (db.unidades.find((u) => u.id === r.codigo)?.tipo === 'taller' ? 'Monitor HSE de taller' : 'Supervisor HSE de servicio'), turno: 'Día', paradaId: null, desde: r.desde, hasta: r.hasta, nota: 'Importado del roster' }); n++; });
      });
    }, `Roster importado desde ${archivo.name}: ${res.personas.length} personas`);
    onClose();
    return n;
  };
  const sinMapa = res ? res.codigos.filter((c) => !mapa[c]) : [];
  const conDias = res ? res.personas.filter((p) => Object.keys(p.dias).length).length : 0;
  return (
    <Modal wide title="Importar roster del equipo HSE" onClose={onClose}
      footer={<>
        <button className="btn" onClick={() => descargarPlantilla(db)}><Download size={15} /> Descargar plantilla</button>
        <span className="grow" />
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className="btn btn-primary" disabled={!res?.personas.length} onClick={importar}>Importar {res?.personas.length || ''} personas</button>
      </>}>
      <p className="muted" style={{ marginTop: 0 }}>Sube el Excel del roster: una fila por persona (COD, ESTADO, APELLIDOS Y NOMBRES, CARGO, CONTRATO, CATEGORÍA, columnas de homologación con «X») y una columna por día con su código. Los códigos OFI, COM, FFF/DES, VAC y DM/PER se reconocen solos; los de cada cliente los asocias a una sede. No se importan DNI, correo ni celular.</p>
      <div className="form-2">
        <Field label="Archivo (.xlsx)"><input type="file" accept=".xlsx" onChange={(e) => leer(e.target.files?.[0])} /></Field>
        <Field label="Año del primer mes del roster"><input type="number" value={anio} onChange={(e) => { const a = Number(e.target.value); setAnio(a); if (archivo) leer(archivo, a); }} /></Field>
      </div>
      {error && <p className="note"><AlertTriangle size={14} /> {error}</p>}
      {res && <>
        <p><strong>{res.personas.length}</strong> personas en la hoja «{res.hoja}» · {conDias} con días programados{res.desde ? ` del ${fmtFecha(res.desde)} al ${fmtFecha(res.hasta)}` : ''}.</p>
        {res.codigos.length > 0 && <>
          <h4 className="eq-sub">Asocia cada código del Excel a una sede</h4>
          <div className="eq-mapa">
            {res.codigos.map((c) => (
              <label key={c}><code>{c}</code>
                <select value={mapa[c] || ''} onChange={(e) => setMapa({ ...mapa, [c]: e.target.value })}>
                  <option value="">No importar</option>
                  <optgroup label="Sedes">{sedes.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</optgroup>
                  <optgroup label="Otros">{Object.entries(CODIGOS).map(([k, v]) => <option key={k} value={k}>{k} · {v.nombre}</option>)}</optgroup>
                </select>
              </label>
            ))}
          </div>
          {sinMapa.length > 0 && <p className="muted small">Los días con {sinMapa.join(', ')} no se importarán.</p>}
        </>}
        <div className="table-wrap" style={{ maxHeight: 260 }}>
          <table className="table compact">
            <thead><tr><th>Código</th><th>Nombre</th><th>Cargo</th><th>Estado</th><th>Homologado</th><th>Bloques del roster</th></tr></thead>
            <tbody>
              {res.personas.slice(0, 200).map((p) => {
                const rs = rangos(p.dias, mapa);
                return (
                  <tr key={p.fila}>
                    <td>{p.id}</td><td>{p.nombre}</td><td>{p.cargo}</td><td>{p.estado}</td>
                    <td className="small">{p.homoCodigos.map((c) => (mapa[c] ? nombreUnidad(db, mapa[c]).replace('U.M. ', '') : c)).join(', ')}</td>
                    <td className="small">{rs.slice(0, 4).map((r) => `${r.codigo} ${fmtFecha(r.desde).slice(0, 5)}–${fmtFecha(r.hasta).slice(0, 5)}`).join(' · ')}{rs.length > 4 ? ` · +${rs.length - 4}` : ''}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </>}
      {!res && <p className="muted small">¿No tienes el formato? Descarga la plantilla (botón de abajo a la izquierda). Los códigos estándar son {Object.keys(ESTANDAR).filter((k) => k.length <= 7).join(', ')}.</p>}
    </Modal>
  );
}
