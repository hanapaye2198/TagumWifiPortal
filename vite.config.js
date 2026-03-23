import path from 'node:path';
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_VITE_DEV_PORT = 5174;

function resolveDevServerOrigin(env) {
    const configuredOrigin = env.VITE_DEV_SERVER_ORIGIN?.trim();
    if (configuredOrigin) {
        return configuredOrigin.replace(/\/+$/, '');
    }

    const configuredPort = env.VITE_DEV_SERVER_PORT?.trim() || String(DEFAULT_VITE_DEV_PORT);
    const appUrl = env.APP_URL?.trim();

    if (appUrl) {
        try {
            const url = new URL(appUrl);
            url.port = configuredPort;
            url.pathname = '';
            url.search = '';
            url.hash = '';

            return url.toString().replace(/\/$/, '');
        } catch {
            // Fall through to localhost when APP_URL is not a valid URL.
        }
    }

    return `http://127.0.0.1:${configuredPort}`;
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const devServerOrigin = resolveDevServerOrigin(env);
    const devServerUrl = new URL(devServerOrigin);
    const devServerPort = Number(env.VITE_DEV_SERVER_PORT || DEFAULT_VITE_DEV_PORT);

    return {
        plugins: [
            laravel({
                input: ['resources/css/app.css', 'resources/js/app.tsx'],
                ssr: 'resources/js/ssr.tsx',
                refresh: true,
            }),
            react(),
            tailwindcss(),
        ],
        server: {
            host: '0.0.0.0',
            port: devServerPort,
            strictPort: true,
            origin: devServerOrigin,
            cors: true,
            hmr: {
                host: devServerUrl.hostname,
                clientPort: devServerUrl.port ? Number(devServerUrl.port) : devServerPort,
                protocol: devServerUrl.protocol === 'https:' ? 'wss' : 'ws',
            },
        },
        resolve: {
            alias: {
                '@': path.resolve(__dirname, 'resources/js'),
            },
        },
        esbuild: {
            jsx: 'automatic',
        },
    };
});
