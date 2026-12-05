## Project rules

- Preserve verified business facts and unknowns in `docs/business-record.md`.
- Keep the design proposal in `docs/design.md`; do not introduce unverified menu, price, contact, or service facts.
- Original image masters live under the local `source-assets/` archive. Regenerate the optimized site images with `npm run images` after changing a source image.
- Keep the mostly static page in Astro. Hydrate React for the cart and the approved hero/menu-heading text reveals only. Tailwind 4 runs through Astro's Vite plugin; do not create a second standalone Vite app.
- Do not send WhatsApp messages or create accounts. Publish or deploy only when explicitly requested by the user.
- When starting the dev server, use background mode (`astro dev --background`) and manage it with `astro dev stop`, `astro dev status`, or `astro dev logs`.

## Documentation

Consult the [Astro docs](https://docs.astro.build) for routes, components, framework islands, styling, and asset handling. This project uses the official React integration for the interactive cart and approved hero/menu-heading text reveals.
