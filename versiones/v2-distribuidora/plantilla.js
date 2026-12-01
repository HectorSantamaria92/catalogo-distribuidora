// Versión 2 — Distribuidora: franja diagonal oscura arriba (inspirada en image.png),
// cuadrícula densa de 6 columnas sin recuadros, productos "flotando" sobre fondo blanco.
// La paginación se calcula aquí (páginas fijas tamaño carta) para que la franja salga en cada hoja.
const { esc } = require('../../lib/comun');

// Medidas en pulgadas (deben coincidir con estilos.css)
const ALTO_UTIL = 8.8;      // alto disponible para contenido en cada página
const ALTO_TITULO = 0.5;    // encabezado de categoría
const ALTO_FILA = 1.5;      // fila de productos
const SEP_CATEGORIA = 0.14; // espacio antes de un encabezado que no es el primero de la página
const COLUMNAS = 6;

// Productos que aparecen en la portada (si tienen foto)
const PORTADA = ['Advil', 'Tempra 500', 'Pepto Bismol Cajita', 'Vick Vaporub Tarro', 'Neurobion',
  'Buscapina Compuesta', 'XL3 Antigripal', 'Bedoyecta TRI', 'Treda', 'Sal de Uvas Picot'];

const ANGULO = (Math.atan(66 / 850) * 180 / Math.PI).toFixed(2); // inclinación de la franja

function franja() {
  return `<svg class="franja" viewBox="0 0 850 150" preserveAspectRatio="none" aria-hidden="true">
      <defs><pattern id="rayas" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
        <line x1="0" y1="0" x2="0" y2="9" stroke="#ffffff" stroke-opacity="0.035" stroke-width="4"/></pattern></defs>
      <path d="M0,0 H850 V62 L0,128 Z" fill="#15263f"/>
      <path d="M0,0 H850 V62 L0,128 Z" fill="url(#rayas)"/>
      <path d="M0,0 H430 L0,52 Z" fill="#1c3557" opacity="0.7"/>
      <path d="M0,128 L850,62 V69 L0,135 Z" fill="#a8854f"/>
    </svg>`;
}

function encabezado(config, derecha) {
  return `${franja()}
    <div class="franja-texto" style="transform: rotate(-${ANGULO}deg)">
      <div class="marca"><span class="rombo"></span>${esc(config.empresa || config.titulo)}</div>
      <div class="marca-sub">${esc(config.empresa ? config.titulo : config.eslogan)}</div>
    </div>
    <div class="franja-derecha">${derecha}</div>`;
}

const pie = (config, n) => `<footer class="pie"><span>${esc(config.nota || '')}</span><span class="num">${n}</span></footer>`;

const producto = (p) => `
        <article class="producto">
          <div class="foto">${p.foto ? `<img src="${p.foto}" alt="${esc(p.nombre)}">` : `<div class="monograma">${esc(p.nombre[0])}</div>`}</div>
          <p class="clave">${p.clave}</p>
          <h3>${esc(p.nombre)}</h3>
          <p class="pres">${p.presentacion ? esc(p.presentacion) : 'Presentación única'}</p>
        </article>`;

// Reparte categorías y filas en páginas; una categoría larga continúa en la siguiente hoja.
function paginar(grupos) {
  const paginas = [];
  let actual = null;
  let usado = 0;
  const nueva = () => { actual = []; paginas.push(actual); usado = 0; };
  nueva();
  grupos.forEach((g, gi) => {
    const filas = [];
    for (let i = 0; i < g.items.length; i += COLUMNAS) filas.push(g.items.slice(i, i + COLUMNAS));
    let bloque = null;
    filas.forEach((fila, fi) => {
      const necesitaTitulo = !bloque;
      const extra = necesitaTitulo ? ALTO_TITULO + (actual.length ? SEP_CATEGORIA : 0) : 0;
      if (usado + extra + ALTO_FILA > ALTO_UTIL) { nueva(); bloque = null; }
      if (!bloque) {
        usado += ALTO_TITULO + (actual.length ? SEP_CATEGORIA : 0);
        bloque = { grupo: g, numero: gi + 1, continua: fi > 0, items: [] };
        actual.push(bloque);
      }
      bloque.items.push(...fila);
      usado += ALTO_FILA;
    });
  });
  return paginas;
}

