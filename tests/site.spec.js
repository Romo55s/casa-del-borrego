import { expect, test } from '@playwright/test';

const siteUrl = process.env.BASE_URL ?? 'http://localhost:4321';

async function openSite(page) {
	await page.goto(siteUrl);
	await page.addStyleTag({ content: 'astro-dev-toolbar { display: none !important; }' });
}

test('the header stays legible and the page fits common viewport widths', async ({ page }) => {
	for (const width of [360, 390, 760, 1024, 1440]) {
		await page.setViewportSize({ width, height: 900 });
		await openSite(page);
		const layout = await page.evaluate(() => {
			const brand = document.querySelector('.brand');
			const nav = document.querySelector('.main-nav');
			return {
				viewportWidth: window.innerWidth,
				documentWidth: document.documentElement.scrollWidth,
				brandRight: brand.getBoundingClientRect().right,
				navLeft: nav.getBoundingClientRect().left,
				toplineWrapRatio: Math.max(...[...document.querySelectorAll('.topline p')].map((element) => element.getBoundingClientRect().height / Number.parseFloat(getComputedStyle(element).lineHeight))),
			};
		});

		expect(layout.documentWidth, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(layout.viewportWidth);
		expect(layout.brandRight, `header items overlap at ${width}px`).toBeLessThanOrEqual(layout.navLeft);
		expect(layout.toplineWrapRatio, `utility bar wraps at ${width}px`).toBeLessThanOrEqual(1.3);
	}
});

test('the primary header remains sticky while scrolling', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openSite(page);
	await page.evaluate(() => window.scrollTo(0, 900));
	await expect.poll(() => page.locator('.site-header').evaluate((header) => header.getBoundingClientRect().top)).toBe(0);
});

test('the sticky mobile header stays flush with both viewport edges', async ({ page }) => {
	for (const width of [320, 360, 390, 430]) {
		await page.setViewportSize({ width, height: 844 });
		await openSite(page);
		await page.evaluate(() => window.scrollTo(0, 900));
		const bounds = await page.locator('.site-header').evaluate((header) => {
			const rect = header.getBoundingClientRect();
			return { left: rect.left, right: rect.right, top: rect.top, viewportWidth: window.innerWidth };
		});
		expect(bounds.top).toBe(0);
		expect(bounds.left).toBe(0);
		expect(Math.abs(bounds.right - bounds.viewportWidth)).toBeLessThanOrEqual(1);
	}
});

test('menu category filters and add-to-order feedback work', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await openSite(page);
	await page.waitForTimeout(500);
	await page.getByRole('button', { name: 'Antojitos' }).click();
	await expect(page.locator('.dish-card')).toHaveCount(6);
	await page.getByRole('button', { name: /Agregar .* al pedido/ }).first().click();
	await expect(page.locator('.cart-badge')).toHaveText('1');
});

test('mobile menu copy is readable and the order stays one tap away', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await openSite(page);
	await page.waitForTimeout(500);
	const sectionIntroSize = await page.locator('.section-intro').evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
	const visibleNavLinkHeights = await page.locator('.main-nav a:visible').evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height));
	const menuCountHeight = await page.locator('.menu-count').evaluate((element) => element.getBoundingClientRect().height);
	const menuLabelSize = await page.locator('.dish-label-row').first().evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
	expect.soft(sectionIntroSize).toBeGreaterThanOrEqual(14);
	expect.soft(Math.min(...visibleNavLinkHeights)).toBeGreaterThanOrEqual(44);
	expect.soft(menuCountHeight).toBeGreaterThanOrEqual(44);
	expect.soft(menuLabelSize).toBeGreaterThanOrEqual(10);
	await page.getByRole('button', { name: /Agregar .* al pedido/ }).first().click();
	const cartJump = page.locator('.mobile-cart-jump');
	await expect(cartJump).toBeVisible();
	await cartJump.click();
	await expect(page.locator('#pedido')).toBeInViewport();
});

test('display type stays within a restrained scale and tracking', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 1000 });
	await openSite(page);
	const type = await page.locator('.hero h1').evaluate((element) => {
		const style = getComputedStyle(element);
		const fontSize = Number.parseFloat(style.fontSize);
		return { fontSize, trackingRatio: Number.parseFloat(style.letterSpacing) / fontSize };
	});
	expect(type.fontSize).toBeLessThanOrEqual(96);
	expect(type.trackingRatio).toBeGreaterThanOrEqual(-0.04);
});
