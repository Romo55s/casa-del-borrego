import { devices, expect, test } from '@playwright/test';

test.use({ browserName: 'webkit' });

const siteUrl = process.env.BASE_URL ?? 'http://localhost:4321';

test('Safari avoids focus zoom in the customer name field', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(siteUrl);
	await page.waitForTimeout(500);
	await page.getByRole('button', { name: 'Agregar Taco Chico al pedido' }).click();
	await page.getByRole('button', { name: 'Revisar pedido' }).click();

	const nameInput = page.getByRole('textbox', { name: 'Tu nombre' });
	const inputFontSize = await nameInput.evaluate((input) => Number.parseFloat(getComputedStyle(input).fontSize));
	expect(inputFontSize).toBeGreaterThanOrEqual(16);
});

test('Safari preserves the size and layout of menu icons', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(siteUrl);
	await page.waitForTimeout(500);
	await page.getByRole('button', { name: 'Agregar Taco Chico al pedido' }).click();
	await page.getByRole('button', { name: 'Revisar pedido' }).click();

	const iconStyles = await page.locator('.menu-experience svg').evaluateAll((icons) =>
		icons.map((icon) => ({
			display: getComputedStyle(icon).display,
			flexShrink: getComputedStyle(icon).flexShrink,
			width: icon.getBoundingClientRect().width,
			height: icon.getBoundingClientRect().height,
		})),
	);
	expect(iconStyles.length).toBeGreaterThan(0);
	for (const icon of iconStyles) {
		expect(icon.display).toBe('block');
		expect(icon.flexShrink).toBe('0');
		expect(icon.width).toBeGreaterThan(0);
		expect(icon.height).toBeGreaterThan(0);
	}
});

test('mobile directions links render vector icons instead of font arrows', async ({ browser }) => {
	const context = await browser.newContext({ ...devices['iPhone 13'] });
	const page = await context.newPage();
	await page.goto(siteUrl);

	const mapsLinks = page.locator('a[href="https://maps.app.goo.gl/zsZgfs81S8h9q5bZ8"]');
	await expect(mapsLinks).toHaveCount(6);
	const icons = await mapsLinks.locator('.direction-icon').evaluateAll((nodes) => nodes.map((icon) => ({
		width: icon.getBoundingClientRect().width,
		height: icon.getBoundingClientRect().height,
		paths: icon.querySelectorAll('path').length,
		ariaHidden: icon.getAttribute('aria-hidden'),
	})));
	expect(icons).toHaveLength(5);
	const visibleIcons = icons.filter((icon) => icon.width > 0);
	expect(visibleIcons).toHaveLength(4);
	for (const icon of visibleIcons) {
		expect(icon.width).toBeGreaterThanOrEqual(16);
		expect(icon.height).toBeGreaterThanOrEqual(16);
		expect(icon.paths).toBeGreaterThan(0);
		expect(icon.ariaHidden).toBe('true');
	}
	await context.close();
});

test('mobile hero reserves six rem for the Desayuno descender', async ({ browser }) => {
	const context = await browser.newContext({ ...devices['iPhone 13'] });
	const page = await context.newPage();
	await page.goto(siteUrl);

	const metrics = await page.locator('#hero-title').evaluate((title) => {
		const style = getComputedStyle(title);
		return { fontSize: Number.parseFloat(style.fontSize), lineHeight: Number.parseFloat(style.lineHeight) };
	});
	expect(metrics.lineHeight / metrics.fontSize).toBeGreaterThanOrEqual(0.98);
	const desayuno = page.locator('#hero-title .hero-title-cut__line:nth-child(4)');
	await expect(desayuno).toHaveText('Desayuno.');
	const minHeight = await desayuno.evaluate((line) => Number.parseFloat(getComputedStyle(line).minHeight));
	expect(minHeight).toBeGreaterThanOrEqual(96);
	await expect(desayuno).toHaveCSS('font-style', 'italic');
	await context.close();
});

test('desktop hero reserves seven rem for the Desayuno descender', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto(siteUrl);
	const desayuno = page.locator('#hero-title .hero-title-cut__line:nth-child(4)');
	const minHeight = await desayuno.evaluate((line) => Number.parseFloat(getComputedStyle(line).minHeight));
	expect(minHeight).toBeGreaterThanOrEqual(112);
});

test('the mobile Google rating links to the restaurant reviews listing', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto(siteUrl);
	const ratingLink = page.getByRole('link', { name: /Google.*4\.8.*98.*reseñas/i });
	await expect(ratingLink).toHaveAttribute('href', 'https://maps.app.goo.gl/zsZgfs81S8h9q5bZ8');
	await expect(ratingLink).toHaveAttribute('target', '_blank');
});
