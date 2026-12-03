// Genera en el navegador las imágenes de las evidencias de demostración (registro llenado y fotos),
// para que el visor muestre algo real sin guardar archivos pesados en el demo.

const fmt = (iso) => (iso ? iso.split('-').reverse().join('/') : '');

function texto(ctx, t, x, y, maxW, lh) {
  const pal = String(t).split(' ');
  let linea = '';
  pal.forEach((p) => {
    const prueba = linea ? `${linea} ${p}` : p;
    if (ctx.measureText(prueba).width > maxW && linea) { ctx.fillText(linea, x, y); y += lh; linea = p; } else linea = prueba;
  });
  if (linea) ctx.fillText(linea, x, y);
  return y + lh;
}

function registro(ctx, W, H, d) {
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0e2a4d'; ctx.fillRect(0, 0, W, 110);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 30px Arial'; ctx.fillText('DMZ · REGISTRO DE INSPECCIÓN', 40, 52);
  ctx.font = '20px Arial'; ctx.fillText(`${d.documento} · Versión vigente`, 40, 86);
  ctx.fillStyle = '#1f2b3a'; ctx.font = 'bold 26px Arial';
  let y = texto(ctx, d.actividad, 40, 160, W - 80, 32);
  const campos = [['Sede', d.sede], ['Periodo', d.mes], ['Fecha de inspección', fmt(d.fecha)], ['Inspeccionado por', d.ejecutor], ['Resultado', d.resultado]];
  ctx.font = '20px Arial';
  y += 6;
  campos.forEach(([k, v], i) => {
    ctx.strokeStyle = '#c9d2de'; ctx.strokeRect(40, y + i * 44, W - 80, 44);
    ctx.fillStyle = '#eef2f7'; ctx.fillRect(41, y + i * 44 + 1, 260, 42);
    ctx.fillStyle = '#5b6b80'; ctx.fillText(k, 54, y + i * 44 + 29);
    ctx.fillStyle = '#1f2b3a'; ctx.fillText(v, 320, y + i * 44 + 29);
  });
  y += campos.length * 44 + 40;
  ctx.fillStyle = '#0e2a4d'; ctx.font = 'bold 20px Arial'; ctx.fillText(`${d.unidad}: ${d.revisados}`, 40, y);
  y += 16;
  const filas = Math.min(d.revisados, 12);
  ctx.font = '18px Arial';
  const enc = ['N.º', 'Ítem / ubicación', 'Estado', 'Observación'];
  const xs = [40, 110, 560, 680];
  ctx.fillStyle = '#0e2a4d'; ctx.fillRect(40, y, W - 80, 36);
  ctx.fillStyle = '#fff'; enc.forEach((e, i) => ctx.fillText(e, xs[i] + 10, y + 25));
  y += 36;
  for (let i = 0; i < filas; i++) {
    const mal = i < d.observados;
    ctx.fillStyle = i % 2 ? '#f6f8fb' : '#fff'; ctx.fillRect(40, y, W - 80, 34);
    ctx.fillStyle = '#1f2b3a';
    ctx.fillText(String(i + 1).padStart(2, '0'), xs[0] + 10, y + 23);
    ctx.fillText(`Punto ${i + 1} · zona ${String.fromCharCode(65 + (i % 4))}`, xs[1] + 10, y + 23);
    ctx.fillStyle = mal ? '#c0262d' : '#15803d'; ctx.font = 'bold 18px Arial'; ctx.fillText(mal ? '✗ Observado' : '✓ Conforme', xs[2] + 4, y + 23);
    ctx.font = '18px Arial'; ctx.fillStyle = '#5b6b80'; ctx.fillText(mal ? 'Requiere atención' : '—', xs[3] + 10, y + 23);
    y += 34;
  }
  if (d.revisados > filas) { ctx.fillStyle = '#5b6b80'; ctx.fillText(`… y ${d.revisados - filas} ítems más en la hoja 2`, 50, y + 26); }
  y = H - 170;
  ctx.strokeStyle = '#1f2b3a'; ctx.beginPath(); ctx.moveTo(60, y + 60); ctx.lineTo(380, y + 60); ctx.moveTo(W - 380, y + 60); ctx.lineTo(W - 60, y + 60); ctx.stroke();
  ctx.fillStyle = '#1f2b3a'; ctx.fillText('Firma del inspector', 130, y + 88); ctx.fillText('V.º B.º HSE', W - 270, y + 88);
  ctx.strokeStyle = '#2b5fae'; ctx.lineWidth = 2; ctx.beginPath();
  ctx.moveTo(90, y + 50); ctx.bezierCurveTo(140, y + 10, 170, y + 70, 220, y + 30); ctx.bezierCurveTo(250, y + 10, 290, y + 60, 340, y + 35); ctx.stroke();
  ctx.lineWidth = 1;
  ctx.fillStyle = '#9aa7b8'; ctx.font = '16px Arial'; ctx.fillText('Documento de demostración · datos ficticios', 40, H - 30);
}

