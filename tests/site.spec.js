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

test('desktop directions link only shows its full label', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openSite(page);
	await expect(page.locator('.nav-cta-short')).toBeHidden();
});

test('primary navigation gets a clay underline on hover', async ({ page }) => {
	await openSite(page);
	const menuLink = page.getByRole('link', { name: 'Menú', exact: true });
	const underlineScale = () => menuLink.evaluate((element) => new DOMMatrixReadOnly(getComputedStyle(element, '::after').transform).a);
	expect(await underlineScale()).toBe(0);
	await menuLink.hover();
	await expect.poll(underlineScale).toBe(1);
});

test('menu category filters and add-to-order feedback work', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await openSite(page);
	await page.waitForTimeout(500);
	await page.getByRole('button', { name: 'Antojitos' }).click();
	await expect(page.locator('.dish-card')).toHaveCount(6);
	await expect(page.locator('.dish-card').first()).toHaveClass(/is-revealed/);
	await page.getByRole('button', { name: /Agregar .* al pedido/ }).first().click();
	await expect(page.locator('.cart-badge')).toHaveText('1');
});

test('order review prints a receipt before opening the WhatsApp draft', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.addInitScript(() => {
		window.open = (url) => {
			document.documentElement.dataset.whatsappUrl = String(url);
			return null;
		};
	});
	await openSite(page);
	await page.waitForTimeout(500);
	await page.getByRole('button', { name: 'Agregar Taco Chico al pedido' }).click();
	await expect(page.locator('.cart-badge')).toHaveText('1');
	await page.getByRole('button', { name: 'Revisar pedido' }).click();
	const dialog = page.getByRole('dialog', { name: 'Revisa tu pedido' });
	await expect(dialog).toBeVisible();
	await expect(dialog.getByRole('img', { name: /CASA DEL BORREGO.*Taco Chico.*39/ })).toBeVisible();
	const confirmButton = dialog.locator('.review-confirm-button');
	await expect(confirmButton).toBeDisabled();
	await expect(confirmButton).toHaveText('Escribe tu nombre');
	await expect(confirmButton).toBeDisabled();
	const customerName = dialog.getByRole('textbox', { name: 'Tu nombre' });
	await expect(customerName).toHaveAttribute('required', '');
	await expect(confirmButton).toBeDisabled();
	await customerName.fill('   ');
	await expect(confirmButton).toBeDisabled();
	await customerName.fill('María López');
	await expect(confirmButton).toBeEnabled();
	await dialog.getByRole('button', { name: 'Seguir editando' }).click();
	await expect(dialog).not.toBeVisible();
	await expect(page.locator('.cart-badge')).toHaveText('1');
	await page.getByRole('button', { name: 'Revisar pedido' }).click();
	await page.getByRole('button', { name: 'Confirmar pedido' }).click();
	await expect(page.locator('.cart-status')).toContainText('Revisa tu pedido en WhatsApp');
	const draft = await page.evaluate(() => {
		const url = new URL(document.documentElement.dataset.whatsappUrl ?? 'https://invalid.test');
		return { host: url.host, number: url.pathname.slice(1), message: url.searchParams.get('text') };
	});
	expect(draft).toEqual({
		host: 'wa.me',
		number: '524491289716',
		message: expect.stringContaining('Taco Chico'),
	});
	expect(draft.message).toContain('Nombre: María López');
	expect(draft.message).toContain('Total: $39.00');
});

test('receipt review can close from its X button without discarding the order', async ({ page }) => {
	await openSite(page);
	await page.getByRole('button', { name: 'Agregar Taco Chico al pedido' }).click();
	await page.getByRole('button', { name: 'Revisar pedido' }).click();

	const dialog = page.getByRole('dialog', { name: 'Revisa tu pedido' });
	await expect(dialog).toBeVisible();
	await dialog.getByRole('button', { name: 'Cerrar revisión del pedido' }).click();
	await expect(dialog).not.toBeVisible();
	await expect(page.locator('.cart-badge')).toHaveText('1');
});

test('order receipt can be confirmed when reduced motion is enabled', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await openSite(page);
	await page.waitForTimeout(500);
	for (let i = 0; i < 6; i += 1) await page.locator('.dish-image-button').nth(i).click();
	await expect(page.locator('.cart-badge')).toHaveText('6');
	await page.getByRole('button', { name: 'Revisar pedido' }).click();
	const dialog = page.getByRole('dialog', { name: 'Revisa tu pedido' });
	await expect(dialog.getByRole('img', { name: /CASA DEL BORREGO.*Taco Chico.*1,931/ })).toBeVisible();
	await expect(dialog.locator('.review-confirm-button')).toHaveText('Escribe tu nombre');
	await dialog.getByRole('textbox', { name: 'Tu nombre' }).fill('Alex');
	await expect(dialog.locator('.review-confirm-button')).toBeEnabled();
	await expect(dialog.locator('.receipt-paper > div')).toBeVisible();
	await expect(dialog.locator('.receipt-paper > div')).toContainText('Taco Chico');
});

