// Funciones compartidas por todas las versiones del catálogo.
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const RAIZ = path.join(__dirname, '..');
const DIR_IMG = path.join(RAIZ, 'imagenes');
const EXTENSIONES = ['.jpg', '.jpeg', '.png', '.webp'];

const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cssStr = (t) => '"' + String(t).replace(/["\\]/g, '\\$&') + '"';

// Lee productos.json y config.json; asigna clave, foto y agrupa por categoría.
// p.foto es la ruta relativa desde salida/<version>/catalogo.html.
function cargarDatos() {
  const productos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos', 'productos.json'), 'utf8'));
  const config = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos', 'config.json'), 'utf8'));

  const ordenados = [...productos].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, 'es') || parseInt(a.presentacion) - parseInt(b.presentacion));

  ordenados.forEach((p, i) => {
    p.clave = 'P-' + String(i + 1).padStart(3, '0');
    p.archivoBase = p.imagen ? p.imagen.replace(/\.[^.]+$/, '') : slug(`${p.nombre} ${p.presentacion}`);
    const ext = EXTENSIONES.find((e) => fs.existsSync(path.join(DIR_IMG, p.archivoBase + e)));
    p.foto = ext ? `../../imagenes/${encodeURIComponent(p.archivoBase + ext)}` : null;
  });

  const categorias = [...config.ordenCategorias];
  for (const p of ordenados) if (!categorias.includes(p.categoria)) categorias.push(p.categoria);
  const grupos = categorias
    .map((c) => ({ nombre: c, items: ordenados.filter((p) => p.categoria === c) }))
    .filter((g) => g.items.length);

  const contacto = [
    ['Teléfono', config.telefono], ['WhatsApp', config.whatsapp],
    ['Correo', config.correo], ['Dirección', config.direccion],
  ].filter(([, v]) => v);

  return { config, ordenados, grupos, contacto, faltantes: ordenados.filter((p) => !p.foto) };
}

function escribirFaltantes(faltantes) {
  fs.writeFileSync(path.join(DIR_IMG, 'FALTANTES.txt'),
    faltantes.length
      ? 'Nombres de archivo esperados (usar .jpg, .png o .webp):\n\n' + faltantes.map((p) => `${p.archivoBase}.jpg    <- ${p.nombre} ${p.presentacion}`).join('\n') + '\n'
      : 'Todas las imágenes están completas.\n', 'utf8');
}

function imprimirPdf(rutaHtml, rutaPdf) {
  const navegador = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ].find((n) => fs.existsSync(n));
  if (!navegador) return false;
  execFileSync(navegador, [
    '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--allow-file-access-from-files',
    `--user-data-dir=${path.join(os.tmpdir(), 'catalogo-pdf-perfil')}`,
    `--print-to-pdf=${rutaPdf}`, 'file:///' + rutaHtml.replace(/\\/g, '/'),
  ], { stdio: 'ignore' });
  return true;
}

module.exports = { RAIZ, esc, cssStr, cargarDatos, escribirFaltantes, imprimirPdf };
