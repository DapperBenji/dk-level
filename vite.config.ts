import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base './' keeps the build portable, so it works both at
// https://dapperbenji.github.io/<repo>/ and under any other path.
export default defineConfig({
  base: './',
  plugins: [vue()]
})
