import defaults from '@langri-sha/eslint-config'

export default [
  ...defaults,
  { ignores: ['**/.*', '**/dist/', '**/next-env.d.ts', '!.projenrc.ts'] },
  { rules: { 'react/no-unknown-property': ['error', { ignore: ['css'] }] } },
]
