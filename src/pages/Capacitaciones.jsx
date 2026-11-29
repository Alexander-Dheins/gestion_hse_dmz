import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProgramaAnual from '../components/ProgramaAnual.jsx';
import { avancePrograma } from '../data/programas.js';
import { valoracion } from '../lib/sgsst.js';
import { Barras, SERIE } from '../components/charts.jsx';
import { Stat } from '../components/ui.jsx';
import { Plus, FileText } from 'lucide-react';
import { FormatoModal } from '../components/Formato.jsx';
import { fmtAsistencia } from '../formatos.jsx';
import { useStore, can, fmtFecha, nombreUnidad, nextId, hoy } from '../store.jsx';
import { Badge, Card, PageHeader, Modal, Field, Empty } from '../components/ui.jsx';

export default function Capacitaciones() {
  const { user } = useStore();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'programa';
  return (
    <>
      <PageHeader title="Capacitaciones" subtitle="Programa anual de capacitación, entrenamiento y concientización, sus indicadores (IC-01 a IC-08), la matriz de grupos de exposición (GES) y el registro de sesiones por unidad." />
      <div className="tabs tabs-main">
        {[['programa', 'Programa anual'], ['indicadores', 'Indicadores'], ['ges', 'Matriz GES'], ['sesiones', 'Sesiones por unidad']].map(([k, l]) => <button key={k} className={tab === k ? 'active' : ''} onClick={() => setParams(k === 'programa' ? {} : { tab: k })}>{l}</button>)}
      </div>
      {tab === 'programa' && <ProgramaCap editor={['gerente', 'lider', 'analista', 'asistente'].includes(user.rol)} />}
      {tab === 'indicadores' && <IndicadoresCap />}
      {tab === 'ges' && <MatrizGes />}
      {tab === 'sesiones' && <Sesiones />}
    </>
  );
}

function Sesiones() {
  const { db, user, inScope, visibleUnits, update } = useStore();
  const [nueva, setNueva] = useState(null);
  const [formato, setFormato] = useState(null);
  const lista = db.capacitaciones.filter((c) => inScope(c.unidad)).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const guardar = () => {
    if (!nueva.tema.trim()) return;
    update((d) => { d.capacitaciones.push({ id: nextId(d.capacitaciones, 'CAP'), ...nueva, horas: +nueva.horas, asistentes: 0, estado: 'Programada' }); }, 'Capacitación programada');
    setNueva(null);
  };
  const ejecutar = (c) => update((d) => { const x = d.capacitaciones.find((y) => y.id === c.id); x.estado = 'Ejecutada'; x.asistentes = 10 + Math.floor(Math.random() * 10); }, `${c.tema}: asistencia registrada`);
  return (
    <>
      <div className="toolbar"><span className="muted small grow">Sesiones dictadas en cada unidad minera o taller, con su registro de asistencia.</span>{can(user, 'capacitacion.crear') && <button className="btn btn-primary" onClick={() => setNueva({ tema: '', unidad: visibleUnits[0], fecha: hoy(), horas: 4 })}><Plus size={16} /> Programar sesión</button>}</div>
      <Card>
        {lista.length === 0 && <Empty>Sin capacitaciones.</Empty>}
        <table className="table">
          <thead><tr><th>Código</th><th>Tema</th><th>Unidad</th><th>Fecha</th><th>Horas</th><th>Asistentes</th><th>Estado</th><th /></tr></thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td><td><strong>{c.tema}</strong></td><td>{nombreUnidad(db, c.unidad)}</td><td>{fmtFecha(c.fecha)}</td><td>{c.horas}</td><td>{c.asistentes}</td><td><Badge>{c.estado}</Badge></td>
                <td className="actions-cell">{c.estado === 'Programada' && can(user, 'capacitacion.crear') && <button className="btn btn-sm" onClick={() => ejecutar(c)}>Registrar asistencia</button>}<button className="btn btn-sm" onClick={() => setFormato(fmtAsistencia(db, c))}><FileText size={14} /> Formato</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {nueva && (
        <Modal title="Programar capacitación" onClose={() => setNueva(null)}
          footer={<><button className="btn" onClick={() => setNueva(null)}>Cancelar</button><button className="btn btn-primary" onClick={guardar}>Guardar</button></>}>
          <Field label="Tema"><input value={nueva.tema} onChange={(e) => setNueva({ ...nueva, tema: e.target.value })} /></Field>
          <div className="form-3">
            <Field label="Unidad"><select value={nueva.unidad} onChange={(e) => setNueva({ ...nueva, unidad: e.target.value })}>{visibleUnits.map((u) => <option key={u} value={u}>{nombreUnidad(db, u)}</option>)}</select></Field>
            <Field label="Fecha"><input type="date" value={nueva.fecha} onChange={(e) => setNueva({ ...nueva, fecha: e.target.value })} /></Field>
            <Field label="Horas"><input type="number" min="1" value={nueva.horas} onChange={(e) => setNueva({ ...nueva, horas: e.target.value })} /></Field>
          </div>
        </Modal>
      )}
      {formato && <FormatoModal doc={formato} onClose={() => setFormato(null)} />}
    </>
  );
}

