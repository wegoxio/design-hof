# Smart Modull — 22 December 2026

Replaces the placeholder at `/smart-modull` with the full page supplied in the client's screenshots. `/smart-modull-es` provides the Spanish version and both pages link to each other.

## Content and assets

- English copy recovered from `https://legacy.design-hof.com/smart-modull/`.
- Spanish copy recovered from `https://legacy.design-hof.com/smart-modull-es/`.
- Both languages use the English reference's photographs and brand order: Design HOF, KARE, Inter Cuisine, Nolte Küchen, Raumplus, XL Slabs, Neolith. The old Spanish page had different images and a different order.
- The Spanish professionalism paragraph was still in English on the old site; it is translated here.
- The old store link's `wwww.kare-venezuela.com` typo is corrected to `https://www.kare-venezuela.com`. External links use HTTPS and `noopener noreferrer`.
- All 21 original assets recovered, with no substitutes or missing images. Sources are listed in `smart-modull-assets.json`. Files are served locally from `public/smart-modull`; the page does not depend on the legacy site being available.
- Text is plain structured data in `screens/smart-modull/content.json`. No imported legacy HTML or scripts are executed. This is page content, not a change to the Catalog database or the visible brands on `/nuestras-marcas`.

## Presentation

Preserves gradient banners, original logo treatments, alternating introduction blocks, four culture columns, seven brand articles, projects and three stores. Uses scoped Arial typography and a white background matching the reference. Retains the current Design HOF site's shared navigation, footer and WhatsApp control.

Responsive columns collapse for mobile. Below-fold elements appear once with a subtle opacity/vertical transition; reduced-motion and JavaScript-disabled browsing keep content immediately visible. Images use Next Image with explicit dimensions and responsive sizes; below-fold images load lazily. The page is prerendered and its only client component handles scroll animation.

## Validation

- TypeScript and scoped ESLint pass; production Docker build passes.
- Browser review in English and Spanish at 1440, 768, 390 and 320 px.
- All 24 image placements load (21 unique assets), every section reveals, no horizontal overflow or JavaScript page errors.
- Language switching, project CTA and store link targets checked; `/proyectos` returns 200.
- Reduced-motion and JavaScript-disabled content verified.
- Existing Catalog integration changes in the worktree are preserved and excluded from this feature's commit.

Deploy only the DesignHof frontend service to staging, retaining the previous image/compose file for rollback. No database or production deployment is part of this change.
