import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
    plugins: [vue()],
    server: {
        host: '0.0.0.0',
        port: 3000,
        watch: {
            usePolling: true,
            interval: 300
        },
        hmr: {
            port: 3000,
            host: 'localhost'
        }
    },
    // CRUCIAL: Force le rechargement des modules
    optimizeDeps: {
        force: true,
        exclude: ['@/services/*'] // Exclut vos services du cache
    },
    build: {
        rollupOptions: {
            cache: false
        }
    }
})