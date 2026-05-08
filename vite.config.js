import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';
import { resolve } from 'path';
export default defineConfig({
    plugins: [
        react(),
        tsconfigPaths()
    ],
    server: {
        port: 5173
    },
    clearScreen: false,
    envPrefix: ['VITE_', 'TAURI_'],
    build: {
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html'),
                float: resolve(__dirname, 'float.html'),
            },
        },
    },
});
