// Versión 1 — Formal: portada con marco, fichas con borde, 12 por página, índice alfabético.
const { esc, cssStr } = require('../../lib/comun');

module.exports = function plantilla({ config, ordenados, grupos, contacto }) {
  const tarjeta = (p) => `
      <article class="producto">
        <div class="producto-imagen${p.foto ? '' : ' sin-foto'}">
          ${p.foto ? `<img src="${p.foto}" alt="${esc(p.nombre)}">` : `<div class="monograma">${esc(p.nombre[0])}</div>`}
        </div>
        <div class="producto-info">
          <h3 class="producto-nombre">${esc(p.nombre)}</h3>
          <p class="producto-presentacion">${p.presentacion ? esc(p.presentacion) : 'Presentación única'}</p>
          <p class="producto-clave">Clave ${p.clave}</p>
        </div>
      </article>`;

  const bloqueContacto = contacto.map(([k, v]) => `<div><strong>${k}:</strong> ${esc(v)}</div>`).join('');

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${esc(config.titulo)}${config.empresa ? ' — ' + esc(config.empresa) : ''}</title>
<link rel="stylesheet" href="../../versiones/v1-formal/estilos.css">
<style>
  @page { ${config.empresa
    ? `@top-left { content: ${cssStr(config.empresa)}; } @top-right { content: ${cssStr(config.titulo + ' · ' + config.edicion)}; }`
    : `@top-left { content: ${cssStr(config.titulo)}; } @top-right { content: ${cssStr(config.edicion)}; }`} }
</style>
</head>
<body>
  <section class="portada">
    <div class="portada-marco">
      ${config.empresa ? `<p class="portada-empresa">${esc(config.empresa)}</p>` : ''}
      <p class="portada-eslogan">${esc(config.eslogan)}</p>
      <div class="ornamento"><span>&#9670;</span></div>
      <h1 class="portada-titulo">${esc(config.titulo)}</h1>
      <p class="portada-edicion">${esc(config.edicion)}</p>
      <div class="portada-indice">
        <h2>Contenido</h2>
        <ol>
          ${grupos.map((g) => `<li><span>${esc(g.nombre)}</span><span class="puntos"></span><span class="num">${g.items.length} productos</span></li>`).join('\n          ')}
          <li><span>Índice alfabético</span><span class="puntos"></span><span class="num">${ordenados.length} productos</span></li>
        </ol>
      </div>
      ${bloqueContacto ? `<div class="portada-contacto">${bloqueContacto}</div>` : ''}
    </div>
  </section>
${grupos.map((g) => `
  <section class="seccion">
    <h2 class="seccion-titulo">${esc(g.nombre)}</h2>
    <p class="seccion-sub">${g.items.length} ${g.items.length === 1 ? 'producto' : 'productos'}</p>
    <div class="rejilla">${g.items.map(tarjeta).join('')}
    </div>
  </section>`).join('')}

  <section class="seccion indice">
    <h2 class="seccion-titulo">Índice alfabético</h2>
    <p class="seccion-sub">Utilice la clave del producto para agilizar sus pedidos.</p>
    <div class="indice-columnas">
      ${ordenados.map((p) => `<div class="indice-fila"><span class="clave">${p.clave}</span><span class="nombre">${esc(p.nombre)}</span><span class="pres">${esc(p.presentacion || '—')}</span></div>`).join('\n      ')}
    </div>
    ${config.nota ? `<div class="nota-final">${esc(config.nota)}</div>` : ''}
  </section>
</body>
</html>
`;
};
