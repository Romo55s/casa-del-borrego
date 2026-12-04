# Casa del Borrego

A responsive restaurant website and interactive menu built with Astro and React.

## Run locally

```sh
npm install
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

Visitors can add products to an order and review quantities and prices. The order action opens WhatsApp only when `PUBLIC_WHATSAPP_NUMBER` is set to a number confirmed by the restaurant. Without it, the site offers a copyable order draft. Copy `.env.example` to `.env` to configure the local environment.

## Project notes

- `src/pages/` contains the Astro page; `src/components/` contains the interactive menu and cart.
- `public/images/` contains the optimized images served by the site.
- `docs/` contains the business brief, design notes, and image source record.
- Original image masters and research captures stay in the local `source-assets/` archive and are excluded from Git. The image optimization script uses that archive when regenerating images.

Before enabling live orders, confirm menu availability and prices, the order and pickup process, the WhatsApp number, and image permissions with the restaurant.
