import { isBuiltin } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dts from 'unplugin-dts/vite';
import { defineConfig } from 'vite';

const root = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    dts({
      tsconfigPath: path.resolve(root, 'tsconfig.build.json'),
      bundleTypes: true,
    }),
  ],
  build: {
    outDir: 'dist',
    minify: false,
    lib: {
      entry: {
        index: path.resolve(root, 'src/index.ts'),
        cli: path.resolve(root, 'src/cli/index.ts'),
      },
      formats: ['es'],
      fileName: (_format, entryName) => `${entryName}.js`,
    },
    rolldownOptions: {
      external: (id) => id === 'ts-morph' || isBuiltin(id),
    },
  },
});