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
	await expect(mapsLinks).toHaveCount(5);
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
