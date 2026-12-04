# Image asset record

| Site asset | Use | Source record |
| --- | --- | --- |
| `public/images/casa-del-borrego-hero-960.webp` and `...-1440.webp` | Responsive hero | Generated scene based on a public listing photo |
| `public/images/menu-rappi/menu-01.png` through `menu-18.png` | Menu product cards | Product photos from an archived menu capture; three product pairs share matching cutouts |
| `public/brand/borrego-logo.svg` | Restaurant identity | Logo supplied for the website |
| `public/brand/google-g.png` | Rating attribution | Google brand asset |

The full-size image masters and research captures remain in the local `source-assets/` archive, which is ignored by Git. `npm run images` regenerates the hero and menu-card assets from that archive. The website build uses the optimized files already in `public/` and does not need the source archive.

The source image record includes public listing photos and generated or extracted menu imagery. Confirm product accuracy and permission with the restaurant before using the assets in a live commercial menu.
