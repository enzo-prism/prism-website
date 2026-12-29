import flattenColorMix from './scripts/postcss/flatten-color-mix.cjs'

/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: [['@tailwindcss/postcss', {}], flattenColorMix()],
}

export default config
