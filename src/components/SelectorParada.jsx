import { useEffect, useMemo, useState } from 'react';
import { useStore, hoy } from '../store.jsx';
import { Field } from './ui.jsx';

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const clave = (iso) => iso.slice(0, 7); // AAAA-MM
const finDeMes = (k) => { const [y, m] = k.split('-').map(Number); return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10); };
const siguiente = (k) => { const [y, m] = k.split('-').map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}`; };
const etiquetaMes = (k) => { const [y, m] = k.split('-').map(Number); return `${MESES[m - 1]} ${y}`; };
const enMes = (p, k) => p.inicio <= finDeMes(k) && p.fin >= `${k}-01`;

// Paradas que se pueden elegir: las del mes actual y las de meses siguientes
export function paradasVigentes(db, unidad) {
  const mesActual = clave(hoy());
  return db.paradas.filter((p) => p.unidad === unidad && p.fin >= `${mesActual}-01`);
}

// Primero el mes (actual o siguientes) y luego la parada de ese mes
export default function SelectorParada({ unidad, value, onChange, requerido = false, etiqueta = 'Parada o proyecto' }) {
  const { db } = useStore();
  const mesActual = clave(hoy());
  const vigentes = useMemo(() => paradasVigentes(db, unidad), [db, unidad]);
  const meses = useMemo(() => {
    if (!vigentes.length) return [];
    const ultimo = vigentes.reduce((m, p) => (clave(p.fin) > m ? clave(p.fin) : m), mesActual);
    const out = [];
    for (let k = mesActual; k <= ultimo; k = siguiente(k)) {
      const n = vigentes.filter((p) => enMes(p, k)).length;
      if (n) out.push({ k, n });
    }
    return out;
  }, [vigentes, mesActual]);
  const elegida = db.paradas.find((p) => p.id === value);
  const [mes, setMes] = useState(() => (elegida ? (clave(elegida.inicio) < mesActual ? mesActual : clave(elegida.inicio)) : meses[0]?.k || mesActual));
  useEffect(() => { if (!meses.some((m) => m.k === mes) && meses[0]) setMes(meses[0].k); }, [meses]); // eslint-disable-line
  const delMes = vigentes.filter((p) => enMes(p, mes)).sort((a, b) => a.inicio.localeCompare(b.inicio));
  const u = db.unidades.find((x) => x.id === unidad);

  if (!u || u.tipo === 'taller') return null; // los talleres no tienen paradas de planta
  if (!meses.length) {
    return (
      <Field label={etiqueta}>
        <input disabled value={requerido ? 'No hay paradas este mes ni programadas' : 'Sin paradas este mes ni programadas'} />
      </Field>
    );
  }
  return (
    <div className="par-sel">
      <Field label="Mes de la parada">
        <select value={mes} onChange={(e) => { setMes(e.target.value); if (value && !vigentes.find((p) => p.id === value && enMes(p, e.target.value))) onChange(''); }}>
          {meses.map((m) => <option key={m.k} value={m.k}>{etiquetaMes(m.k)}{m.k === mesActual ? ' (actual)' : ''} · {m.n}</option>)}
        </select>
      </Field>
      <Field label={`${etiqueta}${requerido ? '' : ' (opcional)'}`}>
        <select value={value || ''} onChange={(e) => onChange(e.target.value)}>
          {!requerido && <option value="">Sin parada (operación normal)</option>}
          {requerido && !value && <option value="">Elige la parada…</option>}
          {delMes.map((p) => <option key={p.id} value={p.id}>{p.id} · {p.equipo} · {p.estado}</option>)}
        </select>
      </Field>
    </div>
  );
}
