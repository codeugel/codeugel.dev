# codeugel.dev — Portafolio profesional de Eugel Brito

Sitio estático de consultoría tecnológica y portafolio/CV, orientado a explicar servicios, resultados verificables y forma de trabajo a potenciales clientes. Sin build ni dependencias de runtime.
Publicado como sitio estático en Cloudflare Workers (static assets); compatible con
Cloudflare Pages, Netlify o GitHub Pages sin cambios.

## Estructura

```
index.html                     Página principal (semántica, SEO, JSON-LD)
servicios/  casos/             Páginas indexables de servicios y casos de estudio
_redirects                     Redirecciones 301
404.html                       Página de error con la misma identidad visual
assets/css/style.css           Estilos propios (sin Tailwind CDN ni frameworks)
assets/img/codeugel-mark.png   Isotipo transparente para navegación y favicon
assets/img/codeugel-logo.png   Logo transparente completo (fuente de marca)
assets/img/og-codeugel.jpg     Tarjeta Open Graph/Twitter 1200×630 para enlaces compartidos
assets/img/tech-logos/*.svg    Recursos SVG locales disponibles (no se cargan en la portada)
assets/js/app.js               Carrusel de resultados/competencias, filtros, paleta y utilidades (defer)
_headers                       Cabeceras de seguridad (Workers / Pages)
robots.txt / sitemap.xml       Indexación
.well-known/security.txt       Canal de reporte de vulnerabilidades
SECURITY.md                    Política de divulgación responsable
tools/audit.py                 Auditoría estática (CSP, rel, CDN, secretos)
tools/quality.workflow.yml     Plantilla de CI: html-validate + auditoría
eugelcv.html                   Redirección legacy → index.html
wrangler.jsonc                 Config del Worker de Cloudflare (static assets + previews)
.assetsignore                  Archivos del repo que no se publican como assets
package.json                   Solo devDependency `wrangler` (el sitio no tiene build)
```

## Seguridad (diseño)

- **Sin dependencias de terceros en ejecución**: no se cargan Tailwind CDN, Chart.js,
  FontAwesome, Google Fonts ni librerías JavaScript. Los iconos son SVG inline y se usa
  tipografía del sistema. El avatar y el logo de Aquí en la Web aún se sirven desde ese dominio;
  están limitados por CSP y usan `referrerpolicy="no-referrer"`.
- **CSP estricta** (`script-src 'self'`, sin `unsafe-inline`/`unsafe-eval`):
  sin `onclick`, sin `<style>`/`<script>` inline ejecutable, sin `style=""`.
- **Cabeceras** en `_headers`: HSTS, `X-Frame-Options: DENY`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy`,
  `Permissions-Policy`, `COOP`/`CORP`, `frame-ancestors 'none'`.
- Todos los `target="_blank"` llevan `rel="noopener noreferrer"`
  (protección contra *reverse tabnabbing*).
- Imágenes externas con `referrerpolicy="no-referrer"`, `loading` y
  dimensiones para evitar CLS. Pendiente: autoalojar el avatar en
  `assets/img/` y reducir `img-src` a `'self' data:`.
- JS usa `textContent`/`setAttribute` (sin `innerHTML` con datos),
  Clipboard API con respaldo, y enlaces de WhatsApp construidos con
  `encodeURIComponent`.
- **Auditoría automatizada**: `python3 tools/audit.py` falla si aparece un CDN,
  un handler inline, un `target="_blank"` sin `noopener`, una CSP débil, un
  recurso inexistente, una imagen sin `alt` o un secreto en texto plano.

## Frontend

- HTML semántico (`header/nav/main/section/article/aside/footer`),
  *skip link*, `aria-pressed` en filtros, `aria-live` en contador y toast,
  foco visible, `prefers-reduced-motion`, contraste AA.
- Responsive *mobile-first*, tipografía `clamp()`, posicionamiento orientado a negocio,
  catálogo de servicios y proceso de entrega claro.
- Casos con indicadores visibles basados en proyectos descritos: tiempos OCR, bancos integrados,
  controles de acceso y pruebas automatizadas; sin testimonios ni métricas inventadas.
- El panel destacado alterna cada 8 segundos entre el caso en producción y la matriz de competencias; incluye selección manual, pausa y respeta `prefers-reduced-motion`.
- Explorador de proyectos con búsqueda/filtros inmediatos y vistas de lista,
  cuadrícula y trayectoria; `Ctrl/⌘ K` abre la paleta de comandos, `/` busca
  y `1–3` alterna vistas. Los detalles técnicos se revelan bajo demanda.
- **Contacto para clientes**: CTA de correo con una guía de brief prellenada, WhatsApp con mensaje contextual
  y enlaces al perfil profesional. El botón flotante y los CTA de proyecto conservan el acceso directo a WhatsApp.
- SEO: meta description, Open Graph, Twitter Card, canonical,
  `theme-color`, favicon SVG y datos estructurados `Person`.
- Impresión: hoja limpia en blanco que oculta navegación, filtros y
  botón flotante.
- `404.html` con la misma identidad visual y salida rápida a WhatsApp.

## Desarrollo local

```bash
# Opción 1: servidor estático simple (no aplica _headers ni _redirects)
python3 -m http.server 8000 --bind 0.0.0.0
# abrir http://localhost:8000

