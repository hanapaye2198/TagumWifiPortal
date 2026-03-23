/**
 * PM2: cd news-scraper && pm2 start ecosystem.config.cjs
 * Logs: pm2 logs tagumwifi-news-scraper
 */
module.exports = {
    apps: [
        {
            name: 'tagumwifi-news-scraper',
            script: 'scraper.js',
            cwd: __dirname,
            interpreter: 'node',
            instances: 1,
            autorestart: true,
            max_restarts: 20,
            min_uptime: '10s',
            env: {
                NODE_ENV: 'production',
            },
            error_file: './logs/pm2-error.log',
            out_file: './logs/pm2-out.log',
            merge_logs: true,
            time: true,
        },
    ],
};
