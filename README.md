# Los viajes de Lolo

Blog de viajes de Manolo («Lolo»): un blog editorial con un **panel de autor propio** desde el que
publicar viajes nuevos y subir las fotos de cada álbum sin tocar código.

## Arquitectura

```
Visitante ──► Next.js (renderizado en servidor) ──► Almacén de datos (lib/db.ts)
                  │                                    ├─ trips   (ficha + historia)
                  │                                    └─ photos  (álbum de cada viaje)
                  └──► Fotos: /seed (ejemplos) y subidas de Manolo
                                  optimizadas con next/image

Manolo ──► /admin/login ──► Panel (/admin) ──► Server Actions
                                  ├─ CRUD de viajes (borrador o publicado)
                                  └─ Subida de fotos (ver abajo)
```

El almacén de datos es el mismo código en local y en producción, pero cambia el
soporte según el entorno:

- **En local** (y en cualquier servidor con disco): un JSON en `data/db.json`, y las
  fotos subidas se optimizan a WebP con `sharp` en `public/uploads/<viaje>/`.
- **En Netlify** (serverless, sin disco escribible): Netlify Blobs. Los datos viven
  en la clave `db.json` del store `los-viajes-de-lolo` y las fotos subidas se guardan
  como blobs que se sirven desde `/api/uploads/...`. Así el panel funciona igual
  en Netlify sin servidores propios.

**Por qué esta arquitectura**

- **Blog editorial, no ecommerce**: la unidad de contenido es el *viaje* (historia + álbum +
  ficha práctica), no el producto. Cada viaje tiene portada, extracto, historia en Markdown,
  «momentos que no olvido», notas prácticas, presupuesto, etiquetas y coordenadas.
- **Un solo almacén JSON, dos soportes**: en local es un fichero (`data/db.json`, fácil
  de copiar y respaldar) y en Netlify es Netlify Blobs. La estructura (viajes con sus
  fotos anidadas) es portable a Postgres si el blog crece. Nada de SQLite ni de disco
  escribible en Netlify: fue la causa del error 500 al desplegar allí la primera vez.
- **Panel mínimo a medida**: Manolo no tiene que aprender WordPress; entra, pulsa «Nuevo viaje»,
  escribe, sube el álbum y publica. Los borradores solo los ve él.
- **Fotos según el entorno**: en local cada imagen se convierte a WebP (máx. 2400 px) con
  `sharp` y se guarda en `public/uploads/<slug-del-viaje>/`; en Netlify se guarda tal cual
  en Blobs y la sirve `/api/uploads/[...path]`.

### Modelo de datos

- `trips`: slug, título, país, región, continente, lat/lng (para el mapa), fechas, extracto,
  historia (Markdown), momentos, consejos, presupuesto, estilo, etiquetas, estado
  (`published`/`draft`), destacado y portada.
- `photos`: viaje, url, pie de foto, texto alternativo, orden, dimensiones.

### Páginas públicas

| Ruta | Qué es |
| --- | --- |
| `/` | Portada: hero, viajes destacados, **mapa mundi interactivo**, últimos viajes, postales |
| `/viajes` | Archivo con buscador y filtros por continente y etiqueta |
| `/viajes/[slug]` | Historia completa: ficha del viaje, momentos, notas, álbum con visor |
| `/fotos` | Galería global de todas las fotos publicadas |
| `/sobre-lolo` | Quién es Manolo, línea de tiempo de viajes y fotos «en ruta» |

### Panel de autor (`/admin`)

1. **Entrar** con la contraseña de autor (ver abajo).
2. **Nuevo viaje**: ficha (fechas, presupuesto, mapa…), historia en Markdown con botones de
   ayuda, y selector de fotos con pie de foto por imagen.
3. **Gestionar el álbum**: editar pies, reordenar, marcar portada y borrar fotos.
4. **Publicar o dejar en borrador**; los destacados salen en la portada.

## Puesta en marcha

Requisitos: Node.js 22 o superior.

```bash
npm install
npm run dev        # http://localhost:3000
```

La primera vez que se arranca, el almacén se crea y se rellena con los **viajes de ejemplo**
(Japón, Noruega, México, Marruecos, Patagonia y un borrador de Vietnam). Borrando
`data/db.json` se vuelve a ese estado inicial.

### Contraseña del panel

Por defecto es **`lolo2026`** (acceso en `http://localhost:3000/admin/login`).
Para cambiarla en producción, crea un `.env.local` a partir de `.env.example`:

```bash
ADMIN_PASSWORD=tu-contraseña-segura
```

### Producción

```bash
npm run build
npm run start      # en el puerto 3000 (PORT=8080 npm run start para otro puerto)
```

**Netlify** funciona tal cual: Netlify detecta Next.js automáticamente (adaptador OpenNext,
sin plugins) y `netlify.toml` fija Node 22. Datos y fotos subidas persisten en Netlify Blobs,
que se siembra solo en la primera visita. La variable `ADMIN_PASSWORD` se puede fijar en
*Site settings → Environment variables*.

En un VPS o contenedor con Node 22 basta persistir dos volúmenes —`data/` (el JSON) y
`public/uploads/` (las fotos)— y un proxy delante (Caddy/Nginx) para HTTPS y el dominio.

El script de build usa `next build --webpack` (no Turbopack) porque el runtime de
Netlify maneja mejor la salida de webpack; en local da igual. Para diagnosticar un
despliegue está `GET /api/health`, que prueba paso a paso Netlify Blobs, los datos
del blog y sharp, y devuelve el detalle en JSON.

## Estructura

```
app/                  Rutas: portada, archivo, ficha, fotos, sobre Lolo, /admin y /api/uploads
components/           Cabecera, tarjetas, mapa mundi, galería, editor del panel
lib/db.ts             Almacén JSON (data/db.json en local, Netlify Blobs en Netlify)
lib/seed-data.ts      Historias y fotos de ejemplo
lib/auth.ts           Sesión del autor (cookie firmada)
netlify.toml          Node 22 en Netlify (el resto lo detecta la plataforma)
data/db.json          Datos en local (se crea solo; ignorado por git)
public/seed/          Fotos de ejemplo
public/uploads/       Fotos subidas desde el panel en local (ignorado por git)
```

## Notas sobre las imágenes de ejemplo

Las fotos de los viajes de ejemplo proceden de Unsplash y Wikimedia Commons y están para
mostrar el aspecto del blog. Cuando Manolo suba sus propias fotos desde el panel, las de
ejemplo se pueden borrar desde el editor de cada viaje.

Comprobaciones del proyecto: `npm run lint` (tipos) y `npm run build` (compilación).
