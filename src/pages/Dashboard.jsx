import { Link } from 'react-router-dom';
import { indicadores as indicadoresSg, rango, ultimoMesCerrado, estadoHallazgo, hoyIso, ESTADOS_HZ } from '../lib/sgsst.js';
import { Lineas, Barras, Dona, SERIE, COLOR_CLASE, COLOR_ESTADO } from '../components/charts.jsx';
import { ChevronRight, PenLine } from 'lucide-react';

const COLOR_HZ = { Cerrado: COLOR_ESTADO.ok, 'En proceso': COLOR_ESTADO.info, 'Abierto dentro del plazo': COLOR_ESTADO.warn, 'Abierto fuera del plazo': COLOR_ESTADO.bad };
const VerMas = ({ to }) => <Link to={to} className="link ver-mas">Ver más <ChevronRight size={14} /></Link>;
import { ANIO, MESES_C } from '../data/seed3.js';
import { useStore, acreditacion, motivosBloqueo, estadoFecha, fmtFecha, nombreUnidad, nombreUsuario, puedeFirmar, hoy } from '../store.jsx';
import { Badge, Card, PageHeader, Progress, Stat, Empty } from '../components/ui.jsx';
import { TIPOS_PERMISO, ROLES } from '../data/seed.js';

export default function Dashboard() {
  const { db, user, visibleUnits, inScope } = useStore();
  if (user.rol === 'trabajador') return <MiPanel />;

  const personal = db.personal.filter((p) => inScope(p.unidad));
  const bloqueados = personal.filter((p) => acreditacion(p) === 'bloqueado');
  const porVencer = personal.filter((p) => acreditacion(p) === 'por vencer');
  const paradas = db.paradas.filter((p) => inScope(p.unidad));
  const enCurso = paradas.filter((p) => p.estado === 'En curso');
  const proximas = paradas.filter((p) => p.estado === 'Planificada').sort((a, b) => a.inicio.localeCompare(b.inicio));
  const permisos = db.permisos.filter((p) => inScope(p.unidad));
  const pendientes = permisos.filter((p) => p.estado === 'Pendiente firmas');
  const misFirmas = permisos.filter((p) => puedeFirmar(user, p));
  const planes = db.planes.filter((p) => inScope(p.unidad));
  const abiertos = planes.filter((p) => p.estado !== 'Cerrado');
  const vencidos = abiertos.filter((p) => p.vence < hoy());
  const kpi = indicadoresSg(db, { sedes: visibleUnits, meses: rango(0, ultimoMesCerrado(db)), anio: ANIO });
  const metas = db.estadisticas.metas || { IF: 0.6, TRIR: 4.72 };

  const corto = (u) => nombreUnidad(db, u).replace('U.M. ', '').replace('DMZ ', '').replace(/ · .*/, '');
  const mesesYtd = rango(0, ultimoMesCerrado(db));
  const presentes = [...new Set(kpi.eventos.map((e) => e.clase))];
  const clasesEv = presentes.map((c) => ({ etiqueta: c, valor: kpi.eventos.filter((e) => e.clase === c).length, color: COLOR_CLASE[c] || SERIE[0] })).sort((a, b) => b.valor - a.valor);
  const hz = db.hallazgos.filter((h) => inScope(h.sede) && h.clasificacion !== 'Buena práctica');
  const sedesHz = visibleUnits.filter((u) => hz.some((h) => h.sede === u));
  const umsPar = visibleUnits.filter((u) => paradas.some((p) => p.unidad === u));
  const sedesPlan = visibleUnits.filter((u) => abiertos.some((p) => p.unidad === u));
  const sedesPers = visibleUnits.filter((u) => personal.some((p) => p.unidad === u));

  return (
    <>
      <PageHeader title={`Hola, ${user.nombre.split(' ')[0]}`} subtitle={`${ROLES[user.rol].nombre} · ${visibleUnits.length === 1 ? nombreUnidad(db, visibleUnits[0]) : `${visibleUnits.filter((u) => !u.startsWith('T')).length} unidades mineras y ${visibleUnits.filter((u) => u.startsWith('T')).length} talleres`} · ${fmtFecha(hoy())}`} />

      <div className="stats stats-ind">
        <Stat label="Índice de frecuencia general" value={kpi.IF.toFixed(2)} hint={`Meta ${metas.IF.toFixed(2)} · ${kpi.lti + kpi.fat} incapacitantes`} tone={kpi.IF > metas.IF ? 'bad' : 'ok'} />
        <Stat label="Índice de gravedad" value={kpi.IG.toFixed(2)} hint={`${kpi.dias} días perdidos`} />
        <Stat label="Índice de accidentabilidad" value={kpi.IA.toFixed(2)} hint="IF × IG / 1000" />
        <Stat label="LTIR" value={kpi.LTIR.toFixed(2)} hint={`${kpi.lti} con tiempo perdido`} />
        <Stat label="TRIR" value={kpi.TRIR.toFixed(2)} hint={`Meta ${metas.TRIR.toFixed(2)} · ${kpi.registrables} registrables`} tone={kpi.TRIR > metas.TRIR ? 'bad' : 'ok'} />
        <Stat label="Planes de acción abiertos" value={abiertos.length} hint={`${vencidos.length} vencidos`} tone={vencidos.length ? 'bad' : 'ok'} />
        <Stat label="Horas hombre" value={kpi.hht.toLocaleString('es-PE')} hint={`${kpi.eventos.length} eventos en el año`} />
      </div>

      {misFirmas.length > 0 && (
        <Link to="/permisos" className="dash-alerta"><PenLine size={16} /> Tienes {misFirmas.length} permiso(s) de alto riesgo esperando tu firma <ChevronRight size={16} /></Link>
      )}
      <div className="grid-2 dash-charts">
        <Card title="TRIR acumulado del año" actions={<VerMas to="/estadisticas" />}>
          <Lineas etiquetas={mesesYtd.map((m) => MESES_C[m])} alto={210} meta={metas.TRIR} formato={(v) => v.toFixed(2)}
            series={[{ nombre: 'TRIR acumulado', color: SERIE[0], valores: mesesYtd.map((m) => Math.round(indicadoresSg(db, { sedes: visibleUnits, meses: rango(0, m), anio: ANIO }).TRIR * 100) / 100) }]} />
        </Card>
        <Card title="Eventos por clasificación" actions={<VerMas to="/incidentes?tab=panel" />}>
          {kpi.eventos.length ? <Dona centro={kpi.eventos.length} subcentro="eventos" datos={clasesEv} /> : <Empty>Sin eventos en el año.</Empty>}
        </Card>
        <Card title="Hallazgos de inspección por status" actions={<VerMas to="/inspecciones?tab=kpi" />}>
          {hz.length ? (
            <Barras etiquetas={sedesHz.map(corto)} alto={210}
              series={ESTADOS_HZ.map((e) => ({ nombre: e, color: COLOR_HZ[e], valores: sedesHz.map((sd) => hz.filter((h) => h.sede === sd && estadoHallazgo(h, hoyIso()) === e).length) }))} />
          ) : <Empty>Sin hallazgos registrados.</Empty>}
        </Card>
        <Card title="Paradas y proyectos por unidad minera" actions={<VerMas to="/unidades" />}>
          {paradas.length ? (
            <Barras etiquetas={umsPar.map(corto)} alto={210}
              series={[['En curso', SERIE[0]], ['Planificada', SERIE[3]], ['Cerrada', SERIE[2]]].map(([e, color]) => ({ nombre: e, color, valores: umsPar.map((u) => paradas.filter((p) => p.unidad === u && p.estado === e).length) }))} />
          ) : <Empty>Sin paradas registradas en estas sedes.</Empty>}
        </Card>
        <Card title="Planes de acción abiertos" actions={<VerMas to="/planes" />}>
          {abiertos.length ? (
            <Barras etiquetas={sedesPlan.map(corto)} alto={210}
              series={[{ nombre: 'Dentro del plazo', color: COLOR_ESTADO.warn, valores: sedesPlan.map((u) => abiertos.filter((p) => p.unidad === u && p.vence >= hoy()).length) }, { nombre: 'Vencidos', color: COLOR_ESTADO.bad, valores: sedesPlan.map((u) => vencidos.filter((p) => p.unidad === u).length) }]} />
          ) : <Empty>Sin planes de acción abiertos.</Empty>}
        </Card>
        <Card title="Acreditación del personal" actions={<VerMas to="/personal" />}>
          {personal.length ? (
            <Barras etiquetas={sedesPers.map(corto)} alto={210}
              series={[['habilitado', 'Habilitado', COLOR_ESTADO.ok], ['por vencer', 'Por vencer', COLOR_ESTADO.warn], ['bloqueado', 'Bloqueado', COLOR_ESTADO.bad]].map(([k, nombre, color]) => ({ nombre, color, valores: sedesPers.map((u) => personal.filter((p) => p.unidad === u && acreditacion(p) === k).length) }))} />
          ) : <Empty>Sin personal registrado.</Empty>}
        </Card>
      </div>
    </>
  );
}

