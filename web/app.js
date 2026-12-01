// Catálogo web: búsqueda y filtro por categoría.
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
    <article class="producto">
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

  pintar();
})();
