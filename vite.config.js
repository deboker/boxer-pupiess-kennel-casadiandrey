import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import artworkAssetsPlugin from './scripts/artwork-assets-plugin.js'
import seoPlugin from './scripts/seo-plugin.js'

export default defineConfig({
  plugins: [react(), artworkAssetsPlugin(), seoPlugin()],
})
