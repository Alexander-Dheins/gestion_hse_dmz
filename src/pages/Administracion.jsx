import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { UserPlus, Pencil, Activity, Power, Search, Download, AlertTriangle, KeyRound, Check, Minus, RotateCcw } from 'lucide-react';
import { useStore, nombreUnidad, fmtFecha } from '../store.jsx';
import { Badge, Card, PageHeader, Modal, Field, Stat, Empty } from '../components/ui.jsx';
import { ROLES } from '../data/seed.js';
import { SECCIONES_SISTEMA, seccionesPorRol, seccionesDe, TIPOS_ACTIVIDAD } from '../lib/secciones.js';
import { cargarAcceso, guardarAcceso, passAleatoria, pinAleatorio } from '../acceso/db.jsx';

const DIA = 86400000;
const fmtHora = (iso) => { const d = new Date(iso); return `${fmtFecha(iso.slice(0, 10))} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const GRUPOS_SEC = [...new Set(SECCIONES_SISTEMA.map((s) => s.grupo))];

export default function Administracion() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'usuarios';
  const [filtroUsuario, setFiltroUsuario] = useState('');
  const ir = (t, u) => { if (u !== undefined) setFiltroUsuario(u); setParams(t === 'usuarios' ? {} : { tab: t }); };
  return (
    <>
      <PageHeader title="Administración de usuarios" subtitle="Crea usuarios del sistema, define a qué secciones entra cada uno y revisa su actividad: qué ve, qué descarga, qué modifica y si entra a repositorios de otras sedes. Demo: los datos son ficticios." />
      <div className="tabs tabs-main">
        {[['usuarios', 'Usuarios'], ['secciones', 'Acceso por sección'], ['actividad', 'Registro de actividad']].map(([k, l]) => <button key={k} className={tab === k ? 'active' : ''} onClick={() => ir(k)}>{l}</button>)}
      </div>
      {tab === 'usuarios' && <Usuarios verActividad={(id) => ir('actividad', id)} />}
      {tab === 'secciones' && <Matriz />}
      {tab === 'actividad' && <Actividad usuario={filtroUsuario} setUsuario={setFiltroUsuario} />}
    </>
  );
}

// ---------------- Usuarios ----------------
function Usuarios({ verActividad }) {
  const { db, user, update, notify, registrar } = useStore();
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null);
  const [creado, setCreado] = useState(null);
  const ultimo = useMemo(() => {
    const m = {};
    (db.actividad || []).forEach((l) => { if (!m[l.userId] || l.fecha > m[l.userId]) m[l.userId] = l.fecha; });
    return m;
  }, [db.actividad]);
  const hace7 = new Date(Date.now() - 7 * DIA).toISOString();
  const otras7 = (db.actividad || []).filter((l) => l.otraSede && l.fecha >= hace7);
  const lista = db.usuarios.filter((u) => !q || `${u.nombre} ${u.correo} ${u.cargo}`.toLowerCase().includes(q.toLowerCase()));

  const guardar = (f) => {
    const porRol = seccionesPorRol(f.rol);
    const mismas = f.secciones.length === porRol.length && porRol.every((s) => f.secciones.includes(s));
    const secciones = mismas ? null : f.secciones;
    const unidad = f.unidad || null;
    const acc = cargarAcceso();
    if (f.id) {
      update((d) => { Object.assign(d.usuarios.find((x) => x.id === f.id), { nombre: f.nombre.trim(), correo: f.correo.trim(), cargo: f.cargo.trim(), rol: f.rol, unidad, secciones }); });
      acc.trabajadores.filter((t) => t.ssomaPerfil === f.id && t.correo === f.correoAnterior).forEach((t) => { t.correo = f.correo.trim(); t.nombre = f.nombre.trim(); });
      guardarAcceso(acc);
      registrar('admin', `Editó el usuario ${f.nombre.trim()} (${ROLES[f.rol].nombre}${secciones ? `, ${secciones.length} secciones personalizadas` : ''})`);
      notify('Usuario actualizado');
      setForm(null);
      return;
    }
    const n = Math.max(0, ...db.usuarios.map((u) => Number(u.id.slice(1)) || 0)) + 1;
    const id = 'u' + n;
    const password = passAleatoria();
    let dni;
    do { dni = String(70000000 + Math.floor(Math.random() * 9999999)); } while (acc.trabajadores.some((t) => t.dni === dni));
    acc.trabajadores.push({ dni, nombre: f.nombre.trim(), cargo: f.cargo.trim() || ROLES[f.rol].nombre, area: 'Seguridad (SSOMA)', unidad: unidad ? nombreUnidad(db, unidad) : 'Sede Lima', grupos: ['g-ssoma'], correo: f.correo.trim(), ssomaPerfil: id, whatsapp: '', pin: pinAleatorio(), pinTemporal: true, password, passTemporal: true, activo: true, envios: [] });
    guardarAcceso(acc);
    update((d) => { d.usuarios.push({ id, nombre: f.nombre.trim(), correo: f.correo.trim(), cargo: f.cargo.trim() || ROLES[f.rol].nombre, rol: f.rol, unidad, secciones, activo: true }); });
    registrar('admin', `Creó el usuario ${f.nombre.trim()} · ${ROLES[f.rol].nombre}${unidad ? ` · ${nombreUnidad(db, unidad)}` : ''}`);
    setForm(null);
    setCreado({ nombre: f.nombre.trim(), correo: f.correo.trim(), password });
  };
  const alternar = (u) => {
    if (u.id === user.id) { notify('No puedes desactivar tu propio usuario'); return; }
    const activo = u.activo === false;
    update((d) => { d.usuarios.find((x) => x.id === u.id).activo = activo; });
    const acc = cargarAcceso();
    acc.trabajadores.filter((t) => t.ssomaPerfil === u.id && (u.correo ? t.correo === u.correo : true) && t.grupos.includes('g-ssoma') && !t.grupos.includes('g-ti')).forEach((t) => { t.activo = activo; });
    guardarAcceso(acc);
    registrar('admin', `${activo ? 'Activó' : 'Desactivó'} el usuario ${u.nombre}`);
    notify(activo ? `${u.nombre} puede volver a ingresar` : `${u.nombre} ya no puede ingresar a SSOMA DMZ`);
  };

  return (
    <>
      <div className="stats">
        <Stat label="Usuarios activos" value={db.usuarios.filter((u) => u.activo !== false).length} hint={`${db.usuarios.filter((u) => u.activo === false).length} desactivados`} />
        <Stat label="Con acceso personalizado" value={db.usuarios.filter((u) => u.secciones).length} hint="El resto usa las secciones de su rol" />
        <Stat label="Ingresaron hoy" value={db.usuarios.filter((u) => (ultimo[u.id] || '').slice(0, 10) === new Date().toISOString().slice(0, 10)).length} />
        <Stat label="Accesos a otras sedes · 7 días" value={otras7.length} hint={`${new Set(otras7.map((l) => l.userId)).size} usuarios`} tone={otras7.length ? 'warn' : 'ok'} />
      </div>
      <div className="toolbar">
        <div className="search"><Search size={15} /><input placeholder="Buscar usuario" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="grow" />
        <button className="btn btn-primary" onClick={() => setForm({ id: null, nombre: '', correo: '', cargo: '', rol: 'supervisor', unidad: 'UM1', secciones: seccionesPorRol('supervisor') })}><UserPlus size={16} /> Nuevo usuario</button>
      </div>
      <Card>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Usuario</th><th>Rol</th><th>Sede</th><th>Secciones</th><th>Último ingreso</th><th>Estado</th><th /></tr></thead>
            <tbody>
              {lista.map((u) => {
                const secs = seccionesDe(u);
                return (
                  <tr key={u.id} className={u.activo === false ? 'row-off' : ''}>
                    <td><strong>{u.nombre}</strong><div className="muted small">{u.correo || u.cargo}</div></td>
                    <td>{ROLES[u.rol].nombre}</td>
                    <td>{u.unidad ? nombreUnidad(db, u.unidad) : <span className="muted">—</span>}{ROLES[u.rol].todas && <div className="muted small">Ve todas las sedes</div>}</td>
                    <td>{secs.length} de {SECCIONES_SISTEMA.length}<div className="muted small">{u.secciones ? 'Personalizado' : 'Según su rol'}</div></td>
                    <td className="nowrap">{ultimo[u.id] ? fmtHora(ultimo[u.id]) : '—'}</td>
                    <td><Badge tone={u.activo === false ? 'muted' : 'ok'}>{u.activo === false ? 'Desactivado' : 'Activo'}</Badge></td>
                    <td className="actions-cell">
                      <button className="btn btn-sm" onClick={() => setForm({ ...u, correo: u.correo || '', correoAnterior: u.correo || '', unidad: u.unidad || (ROLES[u.rol].todas ? '' : 'UM1'), secciones: [...seccionesDe(u)] })}><Pencil size={13} /> Editar</button>
                      <button className="btn btn-sm" onClick={() => verActividad(u.id)}><Activity size={13} /> Actividad</button>
                      <button className="icon-btn" title={u.activo === false ? 'Activar' : 'Desactivar'} onClick={() => alternar(u)}><Power size={15} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="muted small" style={{ margin: '10px 0 0' }}>Los usuarios de la demo comparten perfil con las cuentas de prueba del panel de acceso (por ejemplo, Carla Mendoza). Los que crees aquí reciben su propio correo y contraseña para ingresar a SSOMA DMZ.</p>
      </Card>
      {form && <UsuarioForm f={form} onClose={() => setForm(null)} onSave={guardar} esYo={form.id === user.id} />}
      {creado && (
        <Modal title="Usuario creado" onClose={() => setCreado(null)} footer={<button className="btn btn-primary" onClick={() => setCreado(null)}>Listo</button>}>
          <p>{creado.nombre} ya puede ingresar a <strong>SSOMA DMZ</strong> con estos datos. Al primer ingreso se le pedirá cambiar la contraseña.</p>
          <div className="cred"><KeyRound size={18} /><div><span className="muted small">Correo</span><strong>{creado.correo}</strong></div><div><span className="muted small">Contraseña temporal</span><strong>{creado.password}</strong></div></div>
          <p className="muted small">En el sistema real se envía por correo; en la demo puedes cerrar sesión e ingresar con estos datos para probar sus accesos.</p>
        </Modal>
      )}
    </>
  );
}

function UsuarioForm({ f: inicial, onClose, onSave, esYo }) {
  const { db } = useStore();
  const [f, setF] = useState(inicial);
  const todasSedes = ROLES[f.rol].todas;
  const okCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.correo.trim());
  const repetido = db.usuarios.some((u) => u.id !== f.id && u.correo && u.correo.toLowerCase() === f.correo.trim().toLowerCase()) ||
    (!f.id && cargarAcceso().trabajadores.some((t) => t.correo?.toLowerCase() === f.correo.trim().toLowerCase()));
  const ok = f.nombre.trim().length >= 5 && okCorreo && !repetido;
  const toggle = (to) => setF({ ...f, secciones: f.secciones.includes(to) ? f.secciones.filter((x) => x !== to) : [...f.secciones, to] });
  return (
    <Modal wide title={f.id ? `Editar · ${inicial.nombre}` : 'Nuevo usuario'} onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancelar</button><button className="btn btn-primary" disabled={!ok} onClick={() => onSave(f)}>{f.id ? 'Guardar cambios' : 'Crear usuario'}</button></>}>
      <div className="form-2">
        <Field label="Nombre completo"><input value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} placeholder="Nombres y apellidos" /></Field>
        <Field label="Correo (usuario de ingreso)"><input type="email" value={f.correo} onChange={(e) => setF({ ...f, correo: e.target.value })} placeholder="nombre@dimarza.com.pe" />{repetido && <span className="cell-err small">Ese correo ya está registrado</span>}</Field>
        <Field label="Cargo"><input value={f.cargo} onChange={(e) => setF({ ...f, cargo: e.target.value })} placeholder="Ej.: Supervisor HSE de campo" /></Field>
        <Field label="Rol en el sistema">
          <select value={f.rol} disabled={esYo} onChange={(e) => setF({ ...f, rol: e.target.value, unidad: ROLES[e.target.value].todas ? f.unidad : (f.unidad || 'UM1'), secciones: seccionesPorRol(e.target.value) })}>
            {Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.nombre} · {r.alcance}</option>)}
          </select>
        </Field>
        <Field label={todasSedes ? "Sede base (ve todas por su rol)" : "Sede"}>
          {(
            <select value={f.unidad || ''} onChange={(e) => setF({ ...f, unidad: e.target.value })}>
              {todasSedes && <option value="">Sin sede base</option>}
              <optgroup label="Talleres DMZ">{db.unidades.filter((u) => u.tipo === 'taller').map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</optgroup>
              <optgroup label="Unidades mineras">{db.unidades.filter((u) => u.tipo !== 'taller').map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</optgroup>
            </select>
          )}
        </Field>
      </div>
      <div className="sec-head">
        <span className="lbl-up">Secciones a las que puede entrar · {f.secciones.length} de {SECCIONES_SISTEMA.length}</span>
        <button type="button" className="btn btn-sm" onClick={() => setF({ ...f, secciones: seccionesPorRol(f.rol) })}><RotateCcw size={13} /> Según su rol</button>
      </div>
      <div className="sec-grid">
        {GRUPOS_SEC.map((g) => (
          <div key={g} className="sec-col">
            <h4>{g}</h4>
            {SECCIONES_SISTEMA.filter((s) => s.grupo === g).map((s) => {
              const bloqueada = s.fija || (esYo && s.to === '/administracion');
              return (
                <label key={s.to} className={bloqueada ? 'off' : ''}>
                  <input type="checkbox" checked={s.fija || f.secciones.includes(s.to)} disabled={bloqueada} onChange={() => toggle(s.to)} /> {s.label}
                </label>
              );
            })}
          </div>
        ))}
      </div>
      <p className="muted small">Lo que puede hacer dentro de cada sección (crear, aprobar, firmar) lo define su rol. Para el repositorio, además cuentan los permisos de cada carpeta.</p>
    </Modal>
  );
}

// ---------------- Matriz de acceso por sección ----------------
function Matriz() {
  const { db, user, update, registrar } = useStore();
  const usuarios = db.usuarios.filter((u) => u.activo !== false);
  const cambiar = (u, to) => {
    if (u.id === user.id && to === '/administracion') return;
    const actual = seccionesDe(u);
    const nuevas = actual.includes(to) ? actual.filter((x) => x !== to) : [...actual, to];
    const porRol = seccionesPorRol(u.rol);
    const igual = nuevas.length === porRol.length && porRol.every((s) => nuevas.includes(s));
    update((d) => { d.usuarios.find((x) => x.id === u.id).secciones = igual ? null : nuevas; });
    registrar('admin', `${actual.includes(to) ? 'Quitó' : 'Dio'} acceso a «${SECCIONES_SISTEMA.find((s) => s.to === to).label}» a ${u.nombre}`);
  };
  return (
    <Card title="Quién entra a cada sección" actions={<span className="muted small">Haz clic en una casilla para dar o quitar el acceso</span>}>
      <div className="table-wrap">
        <table className="table compact matriz">
          <thead><tr><th>Sección</th>{usuarios.map((u) => <th key={u.id} className="center" title={`${u.nombre} · ${ROLES[u.rol].nombre}`}><span className="mx-name">{u.nombre.replace('Dra. ', '').split(' ').slice(0, 2).join(' ')}</span><span className="mx-rol">{ROLES[u.rol].nombre}</span></th>)}</tr></thead>
          <tbody>
            {GRUPOS_SEC.map((g) => [
              <tr key={g} className="mx-grupo"><td colSpan={usuarios.length + 1}>{g}</td></tr>,
              ...SECCIONES_SISTEMA.filter((s) => s.grupo === g).map((s) => (
                <tr key={s.to}>
                  <td>{s.label}</td>
                  {usuarios.map((u) => {
                    const on = s.fija || seccionesDe(u).includes(s.to);
                    const fija = s.fija || (u.id === user.id && s.to === '/administracion');
                    return (
                      <td key={u.id} className="center">
                        <button className={`mx-cell ${on ? 'on' : ''}`} disabled={fija} onClick={() => cambiar(u, s.to)} aria-label={`${s.label} · ${u.nombre}`}>
                          {on ? <Check size={15} /> : <Minus size={13} />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              )),
            ])}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// ---------------- Registro de actividad ----------------
function Actividad({ usuario, setUsuario }) {
  const { db, registrar } = useStore();
  const [tipo, setTipo] = useState('');
  const [sede, setSede] = useState('');
  const [periodo, setPeriodo] = useState('7');
  const [soloOtras, setSoloOtras] = useState(false);
  const [q, setQ] = useState('');
  const [limite, setLimite] = useState(60);
  const desde = periodo === 'todo' ? '' : new Date(Date.now() - (periodo === 'hoy' ? 0 : Number(periodo)) * DIA).toISOString().slice(0, periodo === 'hoy' ? 10 : 19);
  const base = (db.actividad || []).filter((l) => (!desde || l.fecha >= desde) && (!usuario || l.userId === usuario));
  const lista = base.filter((l) => (!tipo || l.tipo === tipo) && (!sede || l.sede === sede) && (!soloOtras || l.otraSede) && (!q || `${l.detalle} ${l.seccion} ${l.nombre}`.toLowerCase().includes(q.toLowerCase())));
  const cuenta = (t) => base.filter((l) => l.tipo === t).length;
  const otras = base.filter((l) => l.otraSede);
  const resumenOtras = Object.values(otras.reduce((m, l) => {
    const k = l.userId;
    m[k] = m[k] || { userId: k, nombre: db.usuarios.find((u) => u.id === k)?.nombre || l.nombre, propia: db.usuarios.find((u) => u.id === k)?.unidad, sedes: {}, total: 0, descargas: 0 };
    m[k].total += 1;
    if (l.tipo === 'descarga') m[k].descargas += 1;
    if (l.sede) m[k].sedes[l.sede] = (m[k].sedes[l.sede] || 0) + 1;
    return m;
  }, {})).sort((a, b) => b.total - a.total);

  const exportar = async () => {
    const { default: writeExcelFile } = await import('write-excel-file/browser');
    const cab = ['Fecha y hora', 'Usuario', 'Tipo', 'Sección', 'Detalle', 'Sede', 'Otra sede'];
    const data = [cab.map((value) => ({ value, fontWeight: 'bold', backgroundColor: '#0E2A4D', color: '#FFFFFF' })), ...lista.map((l) => [fmtHora(l.fecha), l.nombre, TIPOS_ACTIVIDAD[l.tipo]?.label || l.tipo, l.seccion, l.detalle, l.sede ? nombreUnidad(db, l.sede) : '', l.otraSede ? 'Sí' : ''].map((value) => ({ value: String(value) })))];
    await writeExcelFile(data, { columns: [18, 24, 18, 26, 60, 20, 10].map((width) => ({ width })), sheet: 'Actividad' }).toFile(`registro_actividad_${new Date().toISOString().slice(0, 10)}.xlsx`);
    registrar('descarga', `Exportó el registro de actividad (${lista.length} filas)`);
  };

  return (
    <>
      <div className="toolbar">
        <select value={usuario} onChange={(e) => setUsuario(e.target.value)} aria-label="Usuario"><option value="">Todos los usuarios</option>{db.usuarios.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</select>
        <select value={periodo} onChange={(e) => setPeriodo(e.target.value)} aria-label="Periodo"><option value="hoy">Hoy</option><option value="7">Últimos 7 días</option><option value="30">Últimos 30 días</option><option value="todo">Todo</option></select>
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} aria-label="Tipo"><option value="">Todo tipo de acción</option>{Object.entries(TIPOS_ACTIVIDAD).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}</select>
        <select value={sede} onChange={(e) => setSede(e.target.value)} aria-label="Sede"><option value="">Todas las sedes</option>{db.unidades.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</select>
        <label className="chk"><input type="checkbox" checked={soloOtras} onChange={(e) => setSoloOtras(e.target.checked)} /> Solo accesos a otras sedes</label>
        <div className="search"><Search size={15} /><input placeholder="Buscar archivo, sección…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <button className="btn" onClick={exportar}><Download size={15} /> Excel</button>
      </div>
      <div className="stats">
        <Stat label="Acciones registradas" value={base.length} hint={`${new Set(base.map((l) => l.userId)).size} usuarios`} />
        <Stat label="Descargas" value={cuenta('descarga')} hint={`${cuenta('archivo')} vistas de archivos`} />
        <Stat label="Modificaciones" value={cuenta('modificacion')} hint={`${cuenta('admin')} cambios de administración`} />
        <Stat label="Accesos a otras sedes" value={otras.length} hint="Repositorios o archivos fuera de su sede" tone={otras.length ? 'warn' : 'ok'} />
      </div>
      {resumenOtras.length > 0 && (
        <Card title="Quién entra a repositorios de otras sedes">
          <div className="otras-grid">
            {resumenOtras.map((r) => (
              <button key={r.userId} className="otras-card" onClick={() => { setUsuario(r.userId); setSoloOtras(true); }}>
                <AlertTriangle size={16} />
                <span className="grow"><strong>{r.nombre}</strong><span className="muted small">Su sede: {r.propia ? nombreUnidad(db, r.propia) : '—'} · {r.total} accesos{r.descargas ? ` · ${r.descargas} descargas` : ''}</span>
                  <span className="small">{Object.entries(r.sedes).sort((a, b) => b[1] - a[1]).map(([s, n]) => `${nombreUnidad(db, s)} (${n})`).join(' · ')}</span></span>
              </button>
            ))}
          </div>
        </Card>
      )}
      <Card>
        {lista.length === 0 ? <Empty>No hay actividad con estos filtros.</Empty> : (
          <div className="table-wrap">
            <table className="table compact">
              <thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Acción</th><th>Sección</th><th>Detalle</th><th>Sede</th></tr></thead>
              <tbody>
                {lista.slice(0, limite).map((l) => (
                  <tr key={l.id} className={l.otraSede ? 'row-alerta' : ''}>
                    <td className="nowrap">{fmtHora(l.fecha)}</td>
                    <td><button className="link-btn" onClick={() => setUsuario(l.userId)}>{l.nombre}</button></td>
                    <td><Badge tone={TIPOS_ACTIVIDAD[l.tipo]?.tono}>{TIPOS_ACTIVIDAD[l.tipo]?.label || l.tipo}</Badge></td>
                    <td className="small">{l.seccion}</td>
                    <td>{l.detalle}</td>
                    <td className="nowrap small">{l.sede ? nombreUnidad(db, l.sede) : '—'}{l.otraSede && <div className="cell-err"><AlertTriangle size={11} /> Otra sede</div>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {lista.length > limite && <p className="muted small">Se muestran {limite} de {lista.length}. <button className="link-btn" onClick={() => setLimite(limite + 100)}>Mostrar 100 más</button> o exporta a Excel.</p>}
          </div>
        )}
      </Card>
    </>
  );
}