function MiPanel() {
  const { db, user } = useStore();
  const yo = db.personal.find((p) => p.id === user.personalId);
  const estado = yo ? acreditacion(yo) : 'bloqueado';
  const misPermisos = db.permisos.filter((p) => p.unidad === user.unidad && p.firmas.some((f) => f.rol === 'trabajador'));
  const misFirmas = misPermisos.filter((p) => puedeFirmar(user, p));
  return (
    <>
      <PageHeader title={`Hola, ${user.nombre.split(' ')[0]}`} subtitle={`${user.cargo} · ${nombreUnidad(db, user.unidad)}`} />
      <div className="grid-2">
        <Card title="Mi acreditación">
          {yo && (
            <>
              <p>Estado para ingresar a planta: <Badge>{estado === 'habilitado' ? 'Habilitado' : estado === 'por vencer' ? 'Por vencer' : 'Bloqueado'}</Badge></p>
              <table className="table compact">
                <tbody>
                  <tr><td>Examen médico (aptitud)</td><td>{yo.aptitud}</td><td className="right"><Badge>{estadoFecha(yo.emoVence)}</Badge> {fmtFecha(yo.emoVence)}</td></tr>
                  <tr><td>SCTR</td><td /><td className="right"><Badge>{estadoFecha(yo.sctrVence)}</Badge> {fmtFecha(yo.sctrVence)}</td></tr>
                  <tr><td>Inducción de la unidad</td><td /><td className="right"><Badge>{estadoFecha(yo.induccionVence)}</Badge> {fmtFecha(yo.induccionVence)}</td></tr>
                </tbody>
              </table>
            </>
          )}
        </Card>
        <Card title="Permisos que esperan tu firma">
          {misFirmas.length === 0 && <Empty>Nada pendiente.</Empty>}
          {misFirmas.map((p) => (
            <Link to={`/permisos/${p.id}`} key={p.id} className="row-link">
              <div className="grow"><strong>{p.id} · {TIPOS_PERMISO[p.tipo]}</strong><span className="muted small">{p.tarea}</span></div>
              <Badge>Pendiente firmas</Badge>
            </Link>
          ))}
        </Card>
      </div>
      <div className="quick">
        <Link to="/incidentes?nuevo=1" className="btn btn-danger">Reportar un incidente</Link>
        <Link to="/inspecciones?nuevo=1" className="btn">Registrar una observación</Link>
        <Link to="/iperc" className="btn">Ver IPERC de mi tarea</Link>
      </div>
    </>
  );
}
