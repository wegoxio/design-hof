# Desarrollo de proyectos administrables desde Catalog

La fuente de verdad de esta entrega es el código local publicado en Vercel.
No se incorporaron cambios remotos divergentes al preparar este estado.

La guía completa está en el repositorio privado **wegoxio/catalog**, archivo
[`docs/ENTREGA_PROYECTOS_DESIGNHOF.md`](https://github.com/wegoxio/catalog/blob/main/docs/ENTREGA_PROYECTOS_DESIGNHOF.md).
Incluye requisitos, arranque local, esquema/DTO, importación idempotente, permisos,
publicación, preservación del inventario y matriz de pruebas.

Clonar Catalog como carpeta hermana `catalog` y este repositorio como `designhof`.
Preparar Catalog con `scripts/local.ps1 setup` y `scripts/prepare-local-portfolio.cjs`.
El segundo genera una clave **local**, en un archivo ignorado, para copiar a `.env.local`
de este checkout nuevo. No copiar claves de producción.

Con Node 26.13.0 en PATH, desde este directorio:

```powershell
npx --yes pnpm@11.17.0 install --frozen-lockfile
npx --yes pnpm@11.17.0 dev
node scripts/export-projects.mjs
```

Web: http://localhost:3002. API: http://localhost:3000/api/v1. Panel: http://localhost:3001.
El ejemplo `.env.example` usa localhost y mantiene correo/pagos sin credenciales.
`CATALOG_API_KEY` es solo de servidor. Es necesaria una clave local válida para probar
catálogo y, cuando se integre, contenido dinámico; `X-Catalog-Host=designhof.localhost`.

El exportador genera `.cache/handoff/projects-source.json` sin modificar datos.
Actualmente: 12 proyectos de gran escala, 31 residenciales, 6 corporativos;
450 archivos referenciados comprobados, sin faltantes. Incluye los textos de secciones.

El portafolio sigue siendo estático. La nueva integración debe consumir
`/public/content/projects` y `/public/content/pages` desde servidor, preservar
componentes, orden, miniaturas, heroes, anclas y galerías. No sustituir el adaptador
comercial `services/catalog/bridge.ts`. Un proyecto oculto no debe reaparecer por
fallback estático. Paginar, gestionar errores y comprobar borrador/publicación.

Verificaciones:

```powershell
npx --yes pnpm@11.17.0 lint
npx --yes pnpm@11.17.0 exec tsc --noEmit
npx --yes pnpm@11.17.0 exec next build --webpack
```

Un push no despliega Vercel automáticamente. El script de publicación está en
Catalog (`ops/vercel/deploy-frontends.ps1`); la integración debe probarse en local
y revisarse antes de publicar o migrar datos reales.
