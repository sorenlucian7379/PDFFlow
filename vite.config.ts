import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          // Adapt robots.txt and sitemap.xml URL automatically when built on GitHub Actions or custom SITE_URL
          const defaultOrigin =
            'https://ais-pre-hrv77blrqv5bsezcp2izpc-878276010101.asia-southeast1.run.app';
          let siteBaseUrl = process.env.SITE_URL?.replace(/\/+$/, '');
          if (!siteBaseUrl && process.env.GITHUB_REPOSITORY) {
            const [owner, repo] = process.env.GITHUB_REPOSITORY.split('/');
            if (owner && repo) {
              siteBaseUrl =
                repo.toLowerCase() === `${owner.toLowerCase()}.github.io`
                  ? `https://${owner}.github.io`
                  : `https://${owner}.github.io/${repo}`;
            }
          }
          if (siteBaseUrl && fs.existsSync(distDir)) {
            for (const file of ['robots.txt', 'sitemap.xml']) {
              const target = path.join(distDir, file);
              if (fs.existsSync(target)) {
                const content = fs.readFileSync(target, 'utf8');
                fs.writeFileSync(
                  target,
                  content.replaceAll(defaultOrigin, siteBaseUrl),
                  'utf8'
                );
              }
            }
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
