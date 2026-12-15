// Compilación de la web: copia solo los archivos públicos a dist/ y escribe dist/_headers
// con la política de seguridad (CSP). Los <script> sin src de las páginas se permiten por su huella
// (sha256), así que si cambias uno, la huella se recalcula sola en la siguiente publicación.
// Uso: node build.mjs   (lo lanza Netlify, ver netlify.toml)
import { readFileSync, writeFileSync, rmSync, mkdirSync, cpSync, readdirSync, statSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, extname } from 'node:path';

const FUERA = new Set(['dist', 'node_modules', 'netlify', '.netlify', 'build.mjs', 'netlify.toml', 'package.json', 'package-lock.json', 'README.md', 'LEEME.md']);
// Orígenes externos que usa esta web (vacío = ninguno)
const EXTRA = JSON.parse(readFileSync('csp.json', 'utf8'));
FUERA.add('csp.json');

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist');
for (const f of readdirSync('.')) if (!FUERA.has(f) && !f.startsWith('.')) cpSync(f, join('dist', f), { recursive: true });

const hashes = new Set();
const recorre = d => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) recorre(p); else if (extname(p) === '.html') {
  for (const m of readFileSync(p, 'utf8').matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1] || '';
    if (/\ssrc=/i.test(attrs) || /type=["']?application\/(ld\+)?json/i.test(attrs)) continue;
    hashes.add(`'sha256-${createHash('sha256').update(m[2], 'utf8').digest('base64')}'`);
  } } } };
recorre('dist');

const src = (k, base) => [base, ...(EXTRA[k] || [])].join(' ');
const csp = [
  "default-src 'self'",
  `script-src ${src('script', ["'self'", ...hashes].join(' '))}`,
  `style-src ${src('style', "'self' 'unsafe-inline'")}`,
  `img-src ${src('img', "'self' data: blob:")}`,
  `font-src ${src('font', "'self'")}`,
  `connect-src ${src('connect', "'self' data:")}`,
  `media-src ${src('media', "'self' blob:")}`,
  `frame-src ${src('frame', "'none'")}`,
  "form-action 'self'", "frame-ancestors 'none'", "base-uri 'self'", "object-src 'none'"
].join('; ');

writeFileSync('dist/_headers', `/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
/admin/*
  X-Robots-Tag: noindex, nofollow
  Cache-Control: no-store
`);
console.log(`dist listo · ${hashes.size} scripts en línea permitidos por huella`);
