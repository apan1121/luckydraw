import { fileURLToPath, URL } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({
    base: './',
    plugins: [vue()],
    resolve: {
        alias: {
            components: fileURLToPath(new URL('./src/js/components', import.meta.url)),
            lib: fileURLToPath(new URL('./src/js/lib', import.meta.url)),
            vendor: fileURLToPath(new URL('./src/js/vendor', import.meta.url)),
        },
    },
});
