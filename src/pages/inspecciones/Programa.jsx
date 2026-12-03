import { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, X, FileText, User, Paperclip, ArrowRight, Archive } from 'lucide-react';
import { useStore, can, fmtFecha } from '../../store.jsx';
import { Card, Badge, Modal } from '../../components/ui.jsx';
import { estadoCelda, SEDE_NOMBRE } from '../../data/programaEvidencias.js';
import { Lineas, BarrasH, SERIE } from '../../components/charts.jsx';
import { SEDES_PROGRAMA, MESES_C, MESES, MES_ACTUAL } from '../../data/seed3.js';
import { cumplimientoPrograma, valoracion, VALORACIONES, rango } from '../../lib/sgsst.js';

const pc = (v) => `${v.toFixed(1)}%`;

export default function Programa() {
  const { db, user, update, todas, scopeUnits } = useStore();
  const prog = db.programaInsp;
  const sedesVis = SEDES_PROGRAMA.filter((s) => todas || scopeUnits.includes(s.id));
  const [sede, setSede] = useState(sedesVis.length > 1 ? 'todas' : sedesVis[0]?.id);
  const [resumen, setResumen] = useState(null);
  const editor = can(user, 'programa.editar');
  const ids = sede === 'todas' ? sedesVis.map((s) => s.id) : [sede];
  const hastaHoy = rango(0, MES_ACTUAL);
  const acum = cumplimientoPrograma(prog, { sedes: ids, meses: hastaHoy });
  const anual = cumplimientoPrograma(prog, { sedes: ids, meses: rango(0, 11) });
  const mesAnt = Math.max(0, MES_ACTUAL - 1);
  const delMes = cumplimientoPrograma(prog, { sedes: ids, meses: [mesAnt] });
  const val = valoracion(acum.pct);
  const actividades = prog.actividades.filter((a) => a.sedes.some((s) => ids.includes(s)));
  const categorias = [...new Set(actividades.map((a) => a.categoria))];

  const toggle = (a, s, m) => {
    if (!editor || m > MES_ACTUAL) return;
    update((d) => {
      const x = d.programaInsp.actividades.find((y) => y.id === a.id);
      x.ejec[s][m] = !x.ejec[s][m];
      x.registros = x.registros || {};
      x.registros[s] = x.registros[s] || {};
      if (x.ejec[s][m]) {
        const h = new Date().toISOString().slice(0, 10);
        const fin = new Date(Date.UTC(prog.anio, m + 1, 0)).toISOString().slice(0, 10);
        x.registros[s][m] = x.registros[s][m] || { fecha: fin < h ? fin : h, ejecutor: user.nombre, revisados: null, observados: 0, resultado: 'Conforme', observaciones: '', adjuntos: [] };
      } else if (x.registros[s][m] && !(x.registros[s][m].adjuntos || []).length) delete x.registros[s][m];
      d.programaInsp.actualizado = new Date().toISOString().slice(0, 10);
    }, `${a.nombre} · ${MESES[m]}: ${a.ejec[s][m] ? 'marcada como no ejecutada' : 'ejecutada'}`);
  };
  const abrir = (a, m) => setResumen({ id: a.id, m });

  const celda = (a, m) => {
    const sedesA = a.sedes.filter((s) => ids.includes(s));
    if (sede !== 'todas') {
      const s = sedesA[0];
      if (!s) return <td key={m} />;
      const p = a.plan[s][m]; const e = a.ejec[s][m];
      if (!p && !e) return <td key={m} className="pg-c vacio" onClick={() => editor && m <= MES_ACTUAL && abrir(a, m)} />;
      const cls = e ? (p ? 'ok' : 'extra') : m < MES_ACTUAL ? 'falta' : 'pend';
      return (
        <td key={m} className={`pg-c ${cls} clic`} onClick={() => abrir(a, m)}
          title={`${MESES[m]}: ${p ? 'programada' : 'no programada'}${e ? ' · ejecutada' : ''}`}>
          {e ? <Check size={13} /> : cls === 'falta' ? <X size={13} /> : 'P'}
        </td>
      );
    }
    const p = sedesA.filter((s) => a.plan[s][m]).length;
    const e = sedesA.filter((s) => a.ejec[s][m]).length;
    if (!p && !e) return <td key={m} className="pg-c vacio" />;
    const cls = m > MES_ACTUAL ? 'pend' : e >= p ? 'ok' : m < MES_ACTUAL ? 'falta' : 'pend';
    return <td key={m} className={`pg-c ${cls} clic`} onClick={() => abrir(a, m)} title={`${MESES[m]}: ${e} de ${p} ejecutadas · clic para ver el resumen`}>{m <= MES_ACTUAL ? `${e}/${p}` : p}</td>;
  };

  const porMes = rango(0, 11).map((m) => cumplimientoPrograma(prog, { sedes: ids, meses: [m] }));
  return (
    <>
      <div className="tab-intro">
        <p className="muted">Programa anual de inspecciones {prog.anio} · meta {prog.meta} % de ejecución · actualizado el {prog.actualizado} · haz clic en un mes para ver su cumplimiento, el documento de referencia y las evidencias</p>
        <div className="tabs" style={{ margin: 0 }}>
          {sedesVis.length > 1 && <button className={sede === 'todas' ? 'active' : ''} onClick={() => setSede('todas')}>Consolidado DMZ</button>}
          {sedesVis.map((s) => <button key={s.id} className={sede === s.id ? 'active' : ''} onClick={() => setSede(s.id)}>{s.nombre}</button>)}
        </div>
      </div>
      <div className="kpi-row">
        <div className="kpi"><span className="kpi-t">Cumplimiento acumulado</span><strong className={`${val.tono}-t`}>{pc(acum.pct)}</strong><span className="kpi-p">{acum.ejec} de {acum.prog} programadas a la fecha</span></div>
        <div className="kpi"><span className="kpi-t">Valoración (indicador I03)</span><strong className={`${val.tono}-t`}>{val.nombre}</strong><span className="kpi-p">{val.desc}</span></div>
        <div className="kpi"><span className="kpi-t">Cumplimiento de {MESES[mesAnt].toLowerCase()}</span><strong>{pc(delMes.pct)}</strong><span className="kpi-p">{delMes.ejec} de {delMes.prog}</span></div>
        <div className="kpi"><span className="kpi-t">Avance del programa anual</span><strong>{pc(anual.pct)}</strong><span className="kpi-p">{anual.prog - anual.ejec} inspecciones por ejecutar</span></div>
      </div>
      <div className="grid-2">
        <Card title="Cumplimiento mensual del programa">
          <Lineas etiquetas={hastaHoy.map((m) => MESES_C[m])} series={[{ nombre: '% ejecutado', color: SERIE[0], valores: hastaHoy.map((m) => (porMes[m].prog ? Math.round(porMes[m].pct * 10) / 10 : null)) }]} meta={prog.meta} formato={(v) => `${Math.round(v)}%`} />
        </Card>
        <Card title={`Cumplimiento por sede · acumulado a ${MESES[MES_ACTUAL].toLowerCase()}`}>
          <BarrasH datos={sedesVis.map((s) => ({ etiqueta: s.nombre, valor: Math.round(cumplimientoPrograma(prog, { sedes: [s.id], meses: hastaHoy }).pct * 10) / 10 }))} formato={(v) => `${v}%`} max={100} meta={prog.meta}
            color={SERIE[0]} />
          <p className="muted small">La línea marca la meta del {prog.meta} %.</p>
        </Card>
      </div>
      <Card title="Seguimiento del programa anual">
        <div className="table-wrap">
          <table className="table compact pg-table">
            <thead>
              <tr><th>Actividad</th><th>Frecuencia</th>{MESES_C.map((m, i) => <th key={m} className={`center ${i === MES_ACTUAL ? 'pg-hoy' : ''}`}>{m}</th>)}<th className="right">Prog.</th><th className="right">Ejec.</th><th className="right">%</th><th>Responsable</th></tr>
            </thead>
            <tbody>
              {categorias.map((c) => (
                <Fragment key={c}>
                  <tr className="pg-cat"><td colSpan={19}>{c}</td></tr>
                  {actividades.filter((a) => a.categoria === c).map((a) => {
                    const r = cumplimientoPrograma({ actividades: [a] }, { sedes: ids, meses: hastaHoy });
                    return (
                      <tr key={a.id}>
                        <td><strong>{a.nombre}</strong><div className="muted small">{a.sedes.filter((s) => ids.includes(s)).map((s) => SEDES_PROGRAMA.find((x) => x.id === s).nombre).join(', ')} · {a.area}</div></td>
                        <td className="small">{a.frecuencia}</td>
                        {rango(0, 11).map((m) => celda(a, m))}
                        <td className="right">{r.prog}</td><td className="right">{r.ejec}</td>
                        <td className="right"><Badge tone={valoracion(r.pct).tono}>{Math.round(r.pct)}%</Badge></td>
                        <td className="small">{a.inspector}</td>
                      </tr>
                    );
                  })}
                </Fragment>
              ))}
              <tr className="tr-total"><td colSpan={2}>Programado mensual</td>{porMes.map((x, m) => <td key={m} className="center">{x.prog}</td>)}<td className="right">{acum.prog}</td><td /><td /><td /></tr>
              <tr className="tr-total"><td colSpan={2}>Ejecutado mensual</td>{porMes.map((x, m) => <td key={m} className="center">{m <= MES_ACTUAL ? x.ejec : ''}</td>)}<td /><td className="right">{acum.ejec}</td><td /><td /></tr>
              <tr className="tr-total"><td colSpan={2}>% cumplimiento mensual</td>{porMes.map((x, m) => <td key={m} className="center">{m <= MES_ACTUAL && x.prog ? `${Math.round(x.pct)}%` : ''}</td>)}<td /><td /><td className="right">{Math.round(acum.pct)}%</td><td /></tr>
            </tbody>
          </table>
        </div>
        <div className="pg-leyenda">
          <span><i className="pg-c ok"><Check size={11} /></i> Ejecutada</span><span><i className="pg-c extra"><Check size={11} /></i> Ejecutada sin programar</span>
          <span><i className="pg-c falta"><X size={11} /></i> Programada no ejecutada</span><span><i className="pg-c pend">P</i> Programada pendiente</span>
        </div>
      </Card>
      {resumen && <ResumenMes a={prog.actividades.find((x) => x.id === resumen.id)} m={resumen.m} ids={ids} sede={sede} editor={editor} onToggle={toggle} onClose={() => setResumen(null)} />}
      <Card title="Criterios de valoración del cumplimiento">
        <table className="table compact">
          <thead><tr><th>Rango</th><th>Valoración</th><th>Descripción</th></tr></thead>
          <tbody>{VALORACIONES.map((v, i) => <tr key={v.nombre}><td>{i === 0 ? '95 % – 100 %' : i === 4 ? '< 50 %' : `${v.min} % – ${VALORACIONES[i - 1].min - 1} %`}</td><td><Badge tone={v.tono}>{v.nombre}</Badge></td><td>{v.desc}</td></tr>)}</tbody>
        </table>
        <p className="muted small">Fórmula: (N.º de actividades ejecutadas ÷ N.º de actividades programadas) × 100. Meta: {prog.meta} %.</p>
      </Card>
    </>
  );
}

