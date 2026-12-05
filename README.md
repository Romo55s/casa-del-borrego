# Casa del Borrego

Landing page for Casa del Borrego, a responsive restaurant website and interactive menu built with Astro and React.

## Run locally

```sh
npm install
Copy-Item .env.example .env.local
npm run dev
```

## Build and verify

```sh
npm run build
npx playwright install chromium
npm test
```

Playwright tests expect the Astro development server at `http://localhost:4321`. Set `BASE_URL` to use another running server.

## Orders

Visitors can add products and review an animated receipt. They must enter a name before confirming. Confirmation opens WhatsApp with the name, items, and total ready to review and send. Set `PUBLIC_WHATSAPP_NUMBER` in `.env.local`; the example file contains the restaurant number confirmed by the owner.

## Project notes

- `src/pages/` contains the Astro page; `src/components/` contains the interactive menu, cart, receipt printer, and text reveal.
- `public/images/` contains the optimized images served by the site.
- `docs/` contains the business brief, design notes, and image source record.
- Original image masters and research captures stay in the local `source-assets/` archive and are excluded from Git. The image optimization script uses that archive when regenerating images.

Before taking live orders, confirm menu availability and prices, the pickup process, and permission to use each restaurant image.
