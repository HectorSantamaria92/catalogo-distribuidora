// Uso: node generar-lista-precios.js [porcentaje]      (por defecto 50)
// Lee la base de precios privada (datos/precios-base.json) y genera en salida/lista-precios/:
//   - Lista-de-Precios-<p>.pdf          -> para clientes: producto, presentación y precio de venta
//   - Lista-de-Precios-<p>-interna.csv  -> para usted (Excel): costo, ganancia y precio de venta
// Precio de venta = costo × (1 + porcentaje/100).
const fs = require('fs');
const path = require('path');
const { RAIZ, esc, cargarDatos, imprimirPdf } = require('./lib/comun');

const porcentaje = Number(process.argv[2] || 50);
if (!Number.isFinite(porcentaje) || porcentaje < 0) { console.log('Porcentaje inválido.'); process.exit(1); }

const rutaBase = path.join(RAIZ, 'datos', 'precios-base.json');
if (!fs.existsSync(rutaBase)) { console.log('No existe datos/precios-base.json (base de precios privada).'); process.exit(1); }
const base = JSON.parse(fs.readFileSync(rutaBase, 'utf8'));
const { config, ordenados } = cargarDatos();

const clave = (p) => `${p.nombre}|${p.presentacion}`;
const costos = new Map(base.map((b) => [clave(b), b.costo]));
const sinPrecio = ordenados.filter((p) => !costos.has(clave(p)));
if (sinPrecio.length) {
  console.log('Productos sin precio en la base:\n  ' + sinPrecio.map(clave).join('\n  '));
  process.exit(1);
}

const redondear = (n) => Math.round(n * 100) / 100;
const filas = ordenados.map((p) => {
  const costo = costos.get(clave(p));
  const precio = redondear(costo * (1 + porcentaje / 100));
  return { ...p, costo, precio, ganancia: redondear(precio - costo) };
});
const dinero = (n) => '$' + n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const dir = path.join(RAIZ, 'salida', 'lista-precios');
fs.mkdirSync(dir, { recursive: true });
const nombreBase = `Lista-de-Precios-${porcentaje}`;

// ---------- CSV interno (abre en Excel; UTF-8 con BOM) ----------
const csv = ['Producto,Presentación,Costo,Ganancia,Precio de venta']
  .concat(filas.map((f) => [f.nombre, f.presentacion || 'Presentación única', f.costo.toFixed(2), f.ganancia.toFixed(2), f.precio.toFixed(2)]
    .map((v) => /[",]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v).join(',')))
  .join('\r\n');
fs.writeFileSync(path.join(dir, `${nombreBase}-interna.csv`), '﻿' + csv + '\r\n', 'utf8');

// ---------- PDF para clientes (estilo v2: franja diagonal, una hoja) ----------
const mitad = Math.ceil(filas.length / 2);
const columna = (lista) => `
      <table>
        <thead><tr><th>Producto</th><th>Precio</th></tr></thead>
        <tbody>${lista.map((f) => `
          <tr><td><b>${esc(f.nombre)}</b> <span>${esc(f.presentacion || 'Presentación única')}</span></td><td class="precio">${dinero(f.precio)}</td></tr>`).join('')}
        </tbody>
      </table>`;

const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Lista de precios</title>
<style>
  @page { size: letter; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: "Segoe UI", Arial, sans-serif; color: #1f2937; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .pagina { position: relative; width: 8.5in; height: 11in; overflow: hidden; }
  .franja { position: absolute; top: 0; left: 0; width: 8.5in; height: 1.5in; }
  .titulo { position: absolute; top: 0.36in; left: 0.5in; color: #fff; transform: rotate(-4.44deg); transform-origin: left top; }
  .titulo h1 { font-family: Georgia, serif; font-size: 20pt; letter-spacing: 3pt; text-transform: uppercase; }
  .titulo p { margin: 3pt 0 0 2pt; font-size: 7.5pt; letter-spacing: 1.5pt; text-transform: uppercase; color: #d9c49c; }
  .derecha { position: absolute; top: 0.2in; right: 0.5in; font-size: 8pt; letter-spacing: 1.5pt; text-transform: uppercase; color: #d9c49c; text-align: right; }
  .contenido { position: absolute; top: 1.5in; left: 0.5in; right: 0.5in; display: grid; grid-template-columns: 1fr 1fr; column-gap: 0.3in; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-family: Georgia, serif; font-size: 8.5pt; letter-spacing: 1pt; text-transform: uppercase;
       color: #fff; background: #1c3557; padding: 4pt 6pt; border-bottom: 2pt solid #a8854f; }
  th:last-child, td.precio { text-align: right; }
  td { height: 0.178in; padding: 0 6pt; font-size: 7.8pt; border-bottom: 1px solid #e5e1d8; white-space: nowrap; }
  td b { color: #1c3557; font-weight: 600; }
  td span { color: #6b7280; font-size: 7pt; margin-left: 3pt; }
  td.precio { font-weight: 700; color: #1c3557; font-variant-numeric: tabular-nums; }
  tbody tr:nth-child(even) td { background: #f7f5f0; }
  .pie { position: absolute; left: 0.5in; right: 0.5in; bottom: 0.35in; display: flex; justify-content: space-between;
         border-top: 1px solid #e5e1d8; padding-top: 5pt; font-size: 7pt; color: #6b7280; }
</style></head>
<body><section class="pagina">
  <svg class="franja" viewBox="0 0 850 150" preserveAspectRatio="none">
    <defs><pattern id="r" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2="0" y2="9" stroke="#fff" stroke-opacity="0.035" stroke-width="4"/></pattern></defs>
    <path d="M0,0 H850 V62 L0,128 Z" fill="#15263f"/><path d="M0,0 H850 V62 L0,128 Z" fill="url(#r)"/>
    <path d="M0,0 H430 L0,52 Z" fill="#1c3557" opacity="0.7"/><path d="M0,128 L850,62 V69 L0,135 Z" fill="#a8854f"/>
  </svg>
  <div class="titulo"><h1>Lista de precios</h1><p>${esc(config.empresa || config.eslogan)}</p></div>
  <div class="derecha">${esc(config.edicion)}<br>Precios en pesos mexicanos</div>
  <div class="contenido">${columna(filas.slice(0, mitad))}${columna(filas.slice(mitad))}
  </div>
  <div class="pie"><span>Precios sujetos a cambio sin previo aviso. Disponibilidad sujeta a existencias.</span><span>${filas.length} productos</span></div>
</section></body></html>`;

const rutaHtml = path.join(dir, `${nombreBase}.html`);
const rutaPdf = path.join(dir, `${nombreBase}.pdf`);
fs.writeFileSync(rutaHtml, html, 'utf8');
if (!imprimirPdf(rutaHtml, rutaPdf)) console.log('No se encontró Edge ni Chrome para crear el PDF.');

const totalCosto = filas.reduce((s, f) => s + f.costo, 0);
const totalVenta = filas.reduce((s, f) => s + f.precio, 0);
console.log(`Ganancia aplicada: ${porcentaje}% sobre el costo`);
console.log(`PDF clientes: ${rutaPdf}`);
console.log(`CSV interno:  ${path.join(dir, nombreBase + '-interna.csv')}`);
console.log(`Productos: ${filas.length} | Suma costos: ${dinero(totalCosto)} | Suma precios: ${dinero(totalVenta)}`);
