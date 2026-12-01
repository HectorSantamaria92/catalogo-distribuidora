// Uso:
//   node generar-catalogo.js                    -> genera todas las versiones
//   node generar-catalogo.js v2-distribuidora   -> solo esa versión
// Cada versión vive en versiones/<nombre>/ (plantilla.js + estilos.css)
// y su resultado se guarda en salida/<nombre>/.
const fs = require('fs');
const path = require('path');
const { RAIZ, cargarDatos, escribirFaltantes, imprimirPdf } = require('./lib/comun');

const disponibles = fs.readdirSync(path.join(RAIZ, 'versiones'))
  .filter((d) => fs.existsSync(path.join(RAIZ, 'versiones', d, 'plantilla.js')));
const pedidas = process.argv.slice(2);
const versiones = pedidas.length ? pedidas : disponibles;

for (const v of versiones) {
  if (!disponibles.includes(v)) {
    console.log(`Versión desconocida: ${v}. Disponibles: ${disponibles.join(', ')}`);
    process.exit(1);
  }
  const datos = cargarDatos();
  const html = require(`./versiones/${v}/plantilla.js`)(datos);
  const dir = path.join(RAIZ, 'salida', v);
  fs.mkdirSync(dir, { recursive: true });
  const rutaHtml = path.join(dir, 'catalogo.html');
  const rutaPdf = path.join(dir, `Catalogo-Productos-${v}.pdf`);
  fs.writeFileSync(rutaHtml, html, 'utf8');
  if (!imprimirPdf(rutaHtml, rutaPdf)) {
    console.log(`No se encontró Edge ni Chrome. Abra ${rutaHtml} y use Imprimir > Guardar como PDF.`);
    continue;
  }
  console.log(`[${v}] PDF generado: ${rutaPdf}`);
}

const { ordenados, faltantes } = cargarDatos();
escribirFaltantes(faltantes);
console.log(`Productos: ${ordenados.length} | Con foto: ${ordenados.length - faltantes.length} | Sin foto: ${faltantes.length}`);
if (faltantes.length) console.log('Lista de fotos pendientes: imagenes/FALTANTES.txt');
