import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { eveVite } from 'eve/vite'
export default defineConfig({ plugins: [react(), eveVite({ eveRoot: process.env.WORKBENCH_TEST_AGENT === '1' ? './tests/fixture' : '.' })], resolve: { dedupe: ['react', 'react-dom'] }, server: { host: '127.0.0.1', port: 5180, strictPort: true } })
