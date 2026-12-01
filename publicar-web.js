// Uso: node publicar-web.js
// Sube la carpeta web/ a Netlify (proyecto peaceful-kitsune-c8339f) usando la API de Netlify.
// Necesita un token personal de Netlify en el archivo .netlify-token (no se guarda en git)
// o en la variable de entorno NETLIFY_AUTH_TOKEN.
// Crear el token: https://app.netlify.com/user/applications#personal-access-tokens
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SITIO = 'peaceful-kitsune-c8339f.netlify.app';
const DIR_WEB = path.join(__dirname, 'web');
const API = 'https://api.netlify.com/api/v1';

const archivoToken = path.join(__dirname, '.netlify-token');
const token = (process.env.NETLIFY_AUTH_TOKEN ||
  (fs.existsSync(archivoToken) ? fs.readFileSync(archivoToken, 'utf8') : '')).trim();
if (!token) {
  console.log('Falta el token de Netlify. Guárdelo en el archivo .netlify-token (en esta carpeta).');
  console.log('Créelo en: https://app.netlify.com/user/applications#personal-access-tokens');
  process.exit(1);
}

function listar(dir, base = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const rel = base + '/' + e.name;
    return e.isDirectory() ? listar(path.join(dir, e.name), rel) : [rel];
  });
}

async function api(metodo, ruta, cuerpo, tipo = 'application/json') {
  const r = await fetch(API + ruta, {
    method: metodo,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': tipo },
    body: tipo === 'application/json' ? JSON.stringify(cuerpo) : cuerpo,
  });
  if (!r.ok) throw new Error(`${metodo} ${ruta} -> HTTP ${r.status}: ${(await r.text()).slice(0, 300)}`);
  return r.json();
}

(async () => {
  const rutas = listar(DIR_WEB);
  const files = {};
  const porHash = {};
  for (const r of rutas) {
    const h = crypto.createHash('sha1').update(fs.readFileSync(path.join(DIR_WEB, r))).digest('hex');
    files[r] = h;
    porHash[h] = r;
  }
  console.log(`Archivos en web/: ${rutas.length}`);

  const deploy = await api('POST', `/sites/${SITIO}/deploys`, { files });
  const faltan = deploy.required || [];
  console.log(`Netlify pide subir ${faltan.length} archivo(s) nuevos o modificados...`);
  for (const h of faltan) {
    const r = porHash[h];
    await api('PUT', `/deploys/${deploy.id}/files${r.split('/').map(encodeURIComponent).join('/')}`,
      fs.readFileSync(path.join(DIR_WEB, r)), 'application/octet-stream');
  }

  for (let i = 0; i < 60; i++) {
    const d = await api('GET', `/deploys/${deploy.id}`);
    if (d.state === 'ready') { console.log(`Publicado: ${d.ssl_url || d.url}`); return; }
    if (d.state === 'error') throw new Error('Netlify reportó error: ' + d.error_message);
    await new Promise((res) => setTimeout(res, 2000));
  }
  console.log('El despliegue sigue procesándose; revise el panel de Netlify.');
})().catch((e) => { console.error('Error al publicar:', e.message); process.exit(1); });
