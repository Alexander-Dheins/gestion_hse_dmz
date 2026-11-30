// Gestión del equipo HSE (estructura del archivo GESTION_EQUIPO_HSE_DMZ): equipo, roster diario,
// cuota de supervisores HSE por servicio, reporte semanal de los lunes y registro de requerimientos (RQs).
// Todos los nombres son ficticios.

export const CARGOS_HSE = ['Gerente HSE', 'Jefe HSE', 'Supervisor líder HSE', 'Supervisor HSE', 'Supervisor Jr HSE', 'Asistente HSE', 'Monitor HSE', 'Analista HSE'];
export const CATEGORIAS_EQ = ['Staff', 'Permanente', 'Intermitente'];
// Códigos del roster que no son una sede
export const CODIGOS = {
  OFI: { nombre: 'Oficina', color: '#7c8db5' },
  COM: { nombre: 'Compensación', color: '#b9a7e8' },
  DES: { nombre: 'Feriado / descanso', color: '#cfd6df' },
  VAC: { nombre: 'Vacaciones', color: '#5fc3b0' },
  DM: { nombre: 'Descanso médico / permiso', color: '#e98b8b' },
};
export const FUNCIONES_ROSTER = ['Supervisor HSE de servicio', 'Líder HSE de guardia', 'Supervisor HSE de turno', 'Monitor HSE de taller', 'Responsable de parada', 'Gestión'];
export const ESTADOS_RQ = ['Pendiente', 'En proceso', 'Atendido'];
export const PRIORIDADES_RQ = ['Crítica', 'Alta', 'Media'];
export const CATEGORIAS_RQ = ['EPP', 'Equipos y accesorios', 'Utilajes varios', 'Formatos / señalización / útiles', 'Capacitación / acreditación'];

