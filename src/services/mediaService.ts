import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { env } from '../config/env';

export interface MediaVariant {
  width: number;
  format: 'webp' | 'avif';
  url: string;
}

export async function generateImageVariants(
  filePath: string,
  filename: string
): Promise<{ width?: number; height?: number; variants: MediaVariant[] }> {
  const ext = path.extname(filename).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
    return { variants: [] };
  }

  const baseName = path.basename(filename, ext);
  const uploadRoot = path.resolve(process.cwd(), env.uploadDir);
  const image = sharp(filePath);
  const meta = await image.metadata();

  const widths = [400, 800, 1200].filter((w) => !meta.width || w <= meta.width);
  const targetWidths = widths.length > 0 ? widths : [meta.width || 800];
  const variants: MediaVariant[] = [];

  for (const w of targetWidths) {
    const webpName = `${baseName}-${w}.webp`;
    const avifName = `${baseName}-${w}.avif`;

    await sharp(filePath)
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(path.join(uploadRoot, webpName));

    await sharp(filePath)
      .resize({ width: w, withoutEnlargement: true })
      .avif({ quality: 65 })
      .toFile(path.join(uploadRoot, avifName));

    variants.push(
      { width: w, format: 'webp', url: `/uploads/${webpName}` },
      { width: w, format: 'avif', url: `/uploads/${avifName}` }
    );
  }

  // Ensure original file exists
  if (!fs.existsSync(filePath)) {
    return { width: meta.width, height: meta.height, variants: [] };
  }

  return { width: meta.width, height: meta.height, variants };
}
