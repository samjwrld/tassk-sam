import path from 'path';
import fs from 'fs/promises';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import {
  collectSiteImageFiles,
  compressImageLosslessFast,
} from './server/losslessImages';

function tasskLosslessImagesBuildPlugin(): Plugin {
  let outDir = 'dist';

  return {
    name: 'tassk-lossless-images-build',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir || 'dist';
    },
    async closeBundle() {
      const publicImagesDir = path.resolve(process.cwd(), 'public', 'images');
      const distDir = path.resolve(process.cwd(), outDir);
      const distImagesDir = path.join(distDir, 'images');

      const files = await collectSiteImageFiles(publicImagesDir);
      const manifestImages: string[] = [];
      const byCode: Record<string, string> = {};

      if (files.length > 0) {
        await fs.mkdir(distImagesDir, { recursive: true });
      }

      for (const file of files) {
        const parsed = path.parse(file.filePath);
        const origExt = parsed.ext.toLowerCase();

        // Compress losslessly at build time so static hosts (e.g. tassk.co.in) serve fast pre-compressed files
        const { buffer, contentType } = await compressImageLosslessFast(
          file.filePath,
          'image/webp,image/png,image/jpeg,*/*'
        );

        let targetExt = origExt;
        if (contentType === 'image/webp') targetExt = '.webp';
        else if (contentType === 'image/png') targetExt = '.png';
        else if (contentType === 'image/jpeg') targetExt = '.jpg';

        const outFileName = `${parsed.name}${targetExt}`;
        const outPath = path.join(distImagesDir, outFileName);
        await fs.writeFile(outPath, buffer);

        // If build output switched format (e.g. PNG -> lossless WebP), remove the larger copied original in dist/images
        if (targetExt !== origExt) {
          const copiedOriginal = path.join(distImagesDir, `${parsed.name}${origExt}`);
          await fs.unlink(copiedOriginal).catch(() => {});
        }

        const publicUrl = `/images/${outFileName}`;
        manifestImages.push(publicUrl);
        byCode[file.code] = publicUrl;
      }

      // Emit static manifest so static hosting discovers & preloads every real image in 1 fast request with zero 404s
      await fs.mkdir(distDir, { recursive: true });
      await fs.writeFile(
        path.join(distDir, 'images-manifest.json'),
        JSON.stringify({ images: manifestImages, byCode })
      );
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react(), tasskLosslessImagesBuildPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
  };
});