module.exports = function plantilla({ config, ordenados, grupos, contacto }) {
  const paginas = paginar(grupos);
  let num = 1; // la portada es la página 1

  const contactoHtml = contacto.map(([k, v]) => `<div><span>${k}</span>${esc(v)}</div>`).join('');
  const portadaFotos = PORTADA
    .map((n) => ordenados.find((p) => p.nombre === n && p.foto))
    .filter(Boolean).slice(0, 10);

  const portada = `
  <section class="pagina portada">
    <svg class="portada-fondo" viewBox="0 0 850 1100" preserveAspectRatio="none" aria-hidden="true">
      <defs><pattern id="rayas-p" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
        <line x1="0" y1="0" x2="0" y2="9" stroke="#ffffff" stroke-opacity="0.035" stroke-width="4"/></pattern></defs>
      <path d="M0,0 H850 V470 L0,640 Z" fill="#15263f"/>
      <path d="M0,0 H850 V470 L0,640 Z" fill="url(#rayas-p)"/>
      <path d="M0,0 H560 L0,300 Z" fill="#1c3557" opacity="0.7"/>
      <path d="M0,640 L850,470 V484 L0,654 Z" fill="#a8854f"/>
    </svg>
    <div class="portada-texto">
      ${config.empresa ? `<p class="portada-empresa">${esc(config.empresa)}</p>` : ''}
      <p class="portada-eslogan">${esc(config.eslogan)}</p>
      <h1>${esc(config.titulo)}</h1>
      <p class="portada-edicion"><span class="rombo"></span>${esc(config.edicion)}<span class="rombo"></span></p>
    </div>
    <div class="portada-fotos">${portadaFotos.map((p) => `<div><img src="${p.foto}" alt="${esc(p.nombre)}"></div>`).join('')}</div>
    <div class="portada-pie">
      <div class="portada-categorias">
        ${grupos.map((g, i) => `<div><span class="n">${String(i + 1).padStart(2, '0')}</span>${esc(g.nombre)}</div>`).join('\n        ')}
      </div>
      <div class="portada-datos">
        <strong>${ordenados.length}</strong> productos
        ${contactoHtml ? `<div class="portada-contacto">${contactoHtml}</div>` : ''}
      </div>
    </div>
  </section>`;

  const paginasProductos = paginas.map((bloques) => {
    num += 1;
    return `
  <section class="pagina">
    ${encabezado(config, `${esc(config.edicion)}`)}
    <div class="contenido">${bloques.map((b) => `
      <div class="categoria">
        <h2><span class="n">${String(b.numero).padStart(2, '0')}</span>${esc(b.grupo.nombre)}${b.continua ? ' <em>(continuación)</em>' : ''}<span class="linea"></span></h2>
        <div class="rejilla">${b.items.map(producto).join('')}
        </div>
      </div>`).join('')}
    </div>
    ${pie(config, num)}
  </section>`;
  }).join('');

  num += 1;
  const mitad = Math.ceil(ordenados.length / 2);
  const columna = (lista) => lista.map((p) => `<div class="fila"><span class="clave">${p.clave}</span><span class="nombre">${esc(p.nombre)}</span><span class="pres">${esc(p.presentacion || '—')}</span></div>`).join('\n        ');
  const indice = `
  <section class="pagina">
    ${encabezado(config, esc(config.edicion))}
    <div class="contenido">
      <div class="categoria"><h2><span class="n">A-Z</span>Índice alfabético<span class="linea"></span></h2></div>
      <p class="indice-sub">Utilice la clave del producto para agilizar sus pedidos.</p>
      <div class="indice">
        <div>${columna(ordenados.slice(0, mitad))}</div>
        <div>${columna(ordenados.slice(mitad))}</div>
      </div>
    </div>
    ${pie(config, num)}
  </section>`;

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${esc(config.titulo)}${config.empresa ? ' — ' + esc(config.empresa) : ''}</title>
<link rel="stylesheet" href="../../versiones/v2-distribuidora/estilos.css">
</head>
<body>${portada}${paginasProductos}${indice}
</body>
</html>
`;
};
