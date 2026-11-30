import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore, hoy } from '../store.jsx';
import { PageHeader } from '../components/ui.jsx';
import { MESES } from './programacion/comun.js';
import Roster from './programacion/Roster.jsx';
import Equipo from './programacion/Equipo.jsx';
import Reporte from './programacion/Reporte.jsx';
import Liderazgo from './programacion/Liderazgo.jsx';

const TABS = [['roster', 'Roster del mes'], ['equipo', 'Equipo HSE'], ['reporte', 'Reporte de los lunes'], ['liderazgo', 'Cumplimiento de liderazgo']];

export default function Programacion() {
  const { db } = useStore();
  const h = hoy();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([k]) => k === params.get('tab')) ? params.get('tab') : 'roster';
  const setTab = (k) => setParams(k === 'roster' ? {} : { tab: k }, { replace: true });
  const [ym, setYm] = useState({ y: Number(h.slice(0, 4)), m: Number(h.slice(5, 7)) - 1 });
  const { y, m } = ym;
  const mover = (d) => setYm(({ y: yy, m: mm }) => { const t = mm + d; return { y: yy + Math.floor(t / 12), m: ((t % 12) + 12) % 12 }; });
  const activos = (db.equipo || []).filter((e) => e.estado === 'Activo').length;

  return (
    <>
      <PageHeader title="Programación de líderes" subtitle={`Roster diario del equipo HSE (${activos} activos): en qué sede está cada uno, sus compensaciones y descansos, la cobertura de supervisores HSE que pide cada parada, el reporte de los lunes y el cumplimiento de liderazgo.`} />
      <div className="tabs tabs-main">
        {TABS.map(([k, l]) => <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </div>
      {tab !== 'reporte' && (
        <div className="toolbar">
          <div className="cal-nav">
            <button className="icon-btn" onClick={() => mover(-1)} aria-label="Mes anterior"><ChevronLeft size={18} /></button>
            <strong>{MESES[m]} {y}</strong>
            <button className="icon-btn" onClick={() => mover(1)} aria-label="Mes siguiente"><ChevronRight size={18} /></button>
            <button className="btn btn-sm" onClick={() => setYm({ y: Number(h.slice(0, 4)), m: Number(h.slice(5, 7)) - 1 })}>Hoy</button>
          </div>
        </div>
      )}
      {tab === 'roster' && <Roster y={y} m={m} />}
      {tab === 'equipo' && <Equipo y={y} m={m} />}
      {tab === 'reporte' && <Reporte />}
      {tab === 'liderazgo' && <Liderazgo y={y} m={m} />}
    </>
  );
}
