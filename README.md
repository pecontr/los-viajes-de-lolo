# Los viajes de Lolo

Blog de viajes de Manolo («Lolo»): un blog editorial con un **panel de autor propio** desde el que
publicar viajes nuevos y subir las fotos de cada álbum sin tocar código.

## Arquitectura

```
Visitante ──► Next.js (renderizado en servidor) ──► SQLite (data/lolo.db)
                  │                                    ├─ trips   (ficha + historia)
                  │                                    └─ photos  (álbum de cada viaje)
                  └──► Fotos: /seed (ejemplos) y /uploads (subidas de Manolo)
                                  optimizadas con next/image + sharp (WebP)

Manolo ──► /admin/login ──► Panel (/admin) ──► Server Actions
                                  ├─ CRUD de viajes (borrador o publicado)
                                  └─ Subida de fotos → public/uploads/<viaje>/*.webp
```

**Por qué esta arquitectura**

- **Blog editorial, no ecommerce**: la unidad de contenido es el *viaje* (historia + álbum +
  ficha práctica), no el producto. Cada viaje tiene portada, extracto, historia en Markdown,
  «momentos que no olvido», notas prácticas, presupuesto, etiquetas y coordenadas.
- **SQLite para empezar**: cero servicios que mantener, una copia de seguridad = un fichero.
  El modelo de datos (dos tablas) es portable a Postgres si el blog crece.
- **Panel mínimo a medida**: Manolo no tiene que aprender WordPress; entra, pulsa «Nuevo viaje»,
  escribe, sube el álbum y publica. Los borradores solo los ve él.
- **Fotos servidas desde disco**: al subir, cada imagen se convierte a WebP (máx. 2400 px) con
  `sharp` y se guarda en `public/uploads/<slug-del-viaje>/`. Si el blog se mueve a un servidor
  mayor, ese directorio (y `data/`) son los dos volúmenes a persistir.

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

La primera vez que se arranca, la base de datos se crea y se rellena con los **viajes de ejemplo**
(Japón, Noruega, México, Marruecos, Patagonia y un borrador de Vietnam). Borrando
`data/lolo.db` se vuelve a ese estado inicial.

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

Despliegue sencillo recomendado: un VPS o contenedor con Node 22 persisitiendo dos volúmenes —
`data/` (la base de datos) y `public/uploads/` (las fotos subidas)— y un proxy delante
(Caddy/Nginx) para HTTPS y el dominio. No usar plataformas *serverless* sin disco persistente
sin migrar antes fotos (S3/R2) y base de datos (Postgres/Turso).

## Estructura

```
app/                  Rutas: portada, archivo, ficha, fotos, sobre Lolo y /admin
components/           Cabecera, tarjetas, mapa mundi, galería, editor del panel
lib/db.ts             Esquema SQLite y consultas (siembra automática de ejemplos)
lib/seed-data.ts      Historias y fotos de ejemplo
lib/auth.ts           Sesión del autor (cookie firmada)
data/lolo.db          Base de datos (se crea sola; ignorada por git)
public/seed/          Fotos de ejemplo
public/uploads/       Fotos subidas desde el panel (ignorado por git)
```

## Notas sobre las imágenes de ejemplo

Las fotos de los viajes de ejemplo proceden de Unsplash y Wikimedia Commons y están para
mostrar el aspecto del blog. Cuando Manolo suba sus propias fotos desde el panel, las de
ejemplo se pueden borrar desde el editor de cada viaje.

Comprobaciones del proyecto: `npm run lint` (tipos) y `npm run build` (compilación).
