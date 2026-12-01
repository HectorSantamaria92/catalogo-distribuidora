// Catálogo web: búsqueda, filtro por categoría y visor de fotos con zoom (PhotoSwipe 5).
(function () {
  const D = window.CATALOGO;
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const dos = (n) => String(n).padStart(2, '0');

  let categoria = -1;

  $('filtros').innerHTML = ['Todos', ...D.categorias].map((c, i) =>
    `<button data-i="${i - 1}"${i === 0 ? ' class="activo"' : ''}>${i ? `<span>${dos(i)}</span>` : ''}${esc(c)}</button>`).join('');
  $('filtros').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    categoria = +b.dataset.i;
    $('filtros').querySelectorAll('button').forEach((x) => x.classList.toggle('activo', x === b));
    pintar();
  });

  const tarjeta = (p) => `
    <article class="producto"${p.f ? ` data-i="${D.productos.indexOf(p)}" tabindex="0" role="button" aria-label="Ver foto de ${esc(p.n)}"` : ''}>
      <div class="foto">${p.f ? `<img src="${p.f}" alt="${esc(p.n)}" loading="lazy">` : `<div class="monograma">${esc(p.n[0])}</div>`}</div>
      <h3>${esc(p.n)}</h3>
      <p class="pres">${p.p ? esc(p.p) : 'Presentación única'}</p>
    </article>`;

  function pintar() {
    const q = norm($('buscar').value.trim());
    let total = 0;
    $('catalogo').innerHTML = D.categorias.map((nombre, gi) => {
      if (categoria >= 0 && categoria !== gi) return '';
      const items = D.productos.filter((p) => p.g === gi && (!q || norm(`${p.n} ${p.p}`).includes(q)));
      total += items.length;
      if (!items.length) return '';
      return `<section class="categoria">
        <h2><span class="n">${dos(gi + 1)}</span>${esc(nombre)}<span class="linea"></span></h2>
        <div class="rejilla">${items.map(tarjeta).join('')}</div>
      </section>`;
    }).join('');
    $('vacio').hidden = total > 0;
  }
  $('buscar').addEventListener('input', pintar);

  // ---------- Visor de fotos (PhotoSwipe) ----------
  // Recorre los productos visibles con foto, en el orden en que aparecen en pantalla.
  function abrirVisor(indiceProducto) {
    if (!window.PhotoSwipe) return;
    const tarjetas = [...$('catalogo').querySelectorAll('.producto[data-i]')];
    const fuente = tarjetas.map((el) => {
      const p = D.productos[+el.dataset.i];
      return { src: p.f, msrc: p.f, width: p.w, height: p.h, alt: p.n, element: el, producto: p };
    });
    const pswp = new window.PhotoSwipe({
      dataSource: fuente,
      index: Math.max(0, tarjetas.findIndex((el) => +el.dataset.i === indiceProducto)),
      bgOpacity: 0.96,
      showHideAnimationType: 'zoom',
      initialZoomLevel: 'fit',
      secondaryZoomLevel: (z) => z.fit * 2.5,
      maxZoomLevel: (z) => z.fit * 5,
      wheelToZoom: true,
      padding: { top: 40, bottom: 110, left: 16, right: 16 },
      closeTitle: 'Cerrar (Esc)',
      zoomTitle: 'Acercar / alejar',
      arrowPrevTitle: 'Anterior',
      arrowNextTitle: 'Siguiente',
      errorMsg: 'No se pudo cargar la imagen.',
      indexIndicatorSep: ' de ',
    });
    pswp.addFilter('thumbEl', (el, data) => data.element ? data.element.querySelector('img') : el);
    pswp.addFilter('placeholderSrc', (src, slide) => slide.data.msrc || src);
    pswp.on('uiRegister', () => {
      pswp.ui.registerElement({
        name: 'leyenda',
        order: 9,
        isButton: false,
        appendTo: 'root',
        onInit: (el) => {
          pswp.on('change', () => {
            const p = pswp.currSlide.data.producto;
            el.innerHTML = `<p class="cat">${esc(D.categorias[p.g])}</p><h3>${esc(p.n)}</h3><p class="pres">${esc(p.p || 'Presentación única')}</p>`;
          });
        },
      });
    });
    pswp.on('close', () => {
      const el = pswp.currSlide && pswp.currSlide.data.element;
      if (el) el.focus({ preventScroll: true });
    });
    pswp.init();
  }

  $('catalogo').addEventListener('click', (e) => {
    const el = e.target.closest('.producto[data-i]'); if (el) abrirVisor(+el.dataset.i);
  });
  $('catalogo').addEventListener('keydown', (e) => {
    const el = e.target.closest('.producto[data-i]');
    if (el && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirVisor(+el.dataset.i); }
  });

  pintar();
})();