test('order receipt paper stays clean and readable', async ({ page }) => {
	await openSite(page);
	await page.waitForTimeout(500);
	await page.getByRole('button', { name: 'Agregar Taco Chico al pedido' }).click();
	await expect(page.locator('.cart-badge')).toHaveText('1');
	await page.getByRole('button', { name: 'Revisar pedido' }).click();
	const paper = page.locator('.order-review-dialog .receipt-paper');
	await expect(paper).toHaveCount(1);
	await expect(paper).toBeVisible();
	const surface = await paper.evaluate((element) => ({
		color: getComputedStyle(element).backgroundColor,
		image: getComputedStyle(element).backgroundImage,
	}));
	expect(surface.color).toBe('rgb(255, 253, 248)');
	expect(surface.image).not.toContain('url(');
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

test('hero headline uses Fancy cut reveal and keeps its heading text', async ({ page }) => {
	await openSite(page);
	const title = page.locator('#hero-title');
	await expect(title).toHaveAccessibleName('Birria. Consomé. Desayuno.');
	await expect(title.locator('.hero-title-cut')).toHaveCount(1);
	await expect(title.locator('.hero-title-cut__line')).toHaveCount(3);
});

test('the rejected Tile Reveal is removed from the page', async ({ page }) => {
	await openSite(page);
	await expect(page.locator('.product-tile-reveal')).toHaveCount(0);
	await expect(page.getByRole('heading', { name: 'Sabores de la casa' })).toHaveCount(0);
});

test('menu title uses Fancy cut reveal when it enters the viewport', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 600 });
	await openSite(page);
	const title = page.locator('#menu-title');
	await expect(title.locator('.menu-title-cut')).toHaveCount(1);
	await title.scrollIntoViewIfNeeded();
	await page.waitForTimeout(120);
	const animatedLine = title.locator('.vertical-cut-reveal__letter').nth(1);
	const earlyTop = await animatedLine.evaluate((element) => element.getBoundingClientRect().top);
	await page.waitForTimeout(650);
	const settledTop = await animatedLine.evaluate((element) => element.getBoundingClientRect().top);
	expect(Math.abs(earlyTop - settledTop)).toBeGreaterThan(1);
	await expect(title).toHaveText(/Algo rico.*para empezar/);
	await expect(title).toHaveAccessibleName('Algo rico para empezar.');
});

test('menu cards reveal when they scroll into view', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await openSite(page);
	const firstCard = page.locator('.dish-card').first();
	await firstCard.scrollIntoViewIfNeeded();
	await expect(firstCard).toHaveClass(/is-revealed/);
});

test('visit details reveal while reduced motion keeps content fully visible', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.setViewportSize({ width: 390, height: 844 });
	await openSite(page);
	await page.locator('#menu-title').scrollIntoViewIfNeeded();
	await expect(page.locator('#menu-title .menu-title-cut')).toBeVisible();
	await expect(page.locator('#menu-title .vertical-cut-reveal__letter').first()).toHaveCSS('transform', 'none');
	await expect(page.locator('#hero-title .hero-title-cut')).toBeVisible();
	await expect(page.locator('#hero-title .vertical-cut-reveal__letter').first()).toHaveCSS('transform', 'none');
	const firstCard = page.locator('.dish-card').first();
	await firstCard.scrollIntoViewIfNeeded();
	await expect(firstCard).toHaveCSS('opacity', '1');
	await expect(firstCard).not.toHaveClass(/scroll-reveal-target/);
	await page.locator('#visit-title').scrollIntoViewIfNeeded();
	await expect(page.locator('.visit-copy')).toBeVisible();
	await expect(page.locator('.visit-details')).toBeVisible();
});

test('visit details reveal when their section enters the viewport', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 900 });
	await openSite(page);
	await page.locator('#visit-title').scrollIntoViewIfNeeded();
	await expect(page.locator('.visit-copy')).toHaveClass(/is-revealed/);
	await expect(page.locator('.visit-details')).toHaveClass(/is-revealed/);
});

test('the page does not include the rejected circular food reveal', async ({ page }) => {
	await openSite(page);
	await expect(page.locator('#scroll-story')).toHaveCount(0);
});
