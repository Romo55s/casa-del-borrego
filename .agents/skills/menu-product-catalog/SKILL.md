---
name: menu-product-catalog
description: Add, edit, or remove products in the Casa del Borrego menu, including creating or refining a product image from a supplied visual reference. Use for catalog data and product-card image changes, not general page redesigns.
---

# Menú: productos e imágenes

Use this skill for product changes in the Casa del Borrego website. Keep the menu cards, order cart, and product artwork consistent with the existing site.

## Project map

- The canonical menu list and cart behavior live in `src/components/FullMenuExperience.tsx`.
- Product artwork is served from `public/images/menu-rappi/`; cards display the whole image with `object-fit: contain` inside a square frame.
- `scripts/optimize-images.mjs` rebuilds published images from the local, Git-ignored `source-assets/` archive. A fresh clone can build the website from the committed files in `public/`, but cannot regenerate image derivatives without that archive.
- Read `docs/business-record.md` before changing claims about prices, availability, or how orders work. Read `docs/asset-sources.md` when changing image assets.

## Product changes

1. Identify whether the request adds, edits, or removes a product. Preserve existing IDs when editing so cart state and item references remain stable. New IDs must be unique and URL-safe.
2. Use the user's supplied name, category, price, description, options, and availability. Do not invent missing product or business facts; ask only for details that block an accurate change.
3. Update the canonical item entry in `FullMenuExperience.tsx`. Check any item-specific references in tests, order text, image processing, and documentation. Categories are derived from the product list, so remove a category only if no products still use it.
4. For removal, delete the product entry and its published image only after confirming the image is no longer referenced elsewhere. Keep original/reference material in `source-assets/`; do not delete it as part of removing a menu card.
5. Preserve the existing card hover, click-to-add feedback, cart thumbnail, and responsive behavior while editing product data or markup.

## Product images from references

- Use the built-in `image_gen` tool by default. Use an attached image as a visual reference when available. For a local reference, inspect it first with `view_image`, then include it as the reference input. Do not use the CLI/API fallback unless the user explicitly requests it.
- Decide whether the image is a new generation or an edit. A reference that guides the appearance of a new dish is a generation; changing only a specific part of an existing image is an edit.
- Keep the actual product recognizable: preserve its dish type, serving form, and visible details from the reference. Do not add unconfirmed ingredients, garnish, packaging, restaurant marks, text, or watermarks.
- Match the menu's existing visual treatment: isolated food, centered with breathing room, square composition, clean edges, and a transparent background so it sits naturally in the card. Keep the complete food item inside the frame; do not crop it to fill the square.
- Inspect the generated result before integrating it. For a project image, copy the selected output from the image tool's generated-images location into `public/images/menu-rappi/` and point the product entry to that committed path. Do not overwrite an existing image unless replacement was requested; use a new stable filename otherwise.
- If the repository's `source-assets/` archive is present and the image optimizer is part of the change, add/update the source mapping and output loop in `scripts/optimize-images.mjs`. Do not leave the script expecting a file that was not added to the local source archive. A user-provided reference may be kept outside the Git-ignored archive if the user wants to supply it later.
- Keep source/provenance notes in project documentation. Do not add confusing visitor-facing labels about demos, source platforms, or image generation unless the user asks for that copy.

## Verify

- Check that every product image path exists and that each item ID is unique.
- Inspect the final image at card size and confirm the entire product fits the container.
- Run `npm run build` and `npm test` when available. For image or interaction changes, use Playwright to check the affected card at desktop and mobile widths, click its image to add it to the cart, and confirm the cart shows the same image and product.
- Keep generated screenshots and Playwright results out of the commit; `.gitignore` already excludes them.
