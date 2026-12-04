import { Routes, Route, Navigate } from 'react-router-dom';
import { useStore } from './store.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import MiGestion from './pages/MiGestion.jsx';
import ActosCondiciones from './pages/ActosCondiciones.jsx';
import { VARIANTE } from './lib/variante.js';
import UnidadDetalle from './pages/UnidadDetalle.jsx';
import Administracion from './pages/Administracion.jsx';
import Programacion from './pages/Programacion.jsx';
import Unidades from './pages/Unidades.jsx';
import ParadaDetalle from './pages/ParadaDetalle.jsx';
import Requerimientos from './pages/Requerimientos.jsx';
import Iperc from './pages/Iperc.jsx';
import Inspecciones from './pages/Inspecciones.jsx';
import ProgramaDetalle from './pages/inspecciones/ProgramaDetalle.jsx';
import Incidentes from './pages/Incidentes.jsx';
import Planes from './pages/Planes.jsx';
import Personal from './pages/Personal.jsx';
import Capacitaciones from './pages/Capacitaciones.jsx';
import Epp from './pages/Epp.jsx';
import Archivos from './pages/Archivos.jsx';
import Reportes from './pages/Reportes.jsx';
import Roles from './pages/Roles.jsx';
import Ambiente from './pages/Ambiente.jsx';
import Gestion from './pages/Gestion.jsx';
import Formatos from './pages/Formatos.jsx';
import NoConformidades from './pages/NoConformidades.jsx';
import Estadisticas from './pages/Estadisticas.jsx';
import ReporteMensual from './pages/ReporteMensual.jsx';
import Sgsst from './pages/Sgsst.jsx';

export default function App() {
  const { user } = useStore();
  if (!user) return <Login />;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={VARIANTE === 't2' ? <MiGestion /> : <Dashboard />} />
        <Route path="panel" element={<Dashboard />} />
        <Route path="mi-gestion" element={<MiGestion />} />
        <Route path="actos" element={<ActosCondiciones />} />
        <Route path="unidades" element={<Unidades />} />
        <Route path="unidades/:id" element={<UnidadDetalle />} />
        <Route path="paradas" element={<Navigate to="/unidades" replace />} />
        <Route path="paradas/:id" element={<ParadaDetalle />} />
        <Route path="permisos/*" element={<Navigate to="/" replace />} />
        <Route path="requerimientos" element={<Requerimientos />} />
        <Route path="iperc" element={<Iperc />} />
        <Route path="inspecciones" element={<Inspecciones />} />
        <Route path="inspecciones/programa/:actId" element={<ProgramaDetalle />} />
        <Route path="incidentes" element={<Incidentes />} />
        <Route path="planes" element={<Planes />} />
        <Route path="personal" element={<Personal />} />
        <Route path="capacitaciones" element={<Capacitaciones />} />
        <Route path="epp" element={<Epp />} />
        <Route path="archivos" element={<Archivos />} />
        <Route path="reportes" element={<Reportes />} />
        <Route path="roles" element={<Roles />} />
        <Route path="salud" element={<Navigate to="/" replace />} />
        <Route path="programacion" element={<Programacion />} />
        <Route path="ambiente" element={<Ambiente />} />
        <Route path="gestion" element={<Gestion />} />
        <Route path="formatos" element={<Formatos />} />
        <Route path="no-conformidades" element={<NoConformidades />} />
        <Route path="estadisticas" element={<Estadisticas />} />
        <Route path="reporte-mensual" element={<ReporteMensual />} />
        <Route path="sgsst" element={<Sgsst />} />
        <Route path="administracion" element={<Administracion />} />
        <Route path="fase/salud" element={<Navigate to="/" replace />} />
        <Route path="fase/ambiente" element={<Navigate to="/ambiente" replace />} />
        <Route path="fase/gestion" element={<Navigate to="/gestion" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
