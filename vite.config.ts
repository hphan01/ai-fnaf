import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ and converts the built dist/index.html into
      // a classic file://-compatible script bundle so opening dist/index.html
      // directly in a browser works without a local dev server.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        async closeBundle(error?: Error): Promise<void> {
          if (error) {
            return;
          }
          const rootDir = import.meta.dirname;
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          const distHtmlPath = path.resolve(distDir, 'index.html');
          const distJsDir = path.resolve(distDir, 'assets');
          if (!fs.existsSync(distHtmlPath)) {
            return;
          }
          fs.mkdirSync(distJsDir, {recursive: true});

          // Emit a classic IIFE bundle so dist/index.html also runs over file://
          // where browsers block <script type="module" crossorigin>.
          await esbuild.build({
            entryPoints: [path.resolve(rootDir, 'src/main.tsx')],
            bundle: true,
            minify: true,
            format: 'iife',
            target: ['es2019'],
            jsx: 'automatic',
            define: {
              'process.env.NODE_ENV': '"production"',
            },
            plugins: [
              {
                name: 'ignore-css',
                setup(build) {
                  build.onLoad({filter: /\.css$/}, () => ({
                    contents: '',
                    loader: 'js',
                  }));
                },
              },
            ],
            outfile: path.resolve(distJsDir, 'game.iife.js'),
          });

          let html = fs.readFileSync(distHtmlPath, 'utf8');
          html = html
            // Drop dev-only static fallback inside built dist/index.html
            .replace(/<script\s+data-gh-fallback>[\s\S]*?<\/script>\s*/gi, '')
            // Drop module script tags and crossorigin attrs so file:// loads cleanly
            .replace(
              /<script\s+type="module"[^>]*src="[^"]*"[^>]*><\/script>/gi,
              '<script defer src="./assets/game.iife.js"></script>'
            )
            .replace(/<link\s+rel="modulepreload"[^>]*>/gi, '')
            .replace(
              /(<link\s+[^>]*rel="stylesheet"[^>]*?)\s+crossorigin(?:="[^"]*")?/gi,
              '$1'
            );
          fs.writeFileSync(distHtmlPath, html, 'utf8');
          fs.writeFileSync(path.resolve(distDir, '.nojekyll'), '', 'utf8');

          // Mirror just the small compiled JS & CSS into public/bundle/ so root
          // index.html (on GitHub Pages) and play.html (locally) can load it
          // without duplicating the 25MB of images.
          const bundleDir = path.resolve(rootDir, 'public/bundle');
          fs.mkdirSync(bundleDir, {recursive: true});
          fs.copyFileSync(
            path.resolve(distJsDir, 'game.iife.js'),
            path.resolve(bundleDir, 'game.js')
          );
          const cssFile = fs
            .readdirSync(distJsDir)
            .find((name) => name.endsWith('.css'));
          if (cssFile) {
            fs.copyFileSync(
              path.resolve(distJsDir, cssFile),
              path.resolve(bundleDir, 'game.css')
            );
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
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