const MESES_C = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'];

function ProgramaCap({ editor }) {
  const { db, update } = useStore();
  const [ej, setEj] = useState(null);
  const onCambio = (a, s, i, nuevo) => {
    if (nuevo === 'E' || nuevo === 'A') {
      const prog = /BRIGADA/i.test(a.grupo) ? db.capParams.brigadistas : /COMIT/i.test(a.grupo) ? db.capParams.csst : db.ges.reduce((s, g) => s + (Number(g.trabajadores) || 0), 0);
      setEj({ a, i, estado: nuevo, programados: prog, participantes: prog, evaluados: prog, aprobados: prog });
      return false;
    }
    if (a.registros?.[i]) {
      update((d) => { const x = d.programas.capacitacion.actividades.find((y) => y.id === a.id); x.estados._[i] = nuevo; delete x.registros[i]; }, `Capacitación «${a.nombre.slice(0, 40)}» ${MESES_C[i]}: ejecución anulada`);
      return false;
    }
    return true;
  };
  const guardar = () => {
    const r = { programados: +ej.programados, participantes: Math.min(+ej.participantes, +ej.programados), evaluados: +ej.evaluados, aprobados: Math.min(+ej.aprobados, +ej.evaluados) };
    update((d) => { const x = d.programas.capacitacion.actividades.find((y) => y.id === ej.a.id); x.estados._[ej.i] = ej.estado; x.registros = { ...(x.registros || {}), [ej.i]: r }; },
      `Capacitación «${ej.a.nombre.slice(0, 40)}» ${MESES_C[ej.i]}: ejecutada (${r.participantes}/${r.programados} participantes)`);
    setEj(null);
  };
  return (
    <>
      <ProgramaAnual programaId="capacitacion" editor={editor} onCambio={onCambio}
        extraFila={(a) => Object.keys(a.registros || {}).length > 0 && (
          <div className="aud-res">{Object.entries(a.registros).map(([i, r]) => <span key={i}><strong>{MESES_C[i]}:</strong> {r.participantes}/{r.programados} participantes · {r.aprobados}/{r.evaluados} aprobados</span>)}</div>
        )} />
      {ej && (
        <Modal title={`Registrar ejecución · ${MESES_C[ej.i]}`} onClose={() => setEj(null)}
          footer={<><button className="btn" onClick={() => setEj(null)}>Cancelar</button><button className="btn btn-primary" disabled={+ej.programados < 1} onClick={guardar}>Guardar</button></>}>
          <p className="muted" style={{ marginTop: 0 }}>{ej.a.nombre} · {ej.estado === 'E' ? 'ejecutada en su mes' : 'ejecutada fuera de su mes (aplazada)'}</p>
          <div className="form-2">
            <Field label="Trabajadores programados"><input type="number" min="1" value={ej.programados} onChange={(e) => setEj({ ...ej, programados: e.target.value })} /></Field>
            <Field label="Trabajadores que participaron"><input type="number" min="0" value={ej.participantes} onChange={(e) => setEj({ ...ej, participantes: e.target.value })} /></Field>
            <Field label="Evaluados"><input type="number" min="0" value={ej.evaluados} onChange={(e) => setEj({ ...ej, evaluados: e.target.value })} /></Field>
            <Field label={`Aprobados (nota ≥ ${db.capParams.notaMinima})`}><input type="number" min="0" value={ej.aprobados} onChange={(e) => setEj({ ...ej, aprobados: e.target.value })} /></Field>
          </div>
          <p className="muted small">Con estos datos se calculan la cobertura (IC-03), las horas-hombre (IC-04 y IC-05) y la aprobación (IC-06).</p>
        </Modal>
      )}
    </>
  );
}

