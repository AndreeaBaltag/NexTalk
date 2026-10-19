import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import basicSsl from '@vitejs/plugin-basic-ssl'

import svgr from 'vite-plugin-svgr'

export default defineConfig({
  plugins: [
    react({compiler: true}),
    basicSsl(),
    svgr(),
  ],
  server: {
    watch: {
      ignored: ['**/backend/target/**', '**/target/**', '**/backend/**']
    }
  }
})
