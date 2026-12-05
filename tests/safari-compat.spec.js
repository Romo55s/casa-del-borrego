import { expect, test } from '@playwright/test';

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