export function indicadoresCap(db, mes = new Date().getMonth()) {
  const p = db.programas.capacitacion;
  const av = avancePrograma(p, { hasta: mes });
  const regs = [];
  p.actividades.forEach((a) => Object.entries(a.registros || {}).forEach(([i, r]) => { if (Number(i) <= mes) regs.push({ a, i: Number(i), ...r }); }));
  const sum = (l, k) => l.reduce((s, x) => s + (x[k] || 0), 0);
  const padron = db.ges.reduce((s, g) => s + (Number(g.trabajadores) || 0), 0);
  const hhAnual = db.ges.reduce((s, g) => s + (Number(g.trabajadores) || 0) * (Number(g.horas) || 0), 0);
  const hhEjec = regs.reduce((s, x) => s + x.participantes * (Number(x.a.campos.horas) || 0), 0);
  const hhProg = av.progAnual ? hhAnual * (av.prog / av.progAnual) : 0;
  const prom = (l, d) => (l.length ? (sum(l, 'participantes') / l.length / d) * 100 : null);
  const brig = regs.filter((x) => /BRIGADA/i.test(x.a.grupo));
  const csst = regs.filter((x) => /COMIT/i.test(x.a.grupo));
  return {
    padron, hhAnual, hhEjec, hhProg, av, regs,
    lista: [
      { cod: 'IC-01', nombre: 'Cumplimiento del programa', formula: '(N° capacitaciones ejecutadas / N° programadas) × 100', valor: av.pct, meta: 100, det: `${av.ejec} de ${av.prog} temas al mes` },
      { cod: 'IC-02', nombre: 'Cumplimiento en fecha', formula: '(N° ejecutadas en el mes programado / N° programadas) × 100', valor: av.prog ? (av.enFecha / av.prog) * 100 : 0, meta: 90, det: `${av.enFecha} en su mes · ${av.ejec - av.enFecha} aplazadas` },
      { cod: 'IC-03', nombre: 'Cobertura de personal', formula: '(N° trabajadores capacitados / N° trabajadores programados) × 100', valor: sum(regs, 'programados') ? (sum(regs, 'participantes') / sum(regs, 'programados')) * 100 : 0, meta: 90, det: `${sum(regs, 'participantes')} de ${sum(regs, 'programados')} trabajadores` },
      { cod: 'IC-04', nombre: 'Cumplimiento de horas-hombre', formula: '(HH ejecutadas / HH programadas) × 100', valor: hhProg ? (hhEjec / hhProg) * 100 : 0, meta: 100, det: `${Math.round(hhEjec).toLocaleString('es-PE')} de ${Math.round(hhProg).toLocaleString('es-PE')} HH` },
      { cod: 'IC-05', nombre: 'Horas promedio por trabajador', formula: 'HH ejecutadas / N° de trabajadores del padrón', valor: padron ? hhEjec / padron : 0, unidad: 'h', meta: padron ? hhProg / padron : 0, det: `Programado a la fecha: ${(padron ? hhProg / padron : 0).toFixed(1)} h por trabajador` },
      { cod: 'IC-06', nombre: 'Aprobación', formula: '(N° trabajadores aprobados / N° evaluados) × 100', valor: sum(regs, 'evaluados') ? (sum(regs, 'aprobados') / sum(regs, 'evaluados')) * 100 : 0, meta: 90, det: `${sum(regs, 'aprobados')} de ${sum(regs, 'evaluados')} evaluados` },
      { cod: 'IC-07', nombre: 'Brigadistas capacitados', formula: '(N° brigadistas capacitados / N° designados) × 100', valor: prom(brig, db.capParams.brigadistas), meta: 100, det: `${db.capParams.brigadistas} brigadistas designados · ${brig.length} temas dictados` },
      { cod: 'IC-08', nombre: 'Miembros del CSST capacitados', formula: '(N° miembros capacitados / N° titulares y suplentes) × 100', valor: prom(csst, db.capParams.csst), meta: 100, det: `${db.capParams.csst} miembros del comité · ${csst.length} temas dictados` },
    ],
  };
}

