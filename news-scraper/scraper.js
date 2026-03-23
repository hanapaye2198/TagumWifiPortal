#!/usr/bin/env node
/**
 * Smart WiFi — News scraper microservice entrypoint.
 * @see README or package.json scripts
 */
import 'dotenv/config';

import { runWithCli } from './src/runner.js';

runWithCli();
