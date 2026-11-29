import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, AlertTriangle, Moon } from 'lucide-react';
import { useStore, nombreUnidad, fmtFecha, hoy, nextId } from '../store.jsx';
import { Card, PageHeader, Modal, Field, Empty } from '../components/ui.jsx';
import { SERIE } from '../components/charts.jsx';
import { ROLES } from '../data/seed.js';
import { FUNCIONES } from '../data/programacion.js';
import Liderazgo from './programacion/Liderazgo.jsx';

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const pad = (n) => String(n).padStart(2, '0');
const diasEnMes = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
const corto = (nombre) => nombre.replace('Dra. ', '').split(' ').slice(0, 2).join(' ');
const sigla = (f) => ({ 'Líder HSE de guardia': 'Líder', 'Supervisor HSE de turno': 'Sup.', 'Responsable de parada': 'Parada', 'Responsable de taller': 'Taller' }[f] || f);
const diasEntre = (a, b) => Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 86400000) + 1;

export default function Programacion() {
  const { db, user, visibleUnits, update } = useStore();
  const h = hoy();
  const [ym, setYm] = useState({ y: Number(h.slice(0, 4)), m: Number(h.slice(5, 7)) - 1 });
  const [funcion, setFuncion] = useState('');
  const [persona, setPersona] = useState('');
  const [form, setForm] = useState(null);
  const [tab, setTab] = useState('calendario');
  const editor = user.rol !== 'trabajador';

  const { y, m } = ym;
  const nDias = diasEnMes(y, m);
  const ini = `${y}-${pad(m + 1)}-01`;
  const fin = `${y}-${pad(m + 1)}-${pad(nDias)}`;
  const offset = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7; // lunes = 0
  const mover = (d) => setYm(({ y: yy, m: mm }) => { const t = mm + d; return { y: yy + Math.floor(t / 12), m: ((t % 12) + 12) % 12 }; });

  const personas = db.usuarios.filter((u) => u.activo !== false && u.rol !== 'trabajador');
  const colorDe = (id) => SERIE[Math.max(0, db.usuarios.findIndex((u) => u.id === id)) % SERIE.length];
  const nombreDe = (id) => db.usuarios.find((u) => u.id === id)?.nombre || id;
  const delMes = (db.programacion || []).filter((a) => visibleUnits.includes(a.sede) && a.desde <= fin && a.hasta >= ini && (!funcion || a.funcion === funcion) && (!persona || a.personaId === persona));
  const delDia = (d) => delMes.filter((a) => a.desde <= d && a.hasta >= d).sort((a, b) => FUNCIONES.indexOf(a.funcion) - FUNCIONES.indexOf(b.funcion));
  const unaSede = visibleUnits.length === 1 ? visibleUnits[0] : null;
  const esUM = unaSede && db.unidades.find((u) => u.id === unaSede)?.tipo !== 'taller';

  // Resumen del mes: días asignados por persona (solo dentro del mes)
  const recorte = (a) => diasEntre(a.desde < ini ? ini : a.desde, a.hasta > fin ? fin : a.hasta);
  const resumen = Object.values(delMes.reduce((acc, a) => {
    acc[a.personaId] = acc[a.personaId] || { id: a.personaId, dias: 0, sedes: new Set(), funciones: new Set() };
    acc[a.personaId].dias += recorte(a);
    acc[a.personaId].sedes.add(a.sede);
    acc[a.personaId].funciones.add(a.funcion);
    return acc;
  }, {})).sort((a, b) => b.dias - a.dias);
  const cobertura = visibleUnits.filter((s) => db.unidades.find((u) => u.id === s)?.tipo !== 'taller').map((s) => {
    let con = 0;
    for (let d = 1; d <= nDias; d++) {
      const f = `${y}-${pad(m + 1)}-${pad(d)}`;
      if ((db.programacion || []).some((a) => a.sede === s && a.funcion === 'Líder HSE de guardia' && a.desde <= f && a.hasta >= f)) con++;
    }
    return { s, con };
  });

  const nuevo = (fecha) => editor && setForm({ id: null, personaId: personas[0]?.id || '', sede: unaSede || visibleUnits[0], funcion: 'Líder HSE de guardia', turno: 'Día', desde: fecha || ini, hasta: fecha || ini, nota: '' });
  const guardar = (f) => {
    update((d) => {
      if (f.id) Object.assign(d.programacion.find((x) => x.id === f.id), f);
      else d.programacion.push({ ...f, id: nextId(d.programacion, 'PG') });
    }, `${f.id ? 'Programación actualizada' : 'Asignación registrada'}: ${nombreDe(f.personaId)} · ${f.funcion} · ${nombreUnidad(db, f.sede)} del ${fmtFecha(f.desde)} al ${fmtFecha(f.hasta)}`);
    setForm(null);
  };
  const borrar = (f) => {
    update((d) => { d.programacion = d.programacion.filter((x) => x.id !== f.id); }, `Asignación eliminada: ${nombreDe(f.personaId)} · ${fmtFecha(f.desde)} al ${fmtFecha(f.hasta)}`);
    setForm(null);
  };

  const celdas = [...Array(offset).fill(null), ...Array.from({ length: nDias }, (_, i) => i + 1)];
  while (celdas.length % 7) celdas.push(null);

  return (
    <>
      <PageHeader title="Programación de líderes" subtitle="Quién está asignado cada día en cada sede: líderes HSE de guardia, supervisores de turno y responsables de parada o taller. Puedes registrar el mes actual, los siguientes y los meses pasados."
        actions={editor && tab === 'calendario' && <button className="btn btn-primary" onClick={() => nuevo(h.slice(0, 7) === ini.slice(0, 7) ? h : ini)}><Plus size={16} /> Asignar</button>} />
      <div className="tabs tabs-main">
        {[['calendario', 'Calendario'], ['liderazgo', 'Cumplimiento de liderazgo']].map(([k, l]) => <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      <div className="toolbar">
        <div className="cal-nav">
          <button className="icon-btn" onClick={() => mover(-1)} aria-label="Mes anterior"><ChevronLeft size={18} /></button>
          <strong>{MESES[m]} {y}</strong>
          <button className="icon-btn" onClick={() => mover(1)} aria-label="Mes siguiente"><ChevronRight size={18} /></button>
          <button className="btn btn-sm" onClick={() => setYm({ y: Number(h.slice(0, 4)), m: Number(h.slice(5, 7)) - 1 })}>Hoy</button>
        </div>
        {tab === 'calendario' && <>
        <select value={funcion} onChange={(e) => setFuncion(e.target.value)} aria-label="Función"><option value="">Todas las funciones</option>{FUNCIONES.map((f) => <option key={f}>{f}</option>)}</select>
        <select value={persona} onChange={(e) => setPersona(e.target.value)} aria-label="Persona"><option value="">Todas las personas</option>{personas.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</select>
        <span className="muted small">{unaSede ? nombreUnidad(db, unaSede) : `${visibleUnits.length} sedes · elige una arriba para ver su cobertura`}</span>
        </>}
      </div>
      {tab === 'liderazgo' ? <Liderazgo y={y} m={m} /> : (

      <div className="cal-wrap">
        <Card className="cal-card">
          <div className="cal">
            {DIAS.map((d) => <div key={d} className="cal-h">{d}</div>)}
            {celdas.map((d, i) => {
              if (!d) return <div key={`v${i}`} className="cal-d vacio" />;
              const f = `${y}-${pad(m + 1)}-${pad(d)}`;
              const lista = delDia(f);
              const sinLider = esUM && !funcion && !persona && !lista.some((a) => a.funcion === 'Líder HSE de guardia');
              return (
                <div key={f} className={`cal-d ${f === h ? 'hoy' : ''} ${f < h ? 'pasado' : ''} ${sinLider ? 'sin' : ''}`} onClick={() => nuevo(f)} role={editor ? 'button' : undefined}>
                  <span className="cal-n">{d}</span>
                  {sinLider && <span className="cal-sin"><AlertTriangle size={11} /> Sin líder</span>}
                  <div className="cal-chips">
                    {lista.slice(0, 4).map((a) => (
                      <button key={a.id} className="cal-chip" style={{ '--c': colorDe(a.personaId) }} title={`${nombreDe(a.personaId)} · ${a.funcion} · ${nombreUnidad(db, a.sede)} · turno ${a.turno.toLowerCase()} · ${fmtFecha(a.desde)} al ${fmtFecha(a.hasta)}`}
                        onClick={(e) => { e.stopPropagation(); if (editor) setForm({ ...a }); }}>
                        <b className="cal-f">{sigla(a.funcion)[0]}</b><span>{corto(nombreDe(a.personaId))}</span>{a.turno === 'Noche' && <Moon size={10} />}{!unaSede && <em>{nombreUnidad(db, a.sede).replace('U.M. ', '').replace('DMZ ', '')}</em>}
                      </button>
                    ))}
                    {lista.length > 4 && <span className="muted small">+{lista.length - 4} más</span>}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="cal-ley muted small"><span><b className="cal-f">L</b> Líder HSE de guardia</span><span><b className="cal-f">S</b> Supervisor HSE de turno</span><span><b className="cal-f">P</b> Responsable de parada</span><span><b className="cal-f">T</b> Responsable de taller</span><span><Moon size={11} /> Turno noche</span></p>
          <p className="muted small" style={{ margin: '4px 0 0' }}>Haz clic en un día para asignar a alguien desde esa fecha, o en un nombre para cambiar o quitar su asignación.</p>
        </Card>

        <div className="cal-side">
          <Card title={`Asignados en ${MESES[m].toLowerCase()}`}>
            {resumen.length === 0 && <Empty>Nadie asignado este mes.</Empty>}
            {resumen.map((r) => (
              <div key={r.id} className="cal-res">
                <i style={{ background: colorDe(r.id) }} />
                <div className="grow"><strong>{nombreDe(r.id)}</strong><span className="muted small">{[...r.funciones].join(' · ')}</span><span className="muted small">{[...r.sedes].map((s) => nombreUnidad(db, s)).join(' · ')}</span></div>
                <span className="cal-dias">{r.dias}<small>días</small></span>
              </div>
            ))}
          </Card>
          {cobertura.length > 0 && (
            <Card title="Cobertura de líder HSE">
              {cobertura.map(({ s, con }) => (
                <div key={s} className="cal-cob">
                  <span>{nombreUnidad(db, s)}</span>
                  <div className="bar-track"><div className="bar-fill" style={{ width: `${(con / nDias) * 100}%`, background: con === nDias ? '#15803d' : con ? '#d97706' : '#c0262d' }} /></div>
                  <span className="small nowrap">{con}/{nDias}</span>
                </div>
              ))}
            </Card>
          )}
        </div>
      </div>

      )}
      {form && <Asignacion f={form} personas={personas} onClose={() => setForm(null)} onSave={guardar} onDelete={borrar} />}
    </>
  );
}

function Asignacion({ f: inicial, personas, onClose, onSave, onDelete }) {
  const { db, visibleUnits } = useStore();
  const [f, setF] = useState(inicial);
  const ok = f.personaId && f.sede && f.desde && f.hasta >= f.desde;
  const cruces = (db.programacion || []).filter((a) => a.id !== f.id && a.personaId === f.personaId && a.desde <= f.hasta && a.hasta >= f.desde);
  return (
    <Modal title={f.id ? 'Asignación' : 'Asignar persona'} onClose={onClose}
      footer={<>
        {f.id && <button className="btn btn-ghost txt-bad" onClick={() => onDelete(f)}><Trash2 size={15} /> Quitar</button>}
        <span className="grow" />
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className="btn btn-primary" disabled={!ok} onClick={() => onSave(f)}>Guardar</button>
      </>}>
      <Field label="Persona">
        <select value={f.personaId} onChange={(e) => setF({ ...f, personaId: e.target.value })}>
          {personas.map((u) => <option key={u.id} value={u.id}>{u.nombre} · {ROLES[u.rol].nombre}</option>)}
        </select>
      </Field>
      <div className="form-2">
        <Field label="Sede">
          <select value={f.sede} onChange={(e) => setF({ ...f, sede: e.target.value })}>
            {visibleUnits.map((u) => <option key={u} value={u}>{nombreUnidad(db, u)}</option>)}
          </select>
        </Field>
        <Field label="Función"><select value={f.funcion} onChange={(e) => setF({ ...f, funcion: e.target.value })}>{FUNCIONES.map((x) => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Desde"><input type="date" value={f.desde} onChange={(e) => setF({ ...f, desde: e.target.value, hasta: f.hasta < e.target.value ? e.target.value : f.hasta })} /></Field>
        <Field label="Hasta"><input type="date" value={f.hasta} min={f.desde} onChange={(e) => setF({ ...f, hasta: e.target.value })} /></Field>
      </div>
      <div className="form-2">
        <Field label="Turno"><div className="seg">{['Día', 'Noche'].map((t) => <button key={t} type="button" className={f.turno === t ? 'on' : ''} onClick={() => setF({ ...f, turno: t })}>{t}</button>)}</div></Field>
        <Field label="Días">{f.hasta >= f.desde ? <input disabled value={`${diasEntre(f.desde, f.hasta)} días`} /> : <input disabled value="—" />}</Field>
      </div>
      <div className="quick-dias">
        {[7, 14, 21].map((n) => <button key={n} type="button" className="btn btn-sm" onClick={() => { const d = new Date(f.desde + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n - 1); setF({ ...f, hasta: d.toISOString().slice(0, 10) }); }}>{n} días</button>)}
      </div>
      <Field label="Nota (opcional)"><input value={f.nota} onChange={(e) => setF({ ...f, nota: e.target.value })} placeholder="Ej.: releva a Jorge Quispe por descanso" /></Field>
      {cruces.length > 0 && <p className="note"><AlertTriangle size={14} /> Esta persona ya está asignada en esas fechas: {cruces.map((a) => `${a.funcion} en ${nombreUnidad(db, a.sede)} (${fmtFecha(a.desde)} al ${fmtFecha(a.hasta)})`).join('; ')}.</p>}
    </Modal>
  );
}
