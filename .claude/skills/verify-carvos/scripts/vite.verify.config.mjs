// The app's own config with a separate cache, so this server never rewrites the cache of the user's `npm run dev`.
import { mergeConfig } from 'vite'
import base from '../../../../vite.config.ts'

export default mergeConfig(base, { cacheDir: '.verify/vite-cache' })
