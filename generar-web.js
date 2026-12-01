// Uso: node generar-web.js
// Crea la carpeta web/ (sitio estático listo para publicar): index.html + estilos + fotos + PDF.
// Usa los mismos datos que el catálogo PDF y el diseño de la versión v2-distribuidora.
const fs = require('fs');
const path = require('path');
const { RAIZ, esc, cargarDatos } = require('./lib/comun');

const DIR_WEB = path.join(RAIZ, 'web');
const DIR_FOTOS = path.join(DIR_WEB, 'img');
const PDF_ORIGEN = path.join(RAIZ, 'salida', 'v2-distribuidora', 'Catalogo-Productos-v2-distribuidora.pdf');

const { config, ordenados, grupos } = cargarDatos();

fs.rmSync(DIR_FOTOS, { recursive: true, force: true });
fs.mkdirSync(DIR_FOTOS, { recursive: true });

// Ancho y alto en píxeles de una imagen JPG, PNG o WEBP (PhotoSwipe los necesita).
function medidas(ruta) {
  const b = fs.readFileSync(ruta);
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const t = b.toString('ascii', 12, 16);
    if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (t === 'VP8L') { const v = b.readUInt32LE(21); return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1]; }
    if (t === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
      i += 2 + b.readUInt16BE(i + 2);
    }
  }
  return [800, 800];
}

const productos = ordenados.map((p) => {
  const item = { n: p.nombre, p: p.presentacion, g: grupos.findIndex((g) => g.nombre === p.categoria), f: null };
  if (p.foto) {
    const archivo = decodeURIComponent(p.foto.split('/').pop());
    const origen = path.join(RAIZ, 'imagenes', archivo);
    fs.copyFileSync(origen, path.join(DIR_FOTOS, archivo));
    item.f = 'img/' + encodeURIComponent(archivo);
    [item.w, item.h] = medidas(origen);
  }
  return item;
});

const hayPdf = fs.existsSync(PDF_ORIGEN);
if (hayPdf) fs.copyFileSync(PDF_ORIGEN, path.join(DIR_WEB, 'catalogo.pdf'));
for (const f of ['estilos.css', 'app.js']) fs.copyFileSync(path.join(RAIZ, 'plantilla-web', f), path.join(DIR_WEB, f));
// PhotoSwipe 5.4.4 (MIT) — visor de fotos con zoom, guardado localmente en plantilla-web/vendor/
fs.cpSync(path.join(RAIZ, 'plantilla-web', 'vendor'), path.join(DIR_WEB, 'vendor'), { recursive: true });

const datos = {
  categorias: grupos.map((g) => g.nombre),
  productos,
};
const json = JSON.stringify(datos).replace(/</g, '\\u003c');

const contacto = [
  ['Teléfono', config.telefono], ['WhatsApp', config.whatsapp],
  ['Correo', config.correo], ['Dirección', config.direccion],
].filter(([, v]) => v).map(([k, v]) => `<span><b>${k}:</b> ${esc(v)}</span>`).join('');

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(config.titulo)}${config.empresa ? ' — ' + esc(config.empresa) : ''}</title>
<meta name="description" content="${esc(config.eslogan)}. ${ordenados.length} productos.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,400;0,500;0,600;0,700;0,800;1,500&display=swap">
<link rel="stylesheet" href="vendor/photoswipe.css">
<link rel="stylesheet" href="estilos.css">
</head>
<body>
<header class="cabecera">
  <svg class="cabecera-fondo" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
    <defs><pattern id="rayas" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
      <line x1="0" y1="0" x2="0" y2="9" stroke="#fff" stroke-opacity="0.035" stroke-width="4"/></pattern></defs>
    <path d="M0,0 H1000 V210 L0,290 Z" fill="#15263f"/>
    <path d="M0,0 H1000 V210 L0,290 Z" fill="url(#rayas)"/>
    <path d="M0,0 H620 L0,130 Z" fill="#1c3557" opacity="0.7"/>
    <path d="M0,290 L1000,210 V218 L0,298 Z" fill="#a8854f"/>
  </svg>
  <div class="cabecera-texto">
    ${config.empresa ? `<p class="empresa">${esc(config.empresa)}</p>` : ''}
    <p class="eslogan">${esc(config.eslogan)}</p>
    <h1>${esc(config.titulo)}</h1>
    <p class="edicion"><span class="rombo"></span>${esc(config.edicion)} · ${ordenados.length} productos</p>
  </div>
  ${hayPdf ? '<a class="boton-pdf" href="catalogo.pdf" download>Descargar PDF</a>' : ''}
</header>

<div class="herramientas">
  <input id="buscar" type="search" placeholder="Buscar producto (ej. Tempra, Flanax)…" autocomplete="off" aria-label="Buscar producto">
  <div id="filtros" class="filtros" role="group" aria-label="Filtrar por categoría"></div>
</div>

<main id="catalogo" class="catalogo"></main>
<p id="vacio" class="vacio" hidden>No se encontraron productos con esa búsqueda.</p>

<footer class="pie">
  ${contacto ? `<div class="contacto">${contacto}</div>` : ''}
  <p>${esc(config.nota || '')}</p>
  <p class="edicion-pie">${esc(config.titulo)} · ${esc(config.edicion)}</p>
</footer>

<script>window.CATALOGO = ${json};</script>
<script src="vendor/photoswipe.umd.min.js"></script>
<script src="app.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(DIR_WEB, 'index.html'), html, 'utf8');
console.log(`Sitio generado en: ${DIR_WEB}`);
console.log(`Productos: ${productos.length} | Fotos copiadas: ${productos.filter((p) => p.f).length}${hayPdf ? ' | PDF incluido' : ''}`);
