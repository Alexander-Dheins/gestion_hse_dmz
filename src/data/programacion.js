// Programación de líderes ficticia (régimen 14x7) para que el calendario no empiece vacío
export const FUNCIONES = ['Líder HSE de guardia', 'Supervisor HSE de turno', 'Responsable de parada', 'Responsable de taller'];
const iso = (d) => d.toISOString().slice(0, 10);
const mas = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };

export function buildProgramacion() {
  const out = [];
  let k = 1;
  const add = (personaId, sede, funcion, desde, hasta, turno = 'Día') => out.push({ id: `PG-${String(k++).padStart(4, '0')}`, personaId, sede, funcion, turno, desde, hasta, nota: '' });
  // Cerro Azul: Jorge Quispe 14 días, Luis Torres lo releva 7 días; Milagros Rojas de supervisora de turno noche
  // Pampa Roja: Rosa Huamán 14 días, Diego Salas la releva 7 días
  const ciclos = [['UM1', 'u2', 'u4', '2026-09-01'], ['UM2', 'u3', 'u6', '2026-09-08']];
  ciclos.forEach(([sede, titular, relevo, inicio]) => {
    for (let d = inicio; d < '2027-01-01'; d = mas(d, 21)) {
      add(titular, sede, 'Líder HSE de guardia', d, mas(d, 13));
      add(relevo, sede, 'Líder HSE de guardia', mas(d, 14), mas(d, 20));
    }
  });
  for (let d = '2026-09-04'; d < '2027-01-01'; d = mas(d, 14)) add('u5', 'UM1', 'Supervisor HSE de turno', d, mas(d, 6), 'Noche');
  // Responsable de las paradas en curso o programadas de Cerro Azul
  add('u7', 'UM1', 'Responsable de parada', '2026-11-25', '2026-12-01');
  add('u7', 'UM1', 'Responsable de parada', '2026-12-06', '2026-12-09');
  return out;
}