# Opción 2: emula Cloudflare de verdad (assets, _headers, _redirects, 404.html)
npm install
npm run dev                       # = npx wrangler dev → http://localhost:8788
npm run dry-run                   # valida wrangler.jsonc sin desplegar

python3 tools/audit.py            # auditoría de seguridad
npx html-validate@9 index.html 404.html servicios/index.html casos/*/index.html
```

## Pendiente sugerido

1. **Autoalojar el avatar** en `assets/img/` y borrar el host externo de
   `img-src` en la CSP (quedaría `img-src 'self' data:`).
2. Usar `security@codeugel.dev` (alias) en `security.txt` en lugar del Gmail.
3. Incorporar testimonios autorizados, marcas de clientes y resultados de negocio cuantificados
   cuando estén disponibles. No se publican nombres ni cifras de terceros sin aprobación.
4. Conectar un calendario de reuniones cuando exista una URL de agenda. El contacto actual usa correo y WhatsApp; no simula un formulario.

## Despliegue

El sitio se publica como **Worker de Cloudflare con Static Assets** (sin Worker
script: Cloudflare sirve los archivos y aplica `_headers` / `_redirects`).

- `wrangler.jsonc` define el Worker: `name`, `compatibility_date`,
  `assets.directory: "./"` (la raíz del repo, no hay build),
  `not_found_handling: "404-page"` y el bloque `previews` (obligatorio para
  `npx wrangler preview`, la vista previa beta de Workers).
- `.assetsignore` decide qué archivos del repo **no** se publican
  (`README.md`, `SECURITY.md`, `tools/`, `package.json`, `wrangler.jsonc`…).
  `.well-known/` sí se publica: no lo agregues a ese archivo.
- Comandos (también disponibles como `npm run deploy` / `npm run preview`):

```bash
npx wrangler deploy               # producción
npx wrangler preview              # vista previa por rama (beta, requiere el bloque previews)
npx wrangler versions upload      # versión sin enviar tráfico (alternativa en CI)
```

En Cloudflare (Workers Builds) el comando de despliegue por proyecto es
`npx wrangler preview` para ramas de PR y `npx wrangler deploy` para la rama de
producción. El nombre del Worker lo impone el proyecto (`WRANGLER_CI_OVERRIDE_NAME`),
así que el `name` del archivo solo aplica a despliegues manuales.

Si en su lugar usas **Cloudflare Pages**, el comando correcto es
`npx wrangler pages deploy .` (framework *None*, directorio de salida `/`); no uses
`wrangler preview`, que es para Workers. Si usas otro host, replica las cabeceras
en su configuración (Netlify: `netlify.toml`, nginx: `add_header`, etc.).

Al modificar CSS o JS, actualiza el parámetro `?v=` en los HTML. Las páginas de `casos/` repiten texto de `index.html`: si cambias uno, cambia el otro.
