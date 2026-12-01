# Proyecto: catálogo de medicamentos

Distribuidor de medicamentos y artículos de consumo (México). El usuario habla español; responder en español.
Mantener este archivo y `LEEME.md` al día con cada cambio (el usuario lo pidió expresamente).

## Origen de los datos
- `lista-de-precios-base.jpeg`: la **base de precios** de los productos. Es una hoja de Excel con precios y cuentas bancarias, llegó por WhatsApp y se renombró el 2026-11-30.
  - Es la referencia de precios del usuario.
  - Los precios y datos bancarios NO van en el catálogo para clientes ni en la web.
  - Nunca se sube a git ni a Netlify.
- `DOC-20261130-WA0084.pdf`: la misma lista SIN precios (fuente del catálogo).
- `image.png`: captura de referencia de diseño (catálogo de una distribuidora de lácteos en madryn-ads.com.ar). Se tomó la idea, no su marca: franja oscura diagonal arriba y cuadrícula densa de productos sin recuadro. De ahí sale la v2.
- `datos/productos.json` es la fuente de verdad (91 productos). Categorías asignadas por Claude de forma aproximada; productos de categoría incierta quedaron en "Otros medicamentos".

## Lista de precios con ganancia (2026-11-30)
- `datos/precios-base.json`: costos transcritos de `lista-de-precios-base.jpeg`. Es PRIVADO y está en `.gitignore`.
  - Tiene los 91 productos, con nombre y presentación idénticos a productos.json.
  - Suma de costos: $4,844.00.
- `node generar-lista-precios.js [porcentaje]` (por defecto 50) escribe en `salida/lista-precios/`:
  - `Lista-de-Precios-<p>.pdf`: para clientes. Una hoja con estilo v2 y dos columnas alfabéticas; solo muestra el precio de venta.
  - `Lista-de-Precios-<p>-interna.csv`: para Excel, con UTF-8 BOM. Tiene costo, ganancia y precio.
- Fórmula: precio = costo × (1 + p/100), es decir **markup sobre el costo**. Con 50%, $20 → $30.
  - El usuario no especificó el tipo; se le aclaró que un margen del 50% sobre la venta sería ×2.
  - No se redondea; quedan centavos .25/.75.

## Estructura (sistema de versiones, desde 2026-11-30)
- `generar-catalogo.js [version...]`: sin argumentos genera todas las carpetas de `versiones/` que tengan `plantilla.js`. Escribe `salida/<version>/catalogo.html` y `salida/<version>/Catalogo-Productos-<version>.pdf` (Edge headless, tamaño carta).
- `lib/comun.js`: `cargarDatos()` (orden alfabético, claves P-001…, rutas de foto `../../imagenes/...`, grupos por categoría, contacto), `escribirFaltantes()`, `imprimirPdf()`.
- `versiones/<v>/plantilla.js` exporta `(datos) => html`; `versiones/<v>/estilos.css`.
- Versiones:
  - **v1-formal** (la primera, "guardada como versión" a pedido del usuario): portada con doble marco, fichas con recuadro de 3 columnas (12 por página), encabezados con `@page` margin boxes y un índice alfabético. Son 13 hojas.
  - **v2-distribuidora**: cada hoja tiene su propia paginación, calculada en JS (`paginar()`), con hojas fijas de 8.5×11in.
    - Arriba va una franja SVG azul marino en diagonal con un filete dorado; el título va inclinado en el mismo ángulo.
    - Productos en 6 columnas sin recuadro: foto, clave dorada, nombre y presentación.
    - La portada tiene una diagonal grande y 10 fotos de productos (lista `PORTADA`).
    - Se cierra con el índice A-Z y el pie lleva la nota y el número de página. Son 6 hojas.
    - Las alturas `ALTO_*` en plantilla.js deben coincidir con estilos.css.
- Para una nueva versión: copiar una carpeta de `versiones/` y modificarla.

## Fotos
- `imagenes/<slug-nombre-presentacion>.jpg|png|webp`; faltantes listadas en `imagenes/FALTANTES.txt`. Sin foto se muestra un monograma (círculo con inicial).
- 80 de 91 fotos se descargaron el 2026-11-30 de tiendas en línea mexicanas y se revisaron visualmente:
  - Chedraui (API VTEX `/api/catalog_system/pub/products/search?ft=`).
  - Farmacias del Ahorro, Farmacias Especializadas y Benavides (Magento `/graphql`).
  - Prixz y WeCare Pharma.