function IndicadoresCap() {
  const { db } = useStore();
  const mes = new Date().getMonth();
  const ic = indicadoresCap(db, mes);
  return (
    <>
      <div className="stats">
        <Stat label="Padrón de trabajadores" value={ic.padron.toLocaleString('es-PE')} hint="Según la matriz GES" />
        <Stat label="HH de capacitación del año" value={Math.round(ic.hhAnual).toLocaleString('es-PE')} hint="Programadas en la matriz GES" />
        <Stat label="HH ejecutadas" value={Math.round(ic.hhEjec).toLocaleString('es-PE')} hint={`al mes de ${MESES_C[mes].toLowerCase()}`} />
        <Stat label="Temas ejecutados" value={`${ic.av.ejec} de ${ic.av.prog}`} hint={`${ic.av.atras} atrasados`} tone={ic.av.atras ? 'warn' : 'ok'} />
      </div>
      <div className="ic-grid">
        {ic.lista.map((x) => {
          const pct = x.unidad ? (x.meta ? (x.valor / x.meta) * 100 : 0) : x.valor;
          const v = x.valor == null ? null : valoracion(pct);
          const plan = v && ['Regular', 'Bajo', 'Deficiente'].includes(v.nombre);
          return (
            <div key={x.cod} className={`ic-card ${v ? v.tono : ''}`}>
              <div className="ic-top"><span className="ic-cod">{x.cod}</span>{v && <Badge tone={v.tono}>{v.nombre}</Badge>}</div>
              <strong className="ic-nom">{x.nombre}</strong>
              <span className="ic-val">{x.valor == null ? '—' : x.unidad ? `${x.valor.toFixed(1)} ${x.unidad}` : `${Math.round(x.valor)}%`}<small> meta {x.unidad ? `${x.meta.toFixed(1)} ${x.unidad}` : `${x.meta}%`}</small></span>
              <span className="muted small">{x.det}</span>
              <span className="ic-f">{x.formula}</span>
              {plan && <Link className="link small" to="/planes">Requiere plan de acción →</Link>}
            </div>
          );
        })}
      </div>
      <Card title="IC-01 · Cumplimiento mensual del programa">
        <Barras etiquetas={MESES_C} alto={210}
          series={[{ nombre: 'Programadas', color: SERIE[0], valores: ic.av.porMes.map((m) => m.prog) }, { nombre: 'Ejecutadas', color: SERIE[2], valores: ic.av.porMes.map((m, i) => (i <= mes ? m.ejec : 0)) }]} />
      </Card>
      <p className="muted small">Escala de valoración: excelente ≥ 95 %, bueno ≥ 85 %, regular ≥ 70 %, bajo ≥ 50 %, deficiente menos de 50 %. Si el resultado es regular, bajo o deficiente se registra un plan de acción.</p>
    </>
  );
}

