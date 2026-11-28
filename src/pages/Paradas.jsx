import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useStore, can, fmtFecha, nombreUnidad, nombreUsuario } from '../store.jsx';
import { Badge, Card, PageHeader, Progress, Modal, Field, Empty } from '../components/ui.jsx';

export const CATEGORIAS_PARADA = ['Parada de planta (PDP)', 'Proyecto', 'Mantenimiento programado'];
export const categoriaDe = (p) => p.categoria || CATEGORIAS_PARADA[0];
const TONO_ESTADO = { 'En curso': 'info', Planificada: 'muted', Cerrada: 'ok' };

export function TablaParadas({ lista, mostrarUnidad = true }) {
  const { db } = useStore();
  if (!lista.length) return <Empty>No hay paradas ni proyectos para mostrar.</Empty>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th>Código</th><th>Equipo y trabajo</th>{mostrarUnidad && <th>Unidad</th>}<th>Tipo</th><th>Fechas</th><th>Avance</th><th>Estado</th></tr></thead>
        <tbody>
          {lista.map((p) => (
            <tr key={p.id}>
              <td><Link to={`/paradas/${p.id}`} className="link">{p.id}</Link></td>
              <td><strong>{p.equipo}</strong><div className="muted small">{p.tipo} · Resp. {nombreUsuario(db, p.jefe)}</div></td>
              {mostrarUnidad && <td><Link to={`/unidades/${p.unidad}`} className="link-plain">{nombreUnidad(db, p.unidad)}</Link></td>}
              <td className="small">{categoriaDe(p)}</td>
              <td className="nowrap">{fmtFecha(p.inicio)} – {fmtFecha(p.fin)}</td>
              <td style={{ minWidth: 110 }}><Progress value={p.avance} /><span className="small muted">{p.avance}%</span></td>
              <td><Badge tone={TONO_ESTADO[p.estado]}>{p.estado}</Badge></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function NuevaParada({ unidad, onClose }) {
  const { db, user, visibleUnits, update } = useStore();
  const hoy = new Date().toISOString().slice(0, 10);
  const unidades = visibleUnits.filter((u) => !u.startsWith('T'));
  const [nueva, setNueva] = useState({ unidad: unidad || unidades[0], categoria: CATEGORIAS_PARADA[0], equipo: '', tipo: '', inicio: hoy, fin: hoy, tareas: 'Bloqueo de energías\nIzaje de componentes' });
  const ok = nueva.equipo.trim() && nueva.fin >= nueva.inicio;
  const guardar = () => {
    if (!ok) return;
    update((d) => {
      const n = Math.max(0, ...d.paradas.map((p) => parseInt(p.id.split('-')[2], 10))) + 1;
      d.paradas.push({
        id: `P-2026-${String(n).padStart(3, '0')}`, unidad: nueva.unidad, categoria: nueva.categoria, equipo: nueva.equipo.trim(), tipo: nueva.tipo, inicio: nueva.inicio, fin: nueva.fin,
        estado: 'Planificada', avance: 0, jefe: user.rol === 'sup_mant' ? user.id : 'u7', hse: null, cuadrilla: [],
        tareas: nueva.tareas.split('\n').map((t) => t.trim()).filter(Boolean),
        checklist: ['Personal acreditado y con EMO vigente', 'IPERC de la parada aprobado', 'Matriz de bloqueo (LOTO) validada por planta', 'Plan de izaje crítico firmado', 'Monitoreo de gases calibrado', 'Rescate en espacio confinado coordinado'].map((item) => ({ item, ok: false })),
      });
    }, `${nueva.categoria === 'Proyecto' ? 'Proyecto' : 'Parada'} planificada en ${nombreUnidad(db, nueva.unidad)}: ${nueva.equipo.trim()}`);
    onClose();
  };
  return (
    <Modal title={unidad ? `Planificar parada o proyecto · ${nombreUnidad(db, unidad)}` : 'Planificar parada o proyecto'} onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancelar</button><button className="btn btn-primary" disabled={!ok} onClick={guardar}>Guardar</button></>}>
      <div className="form-2">
        {!unidad && (
          <Field label="Unidad minera">
            <select value={nueva.unidad} onChange={(e) => setNueva({ ...nueva, unidad: e.target.value })}>
              {unidades.map((u) => <option key={u} value={u}>{nombreUnidad(db, u)}</option>)}
            </select>
          </Field>
        )}
        <Field label="Tipo"><select value={nueva.categoria} onChange={(e) => setNueva({ ...nueva, categoria: e.target.value })}>{CATEGORIAS_PARADA.map((c) => <option key={c}>{c}</option>)}</select></Field>
      </div>
      <Field label="Equipo o área"><input value={nueva.equipo} onChange={(e) => setNueva({ ...nueva, equipo: e.target.value })} placeholder="Molino de bolas 16'x24' (ML-02)" /></Field>
      <Field label="Trabajo a realizar"><input value={nueva.tipo} onChange={(e) => setNueva({ ...nueva, tipo: e.target.value })} placeholder="Cambio de lainas" /></Field>
      <div className="form-2">
        <Field label="Inicio"><input type="date" value={nueva.inicio} onChange={(e) => setNueva({ ...nueva, inicio: e.target.value })} /></Field>
        <Field label="Fin"><input type="date" value={nueva.fin} min={nueva.inicio} onChange={(e) => setNueva({ ...nueva, fin: e.target.value })} /></Field>
      </div>
      <Field label="Tareas críticas (una por línea)"><textarea rows={4} value={nueva.tareas} onChange={(e) => setNueva({ ...nueva, tareas: e.target.value })} /></Field>
    </Modal>
  );
}

export default function Paradas() {
  const { db, user, inScope } = useStore();
  const [filtro, setFiltro] = useState('todas');
  const [nueva, setNueva] = useState(false);
  const lista = db.paradas
    .filter((p) => inScope(p.unidad))
    .filter((p) => filtro === 'todas' || p.estado === filtro)
    .sort((a, b) => b.inicio.localeCompare(a.inicio));

  return (
    <>
      <PageHeader title="Paradas de planta" subtitle="Todas las paradas (PDP) y proyectos de las unidades mineras. Para ver solo los de una unidad, entra a la unidad desde «Unidades mineras»."
        actions={can(user, 'parada.crear') && <button className="btn btn-primary" onClick={() => setNueva(true)}><Plus size={16} /> Planificar parada</button>} />
      <div className="tabs">
        {['todas', 'En curso', 'Planificada', 'Cerrada'].map((t) => (
          <button key={t} className={filtro === t ? 'active' : ''} onClick={() => setFiltro(t)}>{t === 'todas' ? 'Todas' : t}</button>
        ))}
      </div>
      <Card><TablaParadas lista={lista} /></Card>
      {nueva && <NuevaParada onClose={() => setNueva(false)} />}
    </>
  );
}