function foto(ctx, W, H, d, obs) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#9fb3c8'); g.addColorStop(0.55, '#c8d1da'); g.addColorStop(0.56, '#6f7680'); g.addColorStop(1, '#4b5058');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Muro y columnas del taller
  ctx.fillStyle = '#b5bfca'; ctx.fillRect(0, 120, W, H * 0.44);
  for (let x = 60; x < W; x += 260) { ctx.fillStyle = '#8c98a6'; ctx.fillRect(x, 100, 34, H * 0.47); }
  // Franja de seguridad
  for (let x = 0; x < W; x += 40) { ctx.fillStyle = (x / 40) % 2 ? '#1f2b3a' : '#f2c200'; ctx.beginPath(); ctx.moveTo(x, H * 0.56); ctx.lineTo(x + 40, H * 0.56); ctx.lineTo(x + 20, H * 0.56 + 18); ctx.lineTo(x - 20, H * 0.56 + 18); ctx.fill(); }
  // Equipo inspeccionado (genérico) con tarjeta
  const cx = W * 0.45; const base = H * 0.56;
  ctx.fillStyle = obs ? '#b23a2e' : '#c62f2f'; ctx.fillRect(cx - 45, base - 230, 90, 230);
  ctx.fillStyle = '#2a2a2a'; ctx.fillRect(cx - 25, base - 270, 50, 40);
  ctx.fillStyle = '#fff'; ctx.fillRect(cx - 32, base - 170, 64, 80);
  ctx.fillStyle = obs ? '#c0262d' : '#15803d'; ctx.fillRect(cx - 32, base - 170, 64, 18);
  ctx.fillStyle = '#1f2b3a'; ctx.font = 'bold 13px Arial'; ctx.fillText('INSP.', cx - 18, base - 125); ctx.fillText(d.mes.slice(0, 3).toUpperCase(), cx - 15, base - 105);
  // Señal
  ctx.fillStyle = '#1f7a3a'; ctx.fillRect(W * 0.7, 170, 170, 110); ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Arial'; ctx.fillText('PUNTO DE', W * 0.7 + 25, 215); ctx.fillText('INSPECCIÓN', W * 0.7 + 18, 248);
  if (obs) { ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, base - 130, 120, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 1; }
  // Barra de datos de la foto
  ctx.fillStyle = 'rgba(0,0,0,.62)'; ctx.fillRect(0, H - 74, W, 74);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Arial'; ctx.fillText(`${d.sede} · ${fmt(d.fecha)} · ${obs ? 'observación' : 'inspección'}`, 24, H - 42);
  ctx.font = '17px Arial'; ctx.fillText(`${d.actividad} · ${d.ejecutor} · foto de demostración`, 24, H - 16);
}

export async function generarEvidenciaDemo(archivo) {
  const d = archivo.demo;
  if (!d || typeof document === 'undefined') return null;
  const esReg = d.tipo === 'registro';
  const c = document.createElement('canvas');
  c.width = esReg ? 900 : 1200; c.height = esReg ? 1200 : 800;
  const ctx = c.getContext('2d');
  if (esReg) registro(ctx, c.width, c.height, d); else foto(ctx, c.width, c.height, d, d.tipo === 'foto-obs');
  return new Promise((res) => c.toBlob((b) => res(b), 'image/png'));
}
