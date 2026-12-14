import { defineConfig } from 'vite';

// Fonts of the first screen (the opening title and its text): preloaded so they arrive
// with the CSS instead of after it.
const PRELOAD_FONTS = [/archivo-latin-700-normal-[\w-]+\.woff2$/, /inter-latin-400-normal-[\w-]+\.woff2$/];

/** Adds <link rel="preload"> for the hashed font files of the build. */
function preloadFonts() {
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const files = Object.keys(bundle ?? {}).filter((file) => PRELOAD_FONTS.some((pattern) => pattern.test(file)));
        return files.map((file) => ({
          tag: 'link',
          attrs: { rel: 'preload', href: `/${file}`, as: 'font', type: 'font/woff2', crossorigin: '' },
          injectTo: 'head',
        }));
      },
    },
  };
}

export default defineConfig({
  plugins: [preloadFonts()],
  build: {
    target: 'es2022',
    // three.js is its own chunk, loaded after the page content (see src/main.js).
    chunkSizeWarningLimit: 650,
  },
});
