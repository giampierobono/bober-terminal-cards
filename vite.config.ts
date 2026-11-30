import { readFileSync } from 'node:fs';

import { defineConfig, type Plugin, transformWithEsbuild } from 'vite';

const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { version: string };

/**
 * Vite never minifies whitespace in an ES library build (it keeps the output
 * readable for bundlers that consume it). Our bundle is loaded as-is by Home
 * Assistant, so minify the final chunk fully with esbuild, for the same
 * syntax target as the build. No source maps are emitted.
 */
function minifyBundle(): Plugin {
  let target: string | string[] = 'es2020';
  return {
    name: 'bober-minify-bundle',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      const t = config.build.target;
      if (typeof t === 'string' || Array.isArray(t)) target = t;
    },
    // generateBundle runs after Vite's own esbuild renderChunk, which would
    // otherwise re-print the code with whitespace.
    async generateBundle(_options, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue;
        const out = await transformWithEsbuild(chunk.code, chunk.fileName, {
          minify: true,
          format: 'esm',
          target,
          legalComments: 'eof',
        });
        chunk.code = out.code;
      }
    },
  };
}

export default defineConfig({
  define: { __VERSION__: JSON.stringify(pkg.version) },
  plugins: [minifyBundle()],
  // bober-core is consumed as source and must share the app's single copy of Lit.
  resolve: { dedupe: ['lit', 'lit-html', 'lit-element', '@lit/reactive-element'] },
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: () => 'bober-terminal-cards.js',
    },
    rollupOptions: { output: { inlineDynamicImports: true } },
    minify: true,
  },
});
