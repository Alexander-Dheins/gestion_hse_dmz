import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, FileText, User, CalendarDays, Archive, Pencil, Upload, CheckCircle2 } from 'lucide-react';
import { useStore, can, fmtFecha } from '../../store.jsx';
import { Card, PageHeader, Badge, Field, Empty } from '../../components/ui.jsx';
import { ListaAdjuntos, SelectorAdjuntos, subirAdjuntos, registrarAdjuntos } from '../../components/Adjuntos.jsx';
import { MESES, MESES_C, MES_ACTUAL } from '../../data/seed3.js';
import { estadoCelda, SEDE_NOMBRE, RESULTADOS, nombreRegistro } from '../../data/programaEvidencias.js';
import { cumplimientoPrograma, valoracion, rango } from '../../lib/sgsst.js';

const TONO_RES = { Conforme: 'ok', 'Con observaciones': 'warn', 'No conforme': 'bad' };

// Detalle de una actividad del programa anual: documento, responsable, historial del año y evidencias de cada mes
export default function ProgramaDetalle() {
  const { actId } = useParams();
  const [params, setParams] = useSearchParams();
  const { db, user, todas, scopeUnits } = useStore();
  const prog = db.programaInsp;
  const a = prog.actividades.find((x) => x.id === actId);
  const editor = can(user, 'programa.editar');
  if (!a) return <Card><Empty>No se encontró la actividad del programa. <Link to="/inspecciones?tab=programa">Volver al programa</Link></Empty></Card>;
  const sedes = a.sedes.filter((s) => todas || scopeUnits.includes(s) || !['T1', 'T2', 'T4'].includes(s));
  const mes = Math.min(11, Math.max(0, Number(params.get('mes') ?? MES_ACTUAL)));
  const sedeSel = sedes.includes(params.get('sede')) ? params.get('sede') : '';
  const sedesMes = sedeSel ? [sedeSel] : sedes;
  const ir = (o) => { const n = { mes: String(mes), ...(sedeSel ? { sede: sedeSel } : {}), ...o }; Object.keys(n).forEach((k) => n[k] === '' && delete n[k]); setParams(n, { replace: true }); };
  const doc = a.documento || {};
  const acum = cumplimientoPrograma({ actividades: [a] }, { sedes, meses: rango(0, MES_ACTUAL) });
  const nEvid = sedes.reduce((t, s) => t + Object.values(a.registros?.[s] || {}).reduce((x, r) => x + (r.adjuntos?.length || 0), 0), 0);

  return (
    <>
      <Link to="/inspecciones?tab=programa" className="back-link"><ArrowLeft size={15} /> Programa anual de inspecciones</Link>
      <PageHeader title={a.nombre} subtitle={`${a.categoria} · ${a.area} · frecuencia ${a.frecuencia.toLowerCase()} · ${sedes.map((s) => SEDE_NOMBRE[s] || s).join(', ')}`} />
      <div className="pd-top">
        <Card title="Datos de la actividad">
          <dl className="dl">
            <dt><FileText size={13} /> Documento de referencia</dt><dd><strong>{doc.codigo}</strong> · {doc.nombre} (versión {doc.version})</dd>
            <dt>Procedimiento</dt><dd>{doc.procedimiento}</dd>
            <dt><User size={13} /> Responsable</dt><dd>{a.inspector}</dd>
            <dt><CalendarDays size={13} /> Frecuencia</dt><dd>{a.frecuencia}</dd>
            <dt>Código de la actividad</dt><dd><code>{a.id}</code></dd>
          </dl>
          <p className="muted small" style={{ marginBottom: 0 }}>El formato vigente está en <Link to="/formatos">Formatos</Link>. Las evidencias se guardan en el repositorio, en la carpeta «Programa anual de inspecciones» de cada sede.</p>
        </Card>
        <Card title="Cumplimiento de la actividad">
          <div className="pd-kpis">
            <div><span className="muted small">Acumulado a {MESES[MES_ACTUAL].toLowerCase()}</span><strong className={`${valoracion(acum.pct).tono}-t`}>{Math.round(acum.pct)}%</strong><span className="muted small">{acum.ejec} de {acum.prog} · {valoracion(acum.pct).nombre}</span></div>
            <div><span className="muted small">Meta</span><strong>{prog.meta}%</strong><span className="muted small">del programa</span></div>
            <div><span className="muted small">Evidencias digitales</span><strong>{nEvid}</strong><span className="muted small">archivos en el repositorio</span></div>
          </div>
        </Card>
      </div>

      <Card title={`Historial ${prog.anio}`} actions={sedes.length > 1 && (
        <div className="tabs" style={{ margin: 0 }}>
          <button className={!sedeSel ? 'active' : ''} onClick={() => ir({ sede: '' })}>Todas</button>
          {sedes.map((s) => <button key={s} className={sedeSel === s ? 'active' : ''} onClick={() => ir({ sede: s })}>{SEDE_NOMBRE[s] || s}</button>)}
        </div>
      )}>
        <div className="table-wrap">
          <table className="table compact pg-table pd-hist">
            <thead><tr><th>Sede</th>{MESES_C.map((x, i) => <th key={x} className={`center ${i === mes ? 'pd-sel' : ''}`}>{x}</th>)}</tr></thead>
            <tbody>
              {sedesMes.map((s) => (
                <tr key={s}>
                  <td><strong>{SEDE_NOMBRE[s] || s}</strong></td>
                  {MESES_C.map((_, m) => {
                    const st = estadoCelda(a, s, m, MES_ACTUAL);
                    const r = a.registros?.[s]?.[m];
                    return (
                      <td key={m} className={`pg-c ${st.tipo} clic ${m === mes ? 'pd-sel' : ''}`} onClick={() => ir({ mes: String(m) })} title={`${MESES[m]}: ${st.nombre}${r?.adjuntos?.length ? ` · ${r.adjuntos.length} evidencias` : ''}`}>
                        {st.tipo === 'ok' || st.tipo === 'extra' ? '✓' : st.tipo === 'falta' ? '✗' : st.tipo === 'pend' ? 'P' : ''}
                        {r?.adjuntos?.length ? <sup>{r.adjuntos.length}</sup> : null}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted small" style={{ margin: '6px 0 0' }}>Haz clic en un mes para ver sus evidencias. El número pequeño indica cuántos archivos tiene.</p>
      </Card>

      <h2 className="pd-h">{MESES[mes]} {prog.anio}</h2>
      <div className="pd-grid">
        {sedesMes.map((s) => <RegistroSede key={`${s}-${mes}`} a={a} s={s} m={mes} editor={editor} />)}
      </div>
    </>
  );
}

function RegistroSede({ a, s, m, editor }) {
  const { db, user, update } = useStore();
  const prog = db.programaInsp;
  const st = estadoCelda(a, s, m, MES_ACTUAL);
  const r = a.registros?.[s]?.[m];
  const puede = editor && m <= MES_ACTUAL && (a.plan[s][m] || a.ejec[s][m] || r);
  const [form, setForm] = useState(null);
  const [nuevos, setNuevos] = useState([]);
  const [subiendo, setSubiendo] = useState(false);
  const h = new Date().toISOString().slice(0, 10);
  const finMes = new Date(Date.UTC(prog.anio, m + 1, 0)).toISOString().slice(0, 10);
  const iniMes = `${prog.anio}-${String(m + 1).padStart(2, '0')}-01`;

  const abrir = () => { setNuevos([]); setForm(r ? { ...r } : { fecha: finMes < h ? finMes : h, ejecutor: user.nombre, revisados: '', observados: 0, resultado: 'Conforme', observaciones: '' }); };
  const guardar = async () => {
    setSubiendo(true);
    const items = await subirAdjuntos(nuevos, user);
    update((d) => {
      const x = d.programaInsp.actividades.find((y) => y.id === a.id);
      x.registros = x.registros || {};
      x.registros[s] = x.registros[s] || {};
      const prev = x.registros[s][m] || { adjuntos: [] };
      const ids = registrarAdjuntos(d, 'programaInsp', nombreRegistro(a, s, m), items, s);
      x.registros[s][m] = { ...prev, ...form, revisados: form.revisados === '' ? null : Number(form.revisados), observados: Number(form.observados) || 0, adjuntos: [...(prev.adjuntos || []), ...ids], fisico: prev.fisico && !ids.length && !(prev.adjuntos || []).length };
      x.ejec[s][m] = true;
      d.programaInsp.actualizado = h;
    }, `${a.nombre} · ${SEDE_NOMBRE[s]} · ${MESES[m]}: ejecución registrada${items.length ? ` con ${items.length} evidencia(s)` : ''}`);
    setSubiendo(false); setForm(null); setNuevos([]);
  };
  const set = (o) => setForm({ ...form, ...o });

  return (
    <Card className="pd-card" title={<span className="pd-tit">{SEDE_NOMBRE[s] || s} <Badge tone={st.tono}>{st.nombre}</Badge></span>}
      actions={puede && !form && <button className="btn btn-sm" onClick={abrir}>{r ? <><Pencil size={13} /> Editar / agregar evidencias</> : <><CheckCircle2 size={14} /> Registrar ejecución</>}</button>}>
      {form ? (
        <>
          <div className="form-2">
            <Field label="Fecha de la inspección"><input type="date" value={form.fecha} min={iniMes} max={finMes < h ? finMes : h} onChange={(e) => set({ fecha: e.target.value })} /></Field>
            <Field label="Ejecutado por"><input value={form.ejecutor} onChange={(e) => set({ ejecutor: e.target.value })} /></Field>
            <Field label={`${a.documento?.unidad || 'Ítems revisados'}`}><input type="number" min="0" value={form.revisados ?? ''} onChange={(e) => set({ revisados: e.target.value })} /></Field>
            <Field label="Ítems observados"><input type="number" min="0" value={form.observados} onChange={(e) => set({ observados: e.target.value })} /></Field>
          </div>
          <Field label="Resultado"><div className="seg">{RESULTADOS.map((x) => <button key={x} type="button" className={form.resultado === x ? 'on' : ''} onClick={() => set({ resultado: x })}>{x}</button>)}</div></Field>
          <Field label="Observaciones"><textarea rows={2} value={form.observaciones} onChange={(e) => set({ observaciones: e.target.value })} placeholder="Qué se encontró y qué se hizo" /></Field>
          <SelectorAdjuntos seccion="programaInsp" sede={s} nuevos={nuevos} setNuevos={setNuevos} etiqueta="Evidencias: registro llenado, fotos" />
          <div className="pd-acc">
            <button className="btn" onClick={() => setForm(null)}>Cancelar</button>
            <button className="btn btn-primary" disabled={subiendo || !form.fecha} onClick={guardar}><Upload size={15} /> {subiendo ? 'Guardando…' : 'Guardar'}</button>
          </div>
        </>
      ) : r ? (
        <>
          <dl className="dl">
            <dt>Fecha</dt><dd>{fmtFecha(r.fecha)}</dd>
            <dt>Ejecutado por</dt><dd>{r.ejecutor}</dd>
            {r.revisados != null && <><dt>{a.documento?.unidad || 'Ítems revisados'}</dt><dd>{r.revisados}{r.observados ? ` · ${r.observados} observado(s)` : ''}</dd></>}
            <dt>Resultado</dt><dd><Badge tone={TONO_RES[r.resultado]}>{r.resultado}</Badge></dd>
            {r.observaciones && <><dt>Observaciones</dt><dd>{r.observaciones}</dd></>}
          </dl>
          <span className="lbl-up">Evidencias</span>
          {r.adjuntos?.length ? <ListaAdjuntos ids={r.adjuntos} />
            : r.fisico ? <p className="pd-fisico"><Archive size={15} /> Evidencia en físico: el registro firmado está archivado en el file de la sede (antes de la digitalización).</p>
              : <p className="muted small">Aún no se subieron evidencias.{puede ? ' Usa «Editar / agregar evidencias».' : ''}</p>}
        </>
      ) : (
        <p className="muted">{st.tipo === 'vacio' ? 'Esta actividad no está programada este mes en esta sede.' : st.tipo === 'falta' ? 'Estaba programada y no se registró su ejecución.' : m > MES_ACTUAL ? 'Programada para más adelante.' : 'Pendiente de ejecutar este mes.'}</p>
      )}
    </Card>
  );
}
