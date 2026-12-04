import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStore, nombreUnidad } from '../store.jsx';
import { Card, PageHeader, Stat, Empty } from '../components/ui.jsx';
import { Barras, BarrasH, Dona, Lineas, SERIE, COLOR_ESTADO } from '../components/charts.jsx';
import { MESES_C, ANIO } from '../data/seed3.js';
import { esBP } from '../data/racs.js';
import Hallazgos from './inspecciones/Hallazgos.jsx';

// Reporte de actos y condiciones subestándar (documentos TABLERO y TABLERO 2).
// Usa el mismo registro de hallazgos: un reporte se guarda una sola vez y se ve aquí y en Inspecciones.
const C_ACTO = SERIE[1];
const C_COND = SERIE[0];
const C_BP = SERIE[2];
const estadoAccion = (h) => (h.fechaCierre || h.avance >= 100 ? 'Cerrada' : h.avance > 0 ? 'En proceso' : 'Abierta');
const ESTADOS_ACC = ['Abierta', 'En proceso', 'Cerrada'];
const COLOR_ACC = { Abierta: COLOR_ESTADO.bad, 'En proceso': COLOR_ESTADO.warn, Cerrada: COLOR_ESTADO.ok };
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '—');

export default function ActosCondiciones() {
  const { db, inScope } = useStore();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'registro' ? 'registro' : 'estadisticas';
  const [mes, setMes] = useState('');
  const corto = (u) => nombreUnidad(db, u).replace('U.M. ', '').replace('DMZ ', '').replace(/ · .*/, '');
  const todos = db.hallazgos.filter((h) => inScope(h.sede) && h.fecha.startsWith(String(ANIO)));
  const base = todos.filter((h) => mes === '' || Number(h.fecha.slice(5, 7)) - 1 === Number(mes));
  const actos = base.filter((h) => h.clasificacion === 'Acto');
  const cond = base.filter((h) => h.clasificacion === 'Condición');
  const comb = base.filter((h) => h.clasificacion === 'Acto y condición');
  const bp = base.filter(esBP);
  const ac = [...actos, ...cond, ...comb];
  const abiertas = ac.filter((h) => estadoAccion(h) !== 'Cerrada');
  const sedes = [...new Set(ac.map((h) => h.sede))].sort();
  const porMes = (lista) => MESES_C.map((_, m) => lista.filter((h) => Number(h.fecha.slice(5, 7)) - 1 === m).length);
  const criticos = Object.entries(ac.filter((h) => h.riesgoCritico).reduce((o, h) => ({ ...o, [h.riesgoCritico]: (o[h.riesgoCritico] || 0) + 1 }), {}))
    .map(([etiqueta, valor]) => ({ etiqueta, valor })).sort((a, b) => b.valor - a.valor);

  return (
    <>
      <PageHeader title="Actos y condiciones" subtitle="Reporte de actos y condiciones inseguras / subestándar y buenas prácticas: se registran una sola vez y también se ven en Inspecciones." />
      <div className="tabs tabs-main">
        <button className={tab === 'estadisticas' ? 'active' : ''} onClick={() => setParams({}, { replace: true })}>Estadísticas</button>
        <button className={tab === 'registro' ? 'active' : ''} onClick={() => setParams({ tab: 'registro' }, { replace: true })}>Registro de reportes</button>
      </div>
      {tab === 'registro' ? <Hallazgos /> : (
        <>
          <div className="toolbar">
            <select value={mes} onChange={(e) => setMes(e.target.value)} aria-label="Mes"><option value="">Todo {ANIO}</option>{MESES_C.map((x, i) => <option key={x} value={i}>{x}</option>)}</select>
          </div>
          <div className="stats">
            <Stat label="Actos inseguros" value={actos.length} hint={`${pct(actos.length, ac.length)} de los reportes`} />
            <Stat label="Condiciones inseguras" value={cond.length} hint={`${pct(cond.length, ac.length)} de los reportes`} />
            <Stat label="Reportes combinados" value={comb.length} hint="Acto y condición en un mismo reporte" />
            <Stat label="Buenas prácticas" value={bp.length} tone="ok" />
            <Stat label="Total de reportes" value={ac.length + bp.length} />
            <Stat label="Acciones correctivas abiertas" value={abiertas.length} tone={abiertas.length ? 'warn' : 'ok'} hint={`${abiertas.filter((h) => h.plazo < new Date().toISOString().slice(0, 10)).length} fuera del plazo`} />
          </div>
          {ac.length + bp.length === 0 ? <Card><Empty>Sin reportes en el periodo y sedes elegidos.</Empty></Card> : (
            <div className="grid-2">
              <Card title="Actos y condiciones por ubicación">
                <Barras etiquetas={sedes.map(corto)} alto={220} series={[{ nombre: 'Actos', color: C_ACTO, valores: sedes.map((s) => actos.filter((h) => h.sede === s).length) }, { nombre: 'Condiciones', color: C_COND, valores: sedes.map((s) => cond.filter((h) => h.sede === s).length) }]} />
              </Card>
              <Card title="Reportes por mes">
                <Barras etiquetas={MESES_C} alto={220} series={[{ nombre: 'Actos', color: C_ACTO, valores: porMes(todos.filter((h) => h.clasificacion === 'Acto')) }, { nombre: 'Condiciones', color: C_COND, valores: porMes(todos.filter((h) => h.clasificacion === 'Condición')) }]} />
              </Card>
              <Card title="Estado de las acciones correctivas">
                <table className="table compact">
                  <thead><tr><th>Estado</th><th className="right">Actos</th><th className="right">Condiciones</th><th className="right">Total</th><th className="right">% actos</th><th className="right">% condiciones</th></tr></thead>
                  <tbody>
                    {ESTADOS_ACC.map((e) => {
                      const a = actos.filter((h) => estadoAccion(h) === e).length; const c = cond.filter((h) => estadoAccion(h) === e).length;
                      return <tr key={e}><td><i className="dot" style={{ background: COLOR_ACC[e] }} /> {e}</td><td className="right">{a}</td><td className="right">{c}</td><td className="right"><strong>{a + c}</strong></td><td className="right">{pct(a, actos.length)}</td><td className="right">{pct(c, cond.length)}</td></tr>;
                    })}
                    <tr className="tot"><td><strong>Total</strong></td><td className="right">{actos.length}</td><td className="right">{cond.length}</td><td className="right"><strong>{actos.length + cond.length}</strong></td><td /><td /></tr>
                  </tbody>
                </table>
                <Barras etiquetas={['Actos', 'Condiciones']} alto={170} series={ESTADOS_ACC.map((e) => ({ nombre: e, color: COLOR_ACC[e], valores: [actos, cond].map((l) => l.filter((h) => estadoAccion(h) === e).length) }))} />
              </Card>
              <Card title="Nivel de riesgo">
                <table className="table compact">
                  <thead><tr><th>Riesgo</th><th className="right">Actos</th><th className="right">Condiciones</th><th className="right">Combinados</th></tr></thead>
                  <tbody>{['Alto', 'Medio', 'Bajo'].map((r) => <tr key={r}><td>{r}</td><td className="right">{actos.filter((h) => h.riesgo === r).length}</td><td className="right">{cond.filter((h) => h.riesgo === r).length}</td><td className="right">{comb.filter((h) => h.riesgo === r).length}</td></tr>)}</tbody>
                </table>
                <span className="lbl-up" style={{ marginTop: 12 }}>Riesgos críticos asociados</span>
                {criticos.length ? <BarrasH datos={criticos} color={SERIE[7]} /> : <Empty>Ningún reporte asociado a un riesgo crítico.</Empty>}
              </Card>
              <Card title="Reportes por turno">
                <Dona centro={ac.length} subcentro="reportes" datos={['Día', 'Noche'].map((t, i) => ({ etiqueta: t, valor: ac.filter((h) => (h.turno || 'Día') === t).length, color: [SERIE[3], SERIE[6]][i] }))} />
              </Card>
              <Card title="Buenas prácticas por mes">
                <Lineas etiquetas={MESES_C} alto={200} series={[{ nombre: 'Buenas prácticas', color: C_BP, valores: porMes(todos.filter(esBP)) }]} />
              </Card>
            </div>
          )}
        </>
      )}
    </>
  );
}
