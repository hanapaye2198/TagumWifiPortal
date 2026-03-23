import cron from 'node-cron';

import { runScrapePipeline } from './services/scrapeService.js';

/**
 * Single scheduled/manual job with structured logging.
 */
export async function runJob(options = {}) {
    const dryRun = options.dryRun === true;
    const testMode = options.testMode === true;

    console.log('══════════════════════════════════════');
    console.log(`[scraper] job start ${new Date().toISOString()}`);
    console.log(`[scraper] mode: ${dryRun || testMode ? 'dry-run / debug' : 'live'}`);

    try {
        const stats = await runScrapePipeline({ dryRun: dryRun || testMode, testMode });
        console.log(`[scraper] articles collected (after filters): ${stats.scraped}`);
        console.log(`[scraper] sent to API: ${stats.sent}`);
        console.log(`[scraper] duplicate (API 409): ${stats.duplicateApi}`);
        console.log(`[scraper] errors: ${stats.errors}`);
        console.log('[scraper] skipped:', JSON.stringify(stats.skipped));
        console.log(`[scraper] job end ${new Date().toISOString()}`);
        console.log('══════════════════════════════════════');
        return stats;
    } catch (err) {
        console.error('[scraper] job failed:', err.message || err);
        throw err;
    }
}

/**
 * CLI / process entry: --once | --dry-run | long-lived cron
 */
export function runWithCli() {
    const args = process.argv.slice(2);
    const once = args.includes('--once');
    const dryRun = args.includes('--dry-run') || args.includes('--dry');
    const testMode = args.includes('--test') || args.includes('-t');

    if (dryRun || testMode) {
        runJob({ dryRun: true, testMode: true }).catch((e) => {
            console.error(e);
            process.exit(1);
        });
        return;
    }

    if (once) {
        runJob({ dryRun: false, testMode: false }).catch((e) => {
            console.error(e);
            process.exit(1);
        });
        return;
    }

    const schedule = process.env.CRON_SCHEDULE || '*/30 * * * *';
    console.log(`[scraper] cron enabled: ${schedule}`);
    cron.schedule(schedule, () => {
        runJob().catch((e) => console.error('[scraper] cron run error:', e));
    });

    if (process.env.RUN_ON_START !== 'false') {
        runJob().catch((e) => console.error('[scraper] initial run error:', e));
    }
}
