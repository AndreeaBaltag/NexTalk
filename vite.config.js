import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import basicSsl from '@vitejs/plugin-basic-ssl'

import svgr from 'vite-plugin-svgr'

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    basicSsl(),
    svgr(),
  ],
  server: {
    watch: {
      ignored: ['**/backend/target/**', '**/target/**', '**/backend/**']
    }
  }
})
