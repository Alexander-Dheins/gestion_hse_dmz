import { Fragment, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useStore } from '../store.jsx';
import { Card, Badge, Stat } from './ui.jsx';
import { Lineas, SERIE } from './charts.jsx';
import { avancePrograma, avanceActividad } from '../data/programas.js';
import { valoracion } from '../lib/sgsst.js';

const MESES_C = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'];
const NOMBRE_SEDE = { T1: 'Taller 01', T2: 'Taller 02', T4: 'Taller 04' };
const SIGUIENTE = { '': 'P', P: 'E', E: 'A', A: '' };
const TITULO = { '': 'No programado', P: 'Programado', E: 'Ejecutado en fecha', A: 'Ejecutado fuera de fecha (aplazado)' };

// Programa anual genérico con seguimiento P/E/A por mes.
// onCambio(actividad, sede, mes, nuevoEstado) puede devolver false para manejar el cambio por su cuenta (p. ej. pedir participantes).
export default function ProgramaAnual({ programaId, editor, onCambio, extraFila, mesActual = new Date().getMonth() }) {
  const { db, update } = useStore();
  const p = db.programas[programaId];
  const [sede, setSede] = useState(p.sedes ? '' : '_');
  const [abiertos, setAbiertos] = useState(() => new Set());
  const sedesSel = p.sedes ? (sede ? [sede] : p.sedes) : null;
  const av = avancePrograma(p, { sedes: sedesSel, hasta: mesActual });
  const grupos = [...new Set(p.actividades.map((a) => a.grupo))];
  const val = valoracion(av.pct);

  const cambiar = (a, s, i) => {
    if (!editor) return;
    const nuevo = SIGUIENTE[a.estados[s]?.[i] || ''];
    if (onCambio && onCambio(a, s, i, nuevo) === false) return;
    update((d) => {
      const x = d.programas[programaId].actividades.find((y) => y.id === a.id);
      x.estados[s] = x.estados[s] || Array(12).fill('');
      x.estados[s][i] = nuevo;
    }, `${p.titulo.split(' (')[0]}: «${a.nombre.slice(0, 50)}» ${MESES_C[i]} → ${TITULO[nuevo].toLowerCase()}`);
  };
  let acP = 0; let acE = 0;
  const acumulado = av.porMes.map((m) => { acP += m.prog; acE += m.ejec; return { p: acP, e: acE }; });

  return (
    <>
      <div className="stats">
        <Stat label={`Avance al mes (${MESES_C[mesActual]})`} value={`${Math.round(av.pct)}%`} tone={val.tono} hint={`${av.ejec} de ${av.prog} ejecutadas · ${val.nombre}`} />
        <Stat label="Avance del año" value={`${Math.round(av.pctAnual)}%`} hint={`${av.progAnual} programadas en el año`} />
        <Stat label="Ejecutadas en fecha" value={av.ejec ? `${Math.round((av.enFecha / av.ejec) * 100)}%` : '—'} hint={`${av.ejec - av.enFecha} aplazadas`} />
        <Stat label="Atrasadas" value={av.atras} tone={av.atras ? 'bad' : 'ok'} hint="Programadas en meses pasados sin ejecutar" />
      </div>
      <div className="grid-2 pg-top">
        <Card title="Avance acumulado: programado frente a ejecutado">
          <Lineas etiquetas={MESES_C} alto={200} formato={(v) => Math.round(v)}
            series={[{ nombre: 'Programado acumulado', color: SERIE[0], valores: acumulado.map((x) => x.p) }, { nombre: 'Ejecutado acumulado', color: SERIE[2], valores: acumulado.map((x, i) => (i <= mesActual ? x.e : null)) }]} />
          <p className="muted small" style={{ margin: '4px 0 0' }}>La distancia entre las dos líneas es la brecha acumulada ({acumulado[mesActual].p - acumulado[mesActual].e} actividades al mes actual).</p>
        </Card>
        <Card title="Datos del programa">
          <dl className="dl">
            <dt>Programa</dt><dd>{p.titulo}</dd>
            <dt>Código</dt><dd><code>{p.codigo}</code></dd>
            <dt>Meta de cumplimiento</dt><dd>{p.meta} %</dd>
            <dt>Actividades</dt><dd>{p.actividades.length}</dd>
          </dl>
          <div className="pg-ley">
            <span><b className="pea P">P</b> Programado</span><span><b className="pea E">E</b> Ejecutado en fecha</span><span><b className="pea A">A</b> Ejecutado aplazado</span><span><b className="pea P atr">P</b> Atrasado</span>
          </div>
          {editor && <p className="muted small">Haz clic en un mes para cambiar su estado: vacío → P → E → A → vacío.</p>}
        </Card>
      </div>
      {p.sedes && (
        <div className="tabs" style={{ marginBottom: 12 }}>
          <button className={sede === '' ? 'active' : ''} onClick={() => setSede('')}>Todas las sedes</button>
          {p.sedes.map((s) => <button key={s} className={sede === s ? 'active' : ''} onClick={() => setSede(s)}>{NOMBRE_SEDE[s] || s}</button>)}
        </div>
      )}
      <Card>
        <div className="table-wrap">
          <table className="table compact pea-table">
            <thead><tr><th className="pea-act">Actividad</th>{MESES_C.map((m, i) => <th key={m} className={`center ${i === mesActual ? 'mes-hoy' : ''}`}>{m}</th>)}<th className="center">Avance</th></tr></thead>
            <tbody>
              {grupos.map((g) => (
                <Fragment key={g}>
                  <tr className="mx-grupo"><td colSpan={14}>{g}</td></tr>
                  {p.actividades.filter((a) => a.grupo === g).map((a) => {
                    const ava = avanceActividad(a, sedesSel);
                    const ab = abiertos.has(a.id);
                    return (
                      <Fragment key={a.id}>
                        <tr>
                          <td className="pea-act">
                            <button className="pea-nom" onClick={() => setAbiertos((s) => { const n = new Set(s); if (n.has(a.id)) n.delete(a.id); else n.add(a.id); return n; })}>
                              {ab ? <ChevronDown size={13} /> : <ChevronRight size={13} />} <span>{a.nombre}</span>
                            </button>
                            <div className="muted small pea-sub">{p.columnas.slice(0, 2).map(([k]) => a.campos[k]).filter(Boolean).map((v) => String(v)).join(' · ').slice(0, 110)}</div>
                          </td>
                          {MESES_C.map((_, i) => {
                            if (p.sedes && !sede) {
                              const vals = p.sedes.map((s) => a.estados[s]?.[i] || '');
                              const pr = vals.filter(Boolean).length; const ej = vals.filter((x) => x === 'E' || x === 'A').length;
                              return <td key={i} className={`center ${i === mesActual ? 'mes-hoy' : ''}`}>{pr ? <span className={`pea-agg ${ej === pr ? 'ok' : i < mesActual ? 'bad' : ''}`}>{ej}/{pr}</span> : ''}</td>;
                            }
                            const s = p.sedes ? sede : '_';
                            const x = a.estados[s]?.[i] || '';
                            return (
                              <td key={i} className={`center ${i === mesActual ? 'mes-hoy' : ''}`}>
                                <button className={`pea ${x} ${x === 'P' && i < mesActual ? 'atr' : ''} ${editor ? 'ed' : ''}`} onClick={() => cambiar(a, s, i)} disabled={!editor} title={`${MESES_C[i]}: ${x === 'P' && i < mesActual ? 'Programado y no ejecutado (atrasado)' : TITULO[x]}`}>{x}</button>
                              </td>
                            );
                          })}
                          <td className="center nowrap">{ava.prog ? <Badge tone={valoracion(ava.pct).tono}>{Math.round(ava.pct)}%</Badge> : '—'}<div className="muted small">{ava.ejec}/{ava.prog}</div></td>
                        </tr>
                        {ab && (
                          <tr className="pea-det"><td colSpan={14}>
                            <dl className="dl">{p.columnas.concat(Object.keys(a.campos).filter((k) => !p.columnas.some(([c]) => c === k)).map((k) => [k, k.charAt(0).toUpperCase() + k.slice(1)])).map(([k, l]) => a.campos[k] !== undefined && a.campos[k] !== '' && <Fragment key={k}><dt>{l}</dt><dd>{String(a.campos[k])}</dd></Fragment>)}</dl>
                            {extraFila && extraFila(a)}
                          </td></tr>
                        )}
                      </Fragment>
                    );
                  })}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
