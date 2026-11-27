import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const root = fileURLToPath(new URL('.', import.meta.url));
/** A Glassboard checkout, for the tests: they run the cards on its real SDK and server. */
const glassboard = path.resolve(root, process.env.GLASSBOARD_DIR || '../glassboard');

/**
 * Builds the browser part into dist/client.js and dist/style.css. React and the Glassboard SDK
 * are left out: the dashboard shares its own with the plugin. lucide-react is bundled.
 */
export default defineConfig({
    root,
    plugins: [react()],
    resolve: { dedupe: ['react', 'react-dom'] },
    build: {
        outDir: 'dist',
        emptyOutDir: true,
        cssCodeSplit: false,
        lib: {
            entry: 'src/index.jsx',
            formats: ['es'],
            fileName: () => 'client.js',
            cssFileName: 'style',
        },
        rollupOptions: {
            external: ['react', 'react/jsx-runtime', 'react-dom', '@glassboard/sdk'],
        },
    },
    test: {
        environment: 'jsdom',
        setupFiles: ['./vitest.setup.js'],
        globals: true,
        alias: {
            '@glassboard/sdk': path.join(glassboard, 'src/sdk/index.js'),
            'glassboard-server': path.join(glassboard, 'server'),
        },
    },
});