function MatrizGes() {
  const { db, user, update } = useStore();
  const editor = ['gerente', 'lider', 'analista', 'asistente'].includes(user.rol);
  const [f, setF] = useState(() => ({ ges: db.ges.map((g) => ({ ...g })), par: { ...db.capParams } }));
  const total = f.ges.reduce((s, g) => s + (Number(g.trabajadores) || 0), 0);
  const hh = f.ges.reduce((s, g) => s + (Number(g.trabajadores) || 0) * (Number(g.horas) || 0), 0);
  const set = (i, k, v) => setF({ ...f, ges: f.ges.map((g, j) => (j === i ? { ...g, [k]: v } : g)) });
  const guardar = () => update((d) => { d.ges = f.ges.map((g) => ({ ...g, trabajadores: Number(g.trabajadores) || 0, horas: Number(g.horas) || 0 })); d.capParams = { brigadistas: +f.par.brigadistas, csst: +f.par.csst, notaMinima: +f.par.notaMinima }; }, 'Matriz GES y parámetros de capacitación actualizados');
  return (
    <>
      <Card title="Clasificación del personal por grupos de exposición similar (GES)" actions={editor && <button className="btn btn-sm btn-primary" onClick={guardar}>Guardar cambios</button>}>
        <div className="table-wrap">
          <table className="table compact">
            <thead><tr><th>Código</th><th>Grupo</th><th>Temas prioritarios</th><th className="right" style={{ width: 110 }}>Trabajadores</th><th className="right">% del padrón</th><th className="right" style={{ width: 110 }}>Horas/año</th><th className="right">HH anuales</th></tr></thead>
            <tbody>
              {f.ges.map((g, i) => (
                <tr key={g.codigo}>
                  <td className="nowrap"><strong>{g.codigo}</strong></td>
                  <td>{g.nombre}<div className="muted small">{g.criterio.slice(0, 120)}{g.criterio.length > 120 ? '…' : ''}</div></td>
                  <td className="small">{g.temas.slice(0, 110)}{g.temas.length > 110 ? '…' : ''}</td>
                  <td className="right">{editor ? <input type="number" min="0" className="num" value={g.trabajadores} onChange={(e) => set(i, 'trabajadores', e.target.value)} /> : g.trabajadores}</td>
                  <td className="right">{total ? Math.round(((Number(g.trabajadores) || 0) / total) * 100) : 0}%</td>
                  <td className="right">{editor ? <input type="number" min="0" className="num" value={g.horas} onChange={(e) => set(i, 'horas', e.target.value)} /> : g.horas}</td>
                  <td className="right">{((Number(g.trabajadores) || 0) * (Number(g.horas) || 0)).toLocaleString('es-PE')}</td>
                </tr>
              ))}
              <tr className="tr-total"><td colSpan={3}>Total del padrón</td><td className="right">{total.toLocaleString('es-PE')}</td><td className="right">100%</td><td /><td className="right">{hh.toLocaleString('es-PE')}</td></tr>
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="Parámetros de los indicadores">
        <div className="form-3">
          <Field label="Brigadistas designados (IC-07)"><input type="number" min="1" disabled={!editor} value={f.par.brigadistas} onChange={(e) => setF({ ...f, par: { ...f.par, brigadistas: e.target.value } })} /></Field>
          <Field label="Miembros del CSST, titulares y suplentes (IC-08)"><input type="number" min="1" disabled={!editor} value={f.par.csst} onChange={(e) => setF({ ...f, par: { ...f.par, csst: e.target.value } })} /></Field>
          <Field label="Nota mínima aprobatoria (IC-06)"><input type="number" min="0" max="20" disabled={!editor} value={f.par.notaMinima} onChange={(e) => setF({ ...f, par: { ...f.par, notaMinima: e.target.value } })} /></Field>
        </div>
        <p className="muted small">El padrón y las horas-hombre de esta matriz alimentan los indicadores IC-04 e IC-05.</p>
      </Card>
    </>
  );
}
