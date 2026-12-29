import { join } from 'node:path'

// By path, so both Turbopack and Webpack can load it.
/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    '@tailwindcss/postcss': {},
    [join(process.cwd(), 'scripts/postcss/flatten-color-mix.cjs')]: {},
  },
}

export default config
