# Los viajes de Lolo

Blog de viajes de Manolo («Lolo») como **web estática sencilla**: HTML, CSS y
JavaScript sin build, sin servidor y sin base de datos. Pensada para funcionar
en cualquier hosting estático (Netlify incluido) sin que nada pueda romperse
en tiempo de ejecución.

## Cómo funciona

```
index.html      Esqueleto: cabecera, pie y <main id="app">
styles.css      Todos los estilos
app.js          Rutas por hash (#/, #/viajes, #/viaje/<slug>, #/fotos,
                #/sobre, #/admin) y el panel de autor
data.js         TODOS los datos del blog: window.LOLO_SEED con los viajes
assets/img/     Fotos de los viajes de ejemplo
scripts/        build-static.mjs copia la web a .next/ para Netlify
package.json    Solo el script de build (sin dependencias)
netlify.toml    Publica .next y desactiva el plugin residual de Next.js
```

No hay framework ni dependencias: abrir `index.html` ya es la web.

## Publicar un viaje nuevo

Hay dos maneras, de más rápida a más permanente:

1. **Desde el panel** (`#/admin`, contraseña demo `lolo2026`): rellenas el
   formulario, subes fotos (se reducen en el navegador) y el viaje aparece al
   momento. Esos cambios se guardan **solo en ese navegador** (localStorage) —
   perfectos para previsualizar o preparar un viaje.
2. **En la web real**: pulsa «Exportar datos (JSON)» en el panel (descarga un
   `data.js` completo con tus viajes y las fotos incrustadas), sustituye
   `data.js` en el repo y haz commit + push. Netlify redespliega solo.
   Alternativa manual: copiar un bloque de viaje en `data.js`, pegar las fotos
   en `assets/img/<carpeta>/` y ajustar rutas, textos y pies de foto.

> Nota honesta: al ser HTML estático no hay seguridad real ni guardado en
> servidor. La contraseña del panel es solo una barrera simbólica en el
> navegador. Si algún día se quiere guardado compartido de verdad, habría
> que volver a un backend (con su coste de mantenimiento).

## En local

Sirve la carpeta con cualquier servidor estático, por ejemplo:

```bash
python -m http.server 3000
# o: npx serve .
```

y abre http://localhost:3000.

## Despliegue en Netlify

Conectar el repo de GitHub; Netlify lee `netlify.toml`: ejecuta
`npm run build` (copia la web estática a `.next/`) y publica ese directorio.
El plugin de Next.js que el sitio tenía instalado de su época anterior se
desactiva con `NETLIFY_NEXT_PLUGIN_SKIP=true` (ver `netlify.toml`); si algún
día se desinstala desde la UI de Netlify, esa línea sobra. Cada push a
`main` redespliega.

## Estructura de un viaje (en data.js)

Cada viaje es un objeto con: `slug`, `title`, `country`, `region`,
`continent`, `lat/lng`, `startDate/endDate`, `budgetEur`, `travelStyle`,
`tags`, `status` (`published`/`draft`), `featured`, `excerpt`, `story`
(Markdown sencillo: `##` títulos, `**negrita**`, `-` listas, `>` citas),
`highlights`, `tips`, `cover` y `photos` (con `src`, `caption`, `alt`).

Las fotos de ejemplo proceden de Unsplash y Wikimedia Commons; se pueden
sustituir por las fotos reales de Manolo en `assets/img/`.
