import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const outputDir = path.join(root, 'public', 'images');
await fs.mkdir(outputDir, { recursive: true });

const heroSource = path.join(root, 'source-assets', 'ai-generated', 'casa-del-borrego-hero.png');
for (const width of [960, 1440]) {
	const output = path.join(outputDir, `casa-del-borrego-hero-${width}.webp`);
	await sharp(heroSource)
		.resize({ width, withoutEnlargement: true })
		.webp({ quality: 84, effort: 6, smartSubsample: true })
		.toFile(output);
	const stat = await fs.stat(output);
	console.log(`${path.basename(output)}  ${(stat.size / 1024).toFixed(1)} KB`);
}

// Transparent menu cutouts generated from the matching Rappi product photos.
// Keep them as PNG so isolated dishes retain their transparent edges.
const rappiMenuDir = path.join(root, 'source-assets', 'rappi', 'generated');
const rappiOutputDir = path.join(outputDir, 'menu-rappi');
await fs.mkdir(rappiOutputDir, { recursive: true });
for (let index = 1; index <= 18; index += 1) {
	const filename = `menu-${String(index).padStart(2, '0')}.png`;
	const input = path.join(rappiMenuDir, filename);
	const output = path.join(rappiOutputDir, filename);
	await sharp(input)
		.resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true })
		.png({ compressionLevel: 9, adaptiveFiltering: true, effort: 10 })
		.toFile(output);
	const stat = await fs.stat(output);
	console.log(`${filename}  ${(stat.size / 1024).toFixed(1)} KB PNG`);
}
