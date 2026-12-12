import { defineConfig } from 'tsup'

export default defineConfig({
  entry: { index: 'src/index.tsx' },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  target: 'es2020',
  // Framework runtimes, AG Grid and the floating-ui runtime are provided by the
  // consumer (peer/regular deps). The floating-ui React binding is intentionally
  // NOT listed in package.json dependencies, so tsup bundles it into the entry.
  external: [
    'react',
    'react/jsx-runtime',
    'react-dom',
    'react-dom/client',
    'ag-grid-community',
    'ag-grid-react',
    '@floating-ui/core',
    '@floating-ui/dom',
  ],
  outExtension({ format }) {
    return { js: format === 'cjs' ? '.cjs' : '.js' }
  },
})