// Resumen de un mes de una actividad: cumplimiento, documento de referencia, responsable y evidencias por sede
function ResumenMes({ a, m, ids, sede, editor, onToggle, onClose }) {
  const { db } = useStore();
  const navigate = useNavigate();
  const prog = db.programaInsp;
  const sedesA = a.sedes.filter((s) => ids.includes(s));
  const prg = sedesA.filter((s) => a.plan[s][m]).length;
  const ejc = sedesA.filter((s) => a.ejec[s][m]).length;
  const pct = prg ? Math.round((Math.min(ejc, prg) / prg) * 100) : null;
  const doc = a.documento || {};
  const verDetalle = () => navigate(`/inspecciones/programa/${a.id}?mes=${m}${sede !== 'todas' ? `&sede=${sede}` : ''}`);
  return (
    <Modal wide title={`${a.nombre} · ${MESES[m]} ${prog.anio}`} onClose={onClose}
      footer={<><span className="muted small grow">{a.categoria} · {a.frecuencia}</span><button className="btn" onClick={onClose}>Cerrar</button><button className="btn btn-primary" onClick={verDetalle}>Ver detalle y evidencias <ArrowRight size={15} /></button></>}>
      <div className="rm-top">
        <div className="rm-kpi">
          <span className="muted small">Cumplimiento de {MESES[m].toLowerCase()}</span>
          <strong className={pct == null ? '' : `${valoracion(pct).tono}-t`}>{pct == null ? '—' : `${pct}%`}</strong>
          <span className="muted small">{ejc} de {prg} programadas ejecutadas</span>
          {pct != null && <div className="rm-bar"><i style={{ width: `${pct}%` }} className={valoracion(pct).tono} /></div>}
        </div>
        <dl className="dl rm-dl">
          <dt><FileText size={13} /> Documento de referencia</dt><dd><strong>{doc.codigo}</strong> · {doc.nombre}{doc.version ? ` (v${doc.version})` : ''}<div className="muted small">{doc.procedimiento}</div></dd>
          <dt><User size={13} /> Responsable</dt><dd>{a.inspector}</dd>
        </dl>
      </div>
      <table className="table compact">
        <thead><tr><th>Sede</th><th>Estado</th><th>Fecha</th><th>Ejecutado por</th><th>Resultado</th><th>Evidencias</th>{editor && m <= MES_ACTUAL && <th />}</tr></thead>
        <tbody>
          {sedesA.map((s) => {
            const st = estadoCelda(a, s, m, MES_ACTUAL);
            const r = a.registros?.[s]?.[m];
            return (
              <tr key={s}>
                <td><strong>{SEDE_NOMBRE[s] || s}</strong></td>
                <td><Badge tone={st.tono}>{st.nombre}</Badge></td>
                <td className="nowrap">{r ? fmtFecha(r.fecha) : '—'}</td>
                <td>{r?.ejecutor || '—'}</td>
                <td>{r ? <Badge tone={r.resultado === 'Conforme' ? 'ok' : r.resultado === 'No conforme' ? 'bad' : 'warn'}>{r.resultado}</Badge> : '—'}</td>
                <td className="nowrap">{r ? (r.adjuntos?.length ? <span><Paperclip size={13} /> {r.adjuntos.length}</span> : r.fisico ? <span className="muted small"><Archive size={13} /> Archivo físico</span> : <span className="txt-warn small">Sin evidencia</span>) : '—'}</td>
                {editor && m <= MES_ACTUAL && <td className="right">{(a.plan[s][m] || a.ejec[s][m]) && <button className="btn btn-sm" onClick={() => onToggle(a, s, m)}>{a.ejec[s][m] ? 'Quitar ejecución' : 'Marcar ejecutada'}</button>}</td>}
              </tr>
            );
          })}
        </tbody>
      </table>
      {sedesA.some((s) => a.registros?.[s]?.[m]?.observaciones) && (
        <div className="rm-obs">
          {sedesA.filter((s) => a.registros?.[s]?.[m]?.observaciones).map((s) => <p key={s}><strong>{SEDE_NOMBRE[s]}:</strong> {a.registros[s][m].observaciones}</p>)}
        </div>
      )}
    </Modal>
  );
}
