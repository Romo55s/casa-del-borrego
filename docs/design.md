# Casa del Borrego — design system

## Brand premise

This website is for a restaurant in Corral de Barrancos and uses verified public details and listing photos. The user supplied `borrego-logo.svg` as the logo to use. The public brand asset is a direct copy of that file; preserve the original artwork. The palette and layout below are proposed until the business confirms them. The page's main job is to make the restaurant easy to understand, browse, and find.

## References and adaptations

- [Casa Oaxaca El Restaurante](https://casaoaxacaelrestaurante.com/home/): use a simple restaurant rhythm: strong opening, menu access, hours, then address. Adapt the information hierarchy to a concise, local breakfast restaurant; do not copy its visuals or voice.
- [Güeros Restaurant](https://guerosrestaurantmx.com/): use concise food-category navigation and a visible menu destination. Do not carry over its brand, text, reviews, or structure verbatim.
- [La Enbirria menu PDF](https://laenbirria.com.mx/appnarvarte/menu_alimentos_narvarte.pdf): study clear dish names and category grouping. Do not reuse any dish, price, photo, identity, or signature composition from this different restaurant.

## Visual tokens

| Token | Value | Use |
| --- | --- | --- |
| `color.paper` | `#F7F1E6` | Main page background |
| `color.surface` | `#FFFDF8` | Menu cards and cart |
| `color.ink` | `#29231E` | Body text and dark panels |
| `color.clay` | `#A9432D` | Main CTA and food accents |
| `color.clay-dark` | `#762C20` | Hover/focus emphasis |
| `color.corn` | `#E6C76C` | Small highlighted details |
| `color.sage` | `#68765D` | Secondary labels and small accents |
| `color.line` | `#DED2C0` | Dividers and card borders |
| `type.display` | Fraunces, Georgia, serif | Display headings and wordmark |
| `type.body` | DM Sans, Arial, sans-serif | Paragraphs, controls, navigation |
| `space.section` | `clamp(4.5rem, 9vw, 8rem)` | Desktop section rhythm |
| `content.max` | `74rem` | Main content width |
| `radius.card` | `1.15rem` | Photo and menu surfaces |
| `radius.pill` | `999px` | Compact tags and CTA buttons |

## Page order and components

1. **Utility strip:** verified address/city and morning opening window.
2. **Header:** wordmark, menu/visit links, and a small-screen menu that remains keyboard accessible.
3. **Hero:** immersive, full-bleed food photograph with a warm dark gradient, the product-led headline "Birria. Consomé. Desayuno.", a direct menu action, directions, and the Google rating badge. Keep the mobile crop focused on the food and the copy legible over the image.
4. **Food note:** slow, seamless React Bits Logo Loop-inspired marquee of public menu flavors; pause on hover or focus and stay static for reduced-motion preferences.
5. **Menu:** filterable cards from the saved 18-item menu capture, using the captured product names, prices, and product photos. Confirm price freshness and availability before live use.
6. **Order draft:** React island for adding/removing quantities and reviewing a thermal receipt. Require a non-empty customer name before confirmation; the WhatsApp draft includes the name, items, and total for the customer to review and send.
7. **Visit:** current public hours, address, Google Maps directions, and a short locality cue.
8. **Footer:** business name, location, and public listing link.

## Imagery and icons

- Keep original image masters in the local `source-assets/` archive. Use the user-provided `public/brand/borrego-logo.svg` as the logo artwork.
- Use optimized, responsive image files from `public/images/`; source notes live in `asset-sources.md`.
- The user requested PNG menu product art. `source-assets/ai-generated/` keeps full-size generated masters based on listing food photos. Serve transparent PNG cutouts for menu product cards; record that these are generated from references and confirm dish identity and presentation before production.
- Keep setting photos with the restaurant’s painted clayware and table context. The hero image is generated from public restaurant photos and credited as generated; menu cards use separate PNG cutouts.
- Serve responsive WebP hero variants and transparent PNG menu cutouts. Keep the original masters in the local source archive; the production build uses only the optimized files already in `public/`.
- Use Phosphor icons only for map, menu, and cart actions; icons support labels and do not replace them.
- All images include meaningful Spanish alt text. Below-fold images are lazy-loaded; the hero is eager-loaded.

## Layout and responsive behavior

- Desktop: centered `74rem` content, full-bleed hero with copy aligned left and the food photograph weighted to the right, menu cards in 3 columns, visit block split between hours and map action.
- Tablet: hero headline scales down over the photograph; menu becomes 2 columns.
- Mobile: bottom-aligned hero copy over a darker image gradient with a food-focused crop, single-column menu, compact horizontal category scroller, full-width order actions, and a sticky cart summary that does not cover focused controls or browser safe areas.
- Minimum tap target: 44px. Keyboard focus is clearly visible. Use semantic landmarks, heading order, labels, live-region cart feedback, and contrast that meets WCAG AA for text.

## Motion and interaction

- Keep motion limited to short transitions on controls, a clay underline on primary navigation hover, and one-time, low-distance reveals for menu cards and visit details as they enter view. Use Fancy Components Vertical Cut Reveal on the hero and menu headings, with short line-by-line reveals. Never animate paragraphs.
- The interactive cart and menu-heading animation are the only hydrated React islands; the rest renders as static Astro HTML. Tailwind 4 runs through Astro's Vite plugin, with the existing design tokens preserved in the custom stylesheet.