const iso = (d) => d.toISOString().slice(0, 10);
const mas = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const dow = (s) => new Date(s + 'T00:00:00Z').getUTCDay();
function rng(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

const FICTICIOS = [
  'Andrea Paredes Luna', 'Bruno Cárdenas Ríos', 'Carmen Velarde Soto', 'Daniel Huarca Mena', 'Elena Quispe Torres', 'Fernando Ccama Flores',
  'Gabriela Núñez Pari', 'Héctor Salinas Cruz', 'Iris Mamani Rojas', 'Julio Benavente Apaza', 'Karen Zúñiga Leiva', 'Lucio Ticona Valdez',
  'Mónica Arce Llerena', 'Nilton Condori Ramos', 'Olga Pinto Herrera', 'Raúl Chávez Ugarte',
];

// Cuota de supervisores HSE y personal proyectado de cada parada (si no la tiene)
export function completarParadas(db) {
  db.paradas.forEach((p, i) => {
    if (p.personal == null) p.personal = 30 + ((i * 47 + p.equipo.length * 13) % 170);
    if (p.cuotaHSE == null) p.cuotaHSE = Math.max(1, Math.ceil(p.personal / 40));
    if (p.movilizacion == null) p.movilizacion = mas(p.inicio, -3);
  });
}

export function buildEquipo(db) {
  const r = rng(12);
  const ums = db.unidades.filter((u) => u.tipo !== 'taller').map((u) => u.id);
  const eq = [];
  let k = 1;
  const add = (o) => eq.push({ id: `HSE-${String(k++).padStart(3, '0')}`, estado: 'Activo', departamento: 'Arequipa', especialidad: 'Ingeniería industrial', contratoFin: null, homologaciones: [], usuarioId: null, ...o });
  const hoyIso = iso(new Date());
  add({ nombre: 'Carla Mendoza', cargo: 'Gerente HSE', categoria: 'Staff', sedeBase: null, usuarioId: 'u1', departamento: 'Lima', homologaciones: ums.slice(0, 4) });
  add({ nombre: 'Diego Salas', cargo: 'Analista HSE', categoria: 'Staff', sedeBase: 'UM2', usuarioId: 'u6', homologaciones: ['UM1', 'UM2'] });
  add({ nombre: 'Jorge Quispe', cargo: 'Supervisor líder HSE', categoria: 'Staff', sedeBase: 'UM1', usuarioId: 'u2', especialidad: 'Ingeniería de minas', homologaciones: ['UM1', 'UM4'] });
  add({ nombre: 'Rosa Huamán', cargo: 'Supervisor líder HSE', categoria: 'Staff', sedeBase: 'UM2', usuarioId: 'u3', especialidad: 'Ingeniería ambiental', homologaciones: ['UM2', 'UM3'] });
  add({ nombre: 'Luis Torres', cargo: 'Supervisor HSE', categoria: 'Permanente', sedeBase: 'UM1', usuarioId: 'u4', homologaciones: ['UM1', 'UM2'] });
  add({ nombre: 'Milagros Rojas', cargo: 'Asistente HSE', categoria: 'Staff', sedeBase: 'UM1', usuarioId: 'u5', homologaciones: ['UM1'] });
  ['T1', 'T2', 'T4'].forEach((t, i) => add({ nombre: FICTICIOS[13 + i], cargo: 'Monitor HSE', categoria: 'Staff', sedeBase: t, especialidad: 'Seguridad industrial' }));
  FICTICIOS.slice(0, 13).forEach((nombre, i) => {
    const homo = ums.filter(() => r() < 0.4);
    if (!homo.length) homo.push(ums[i % ums.length]);
    const fin = r() < 0.2 ? mas(hoyIso, 5 + Math.floor(r() * 25)) : mas(hoyIso, 60 + Math.floor(r() * 300));
    add({ nombre, cargo: i % 6 === 5 ? 'Supervisor Jr HSE' : 'Supervisor HSE', categoria: i < 2 ? 'Permanente' : 'Intermitente', sedeBase: null, homologaciones: homo, contratoFin: fin, especialidad: ['Ingeniería de minas', 'Ingeniería industrial', 'Ingeniería metalúrgica', 'Ingeniería ambiental', 'Seguridad industrial y minera'][i % 5], departamento: ['Arequipa', 'Lima', 'Puno', 'Junín', 'Cusco'][i % 5] });
  });
  // Un supervisor cesado (se conserva su historial)
  eq[eq.length - 1].estado = 'Cesado';
  return eq;
}

// Roster: rangos de días por persona con un código (sede u OFI/COM/DES/VAC/DM)
export function buildRoster(db, equipo, hoyIso = iso(new Date())) {
  const r = rng(58);
  const out = [];
  let k = 1;
  const add = (personaId, codigo, desde, hasta, funcion = '', paradaId = null) => { if (hasta >= desde) out.push({ id: `RS-${String(k++).padStart(4, '0')}`, personaId, codigo, funcion, desde, hasta, turno: 'Día', paradaId, nota: '' }); };
  const desde0 = mas(hoyIso.slice(0, 8) + '01', -62);
  const hasta0 = mas(hoyIso.slice(0, 8) + '01', 75);
  const ocupado = {}; // personaId -> [[d1,d2]]
  const libre = (pid, a, b) => !(ocupado[pid] || []).some(([x, y]) => x <= b && y >= a);
  const marcar = (pid, a, b) => { (ocupado[pid] = ocupado[pid] || []).push([a, b]); };
  const per = (id) => equipo.find((e) => e.usuarioId === id);

  // Líderes de sede: 14 en su sede x 7 de compensación
  [['u2', 0], ['u3', 7]].forEach(([uid, off]) => {
    const e = per(uid);
    for (let d = mas(desde0, off); d < hasta0; d = mas(d, 21)) { add(e.id, e.sedeBase, d, mas(d, 13), 'Líder HSE de guardia'); add(e.id, 'COM', mas(d, 14), mas(d, 20)); marcar(e.id, d, mas(d, 20)); }
  });
  // Luis Torres: supervisor de turno en su sede 10x4
  const lt = per('u4');
  for (let d = mas(desde0, 3); d < hasta0; d = mas(d, 14)) { add(lt.id, 'UM1', d, mas(d, 9), 'Supervisor HSE de turno'); add(lt.id, 'COM', mas(d, 10), mas(d, 13)); marcar(lt.id, d, mas(d, 13)); }
  // Oficina de lunes a viernes para gerencia, análisis y asistencia; visitas a sedes
  ['u1', 'u6', 'u5'].forEach((uid, j) => {
    const e = per(uid);
    let d = desde0;
    while (d < hasta0) {
      let f = d;
      const w = dow(d);
      if (w === 0 || w === 6) { while (f < hasta0 && [0, 6].includes(dow(mas(f, 1)))) f = mas(f, 1); add(e.id, 'DES', d, f); }
      else {
        while (f < hasta0 && ![0, 6].includes(dow(mas(f, 1)))) f = mas(f, 1);
        if (r() < 0.25 && e.homologaciones.length) { const s = e.homologaciones[Math.floor(r() * e.homologaciones.length)]; add(e.id, s, d, mas(d, 1), 'Gestión'); add(e.id, 'OFI', mas(d, 2), f); }
        else add(e.id, uid === 'u5' && j ? 'UM1' : 'OFI', d, f, uid === 'u5' ? 'Gestión' : '');
      }
      marcar(e.id, d, f);
      d = mas(f, 1);
    }
  });
  // Monitores de taller: lunes a sábado en su taller
  equipo.filter((e) => e.cargo === 'Monitor HSE').forEach((e, i) => {
    let d = desde0;
    while (d < hasta0) {
      let f = d;
      if (dow(d) === 0) { add(e.id, 'DES', d, d); d = mas(d, 1); continue; }
      while (f < hasta0 && dow(mas(f, 1)) !== 0) f = mas(f, 1);
      add(e.id, e.sedeBase, d, f, 'Monitor HSE de taller');
      d = mas(f, 1);
    }
    if (i === 0) { const v = mas(hoyIso, 20); out.forEach((x) => { if (x.personaId === e.id && x.desde <= mas(v, 9) && x.hasta >= v) x.codigo = 'VAC'; }); }
    marcar(e.id, desde0, hasta0);
  });
  // Supervisores de servicio para cada parada: desde la movilización hasta el fin, luego compensación
  let brecha = 0;
  const pool = equipo.filter((e) => ['Supervisor HSE', 'Supervisor Jr HSE'].includes(e.cargo) && !e.usuarioId);
  db.paradas.filter((p) => p.fin >= desde0 && p.inicio <= hasta0).sort((a, b) => a.inicio.localeCompare(b.inicio)).forEach((p) => {
    const a = p.movilizacion || mas(p.inicio, -3); const b = p.fin;
    const compB = mas(b, Math.ceil(((Date.parse(b) - Date.parse(a)) / 86400000 + 1) / 2));
    // Algunas paradas quedan con un supervisor menos (brecha de cobertura)
    const meta = Math.max(1, p.cuotaHSE - (!brecha && p.inicio > hoyIso ? (brecha = 1) : 0));
    const cand = pool.filter((e) => e.estado === 'Activo' && libre(e.id, a, compB)).sort((x, y) => (y.homologaciones.includes(p.unidad) ? 1 : 0) - (x.homologaciones.includes(p.unidad) ? 1 : 0));
    cand.slice(0, meta).forEach((e) => { add(e.id, p.unidad, a, b, 'Supervisor HSE de servicio', p.id); add(e.id, 'COM', mas(b, 1), compB); marcar(e.id, a, compB); });
  });
  // Un descanso médico y unas vacaciones entre los intermitentes
  // Un descanso médico reciente y unas vacaciones que incluyen hoy (en quien esté libre)
  const libreAct = (a, b) => pool.find((e) => e.estado === 'Activo' && libre(e.id, a, b));
  const dm = libreAct(mas(hoyIso, -4), mas(hoyIso, 0)) || libreAct(mas(hoyIso, -3), mas(hoyIso, -1));
  if (dm) { add(dm.id, 'DM', ...(libre(dm.id, mas(hoyIso, -4), hoyIso) ? [mas(hoyIso, -4), hoyIso] : [mas(hoyIso, -3), mas(hoyIso, -1)])); marcar(dm.id, mas(hoyIso, -4), hoyIso); }
  for (const n of [10, 6, 3]) { const v = libreAct(hoyIso, mas(hoyIso, n)); if (v) { add(v.id, 'VAC', hoyIso, mas(hoyIso, n)); break; } }
  return out;
}

export function lunesDe(s) { const w = dow(s); return mas(s, w === 0 ? -6 : 1 - w); }

export function buildReporteSemanal(hoyIso = iso(new Date())) {
  const l = lunesDe(hoyIso);
  const prev = mas(l, -7);
  const sem = (pend, fb) => ({ pendientes: pend, feedback: fb });
  return {
    [prev]: {
      UM1: sem(['Convocatoria de supervisores HSE intermitentes baja para la PDP de diciembre', 'Renovación de EPP del equipo HSE: falta entrega de zapatos de seguridad'], ['Coordinar con recursos humanos una convocatoria adicional esta semana']),
      UM2: sem(['Reunión del CSST en site pendiente de confirmar'], ['Asistirá la gerencia HSE']),
    },
    [l]: {
      UM1: sem(['Supervisor con contrato por vencer asignado a la próxima parada', 'Cuota de supervisores HSE incompleta para la parada de chumaceras'], ['Priorizar a supervisores homologados en la unidad']),
      UM2: sem(['Formalizar quién asistirá a la reunión trimestral en site'], []),
      T4: sem(['Señalización de la zona de izaje por renovar'], ['Incluir en requerimientos del taller']),
    },
  };
}

export function buildRqs(db, hoyIso = iso(new Date())) {
  const r = rng(31);
  const base = [
    ['UM1', 'Utilajes varios', 'Portadocumentos metálicos para las paradas de planta', 'Planeamiento de la unidad'],
    ['UM1', 'EPP', 'Chalecos para observadores de conducta (2 por observador)', 'Logística'],
    ['UM1', 'Capacitación / acreditación', 'Curso de supervisor de izajes para supervisores mecánicos y HSE', 'Jefatura HSE'],
    ['UM1', 'Formatos / señalización / útiles', 'Impresión de formatos SSO para la PDP de diciembre', 'Logística'],
    ['UM2', 'Utilajes varios', 'Fabricación de biombos metálicos para zonas de soldadura', 'Taller 04'],
    ['UM2', 'Equipos y accesorios', 'Detector multigas adicional para espacios confinados', 'Logística'],
    ['UM2', 'Capacitación / acreditación', 'Matriz de acreditaciones del personal de PDP', 'Administración de la unidad'],
    ['UM3', 'EPP', 'Trajes de cuero para soldadura en tallas grandes', 'Logística'],
    ['UM3', 'Equipos y accesorios', 'Impresora para la oficina HSE de campo', 'Planeamiento de la unidad'],
    ['UM4', 'Formatos / señalización / útiles', 'Paneles informativos y señaléticas del área de trabajo', 'Planeamiento de la unidad'],
    ['UM4', 'Equipos y accesorios', 'Mochilas portaherramientas para supervisores', 'Confecciones'],
    ['T1', 'Formatos / señalización / útiles', 'Útiles de escritorio para el taller', 'Logística'],
    ['T4', 'Utilajes varios', 'Soportes para banners de seguridad', 'Taller 04'],
    ['T4', 'EPP', 'Careta de esmerilar con protección facial completa', 'Almacén'],
    ['T2', 'Capacitación / acreditación', 'Monitoreo de agentes ocupacionales del taller', 'Salud ocupacional'],
  ];
  const cont = {};
  return base.map(([sede, categoria, descripcion, responsable], i) => {
    cont[sede] = (cont[sede] || 0) + 1;
    const fecha = mas(hoyIso, -(5 + Math.floor(r() * 220)));
    const x = r();
    const estado = x < 0.42 ? 'Pendiente' : x < 0.78 ? 'En proceso' : 'Atendido';
    const seguimiento = [{ fecha, texto: 'Se envió el requerimiento por correo con el detalle y la cantidad.' }];
    const tope = (f) => (f > hoyIso ? hoyIso : f);
    if (estado !== 'Pendiente') seguimiento.push({ fecha: tope(mas(fecha, 4 + Math.floor(r() * 20))), texto: estado === 'Atendido' ? 'Se recibió lo solicitado y se dio conformidad.' : 'Atención parcial: se recibió una parte de lo solicitado.' });
    if (estado === 'Pendiente' && r() < 0.6) seguimiento.push({ fecha: tope(mas(fecha, 15 + Math.floor(r() * 30))), texto: 'Se reiteró la solicitud en la reunión de coordinación.' });
    return {
      id: `${sede}-${String(cont[sede]).padStart(3, '0')}`, fecha, sede, categoria, descripcion, estado,
      prioridad: i % 5 === 2 ? 'Crítica' : i % 3 === 0 ? 'Alta' : 'Media', evidencia: '', responsable,
      fechaAtencion: estado === 'Atendido' ? seguimiento[seguimiento.length - 1].fecha : null, seguimiento,
    };
  });
}