- Las 11 faltantes son artículos de mayoreo sin foto en línea: encendedores, JAFEPA, Duals Nordin, Ultizol, Acromicina, Colgate Premier Clean y Vaporub Guatemalteco. El usuario puede tomarlas él mismo.
- Algunas fotos muestran otra cantidad en la caja (p. ej. Flanax 30 usa la caja de 12, Sedalmerck 200 la de 40, Lomotil 40 la de 8).

## Decisiones del usuario
- Catálogo SIN nombre de empresa (`empresa: ""` en config.json); las plantillas lo omiten cuando está vacío.
- Mexapin = ampicilina (antibiótico), confirmado.
- Identidad visual en todas las versiones: azul marino #1c3557 (oscuro #15263f), dorado #a8854f, Georgia (títulos) + Segoe UI (texto).

## Entorno
- No hay Python en la máquina; sí Node 24, Edge y Chrome.
- Para revisar PDFs visualmente: pdfjs-dist + @napi-rs/canvas, instalados en el scratchpad de la sesión (puede borrarse).

## Página web (hecha el 2026-11-30)
- `node generar-web.js` crea `web/`, un sitio estático listo para subir:
  - `index.html` con los datos incrustados en `window.CATALOGO`.
  - `estilos.css` y `app.js`, copiados de `plantilla-web/` (los fuentes se editan ahí, no en `web/`).
  - `img/` con las fotos copiadas.
  - `catalogo.pdf`, copia del PDF v2.
- `GENERAR-CATALOGO.bat` corre ambos scripts.
- Diseño: es el de la v2-distribuidora.
  - Cabecera SVG diagonal y barra fija con búsqueda y filtros por categoría.
  - Cuadrícula responsiva: 2 columnas en celular, ~6 en PC.
  - Fuente **Montserrat** (Google Fonts), solo en la web; los PDF siguen con Georgia/Segoe UI.
  - Las tarjetas muestran solo foto, nombre y presentación.
  - Visor de fotos: **PhotoSwipe 5.4.4** (MIT). El usuario pidió "una librería, la más bonita"; Fancybox y lightGallery necesitan licencia comercial.
    - Va guardado localmente en `plantilla-web/vendor/` y se copia a `web/vendor/`.
    - Abre con animación zoom desde la tarjeta. Tiene zoom con rueda, doble toque o pellizco, flechas/deslizar por los productos visibles y leyenda propia (categoría, nombre, presentación).
    - Colores con variables `--pswp-*`.
    - `generar-web.js` lee ancho y alto de cada foto (JPG/PNG/WEBP), porque PhotoSwipe los necesita.
- Cambios pedidos por el usuario el 2026-11-30:
  - Se quitaron los botones "+ Agregar" y la lista de pedido por WhatsApp.
  - Se quitaron las claves P-0xx de la web. En los PDF siguen.
- Netlify, proyecto `peaceful-kitsune-c8339f` (https://peaceful-kitsune-c8339f.netlify.app).
  - Se publica con `node publicar-web.js`, que usa la API de Netlify con file-digest y sube solo los archivos cambiados.
  - El token personal va en `.netlify-token` (ignorado por git) o en la variable de entorno `NETLIFY_AUTH_TOKEN`.
  - netlify-cli NO funcionó en esta máquina: `npx` se trababa y `npm install` tardaba más de 10 minutos.

## Control de versiones (git)
- Repositorio git local en la raíz, rama `main`, creado el 2026-11-30.
- Usar la skill `git-commit` con Conventional Commits, en español.
- `.gitignore`:
  - Excluye `lista-de-precios-base.*` porque tiene precios y cuentas bancarias.
  - Excluye `salida/` (los PDF se regeneran), `.netlify/` y `node_modules/`.
- `web/` SÍ se versiona, porque es lo que se publica.
- `.gitattributes` marca pdf/jpg/png/webp como binarios. El PDF original se detectaba como texto y CRLF lo habría dañado.
- Remoto `origin` = https://github.com/HectorSantamaria92/catalogo-distribuidora.git (rama `main`, primer push el 2026-11-30). Al crearlo era PÚBLICO; se le recomendó hacerlo privado.
- Git 2.32 fallaba con "SSL certificate problem". Se resolvió con `git config http.sslBackend schannel`, local al repo. `gh` no está instalado.
