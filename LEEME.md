# Catálogo de productos (PDF para imprimir)

## Versiones del catálogo
| Versión | Estilo | Resultado |
|---|---|---|
| `v1-formal` | Portada con marco, fichas con recuadro, 12 por página (13 hojas) | `salida/v1-formal/Catalogo-Productos-v1-formal.pdf` |
| `v2-distribuidora` | Franja oscura en diagonal, 6 columnas sin recuadro (6 hojas). Inspirada en `image.png` | `salida/v2-distribuidora/Catalogo-Productos-v2-distribuidora.pdf` |

Las dos versiones usan los mismos datos (`datos/`) y las mismas fotos (`imagenes/`).

## Página web
`web/` es el sitio listo para publicar: index.html, las fotos en `web/img/` y el PDF v2 para descargar.
Tiene búsqueda, filtro por categoría y fuente Montserrat. Al dar clic en un producto se abre su foto en grande. Ahí se puede:
- hacer zoom con la rueda del mouse, con doble clic o con dos dedos en el celular;
- pasar al siguiente producto con las flechas o deslizando el dedo.

El visor es la librería PhotoSwipe.

Publicada en Netlify: https://peaceful-kitsune-c8339f.netlify.app

Para actualizarla después de cambiar datos o fotos:
1. Doble clic en `GENERAR-CATALOGO.bat`.
2. Publique con `node publicar-web.js`, o arrastre la carpeta `web` en Netlify → *Deploys*.
   La primera vez guarde su token de Netlify en un archivo llamado `.netlify-token` dentro de esta carpeta.
   El token se crea en https://app.netlify.com/user/applications#personal-access-tokens y git no lo guarda.

## Historial de cambios (git)
El proyecto está versionado con git. Cada cambio queda guardado en un commit y se puede volver atrás.
- Copia en GitHub: https://github.com/HectorSantamaria92/catalogo-distribuidora (subir cambios con `git push`)
- Ver el historial: `git log --oneline`
- Ver qué cambió: `git status` y `git diff`
- La base de precios (`lista-de-precios-base.jpeg`) y la carpeta `salida/` no se guardan en git.

## Generar los PDF y la web
- Doble clic en `GENERAR-CATALOGO.bat` para generar todas las versiones del PDF y la carpeta `web/`.
- O, en la terminal: `node generar-catalogo.js` (todas) o `node generar-catalogo.js v2-distribuidora` (solo una).

## Agregar fotos de productos
1. Abra `imagenes/FALTANTES.txt`: ahí aparece el nombre exacto que debe tener cada foto.
   Ejemplo: `advil-10-piezas.jpg`, `tempra-500-20-piezas.jpg`.
2. Guarde las fotos en la carpeta `imagenes/` con ese nombre (.jpg, .png o .webp).
3. Vuelva a generar el catálogo. Los productos sin foto muestran un círculo con su inicial.

Recomendado: fotos con fondo blanco, cuadradas o verticales, de al menos 600 px.

## Lista de precios con ganancia
Escriba en la terminal: `node generar-lista-precios.js 50`. Cambie el 50 por el porcentaje de ganancia que quiera.
Los archivos quedan en `salida/lista-precios/`:
- `Lista-de-Precios-50.pdf`: para enviar a clientes; solo muestra el precio de venta.
- `Lista-de-Precios-50-interna.csv`: para usted; ábralo con Excel. Muestra costo, ganancia y precio.

Los costos están en `datos/precios-base.json`, que no se sube a git. Si cambia un costo, edítelo ahí y vuelva a generar.

## Archivos de origen
- `lista-de-precios-base.jpeg`: base de precios de los productos, con cuentas bancarias. Es privada: no aparece en el catálogo, la web ni git.
- `DOC-20261130-WA0084.pdf`: la misma lista sin precios, de donde salió `datos/productos.json`.

## Editar datos
- `datos/config.json`: empresa (vacío = no se muestra), eslogan, edición, teléfono, WhatsApp, correo,
  dirección y nota. Los campos vacíos no se muestran.
- `datos/productos.json`: lista de productos (nombre, presentación, categoría).
  Para usar un nombre de foto distinto, agregue `"imagen": "mi-foto.jpg"` al producto.

## Crear una versión nueva
Copie una carpeta de `versiones/` con otro nombre y modifique su `plantilla.js` (estructura)
y `estilos.css` (diseño). Se genera sola con el resto.

## Estructura
- `generar-catalogo.js`: genera cada versión de `versiones/` y la imprime a PDF con Microsoft Edge.
- `lib/comun.js`: lectura de datos, claves P-001…, búsqueda de fotos e impresión a PDF.
- `versiones/<nombre>/`: `plantilla.js` (HTML) y `estilos.css` (diseño) de cada versión.
- `salida/<nombre>/`: archivos generados (no editar a mano).
