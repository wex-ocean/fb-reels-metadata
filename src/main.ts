import { Actor } from 'apify';
import { PlaywrightCrawler, ProxyConfiguration } from 'crawlee';
import { router } from './routes.js';
import { config } from './config.js';

interface Input {
    startUrls: { url: string }[];
    maxReels?: number;
    proxyConfiguration?: any;
    maxConcurrency?: number;
}

await Actor.init();

const input = await Actor.getInput<Input>();
if (!input) throw new Error('Input is missing!');

const {
    startUrls,
    maxReels = 20,
    proxyConfiguration: proxyConfigOptions,
    maxConcurrency = 1,
} = input;

config.maxReels = maxReels;

const proxyConfiguration = new ProxyConfiguration(proxyConfigOptions);

const crawler = new PlaywrightCrawler({
    proxyConfiguration,
    maxConcurrency,
    requestHandler: router,
    // Pass custom data to the context so routes can access inputs
    // but Crawlee's requestHandler doesn't directly take 'context' addons easily without plumbing.
    // However, we can use the 'userData' property of requests if we want specific limits per request,
    // or just rely on global scope defaults / environment variables.
    // For simplicity in this structure, we'll keep maxReels hardcoded in routes or passed via global/closure if needed.
    // Better pattern: use a factory function or class for routes if they need config.
    // For this MVP, let's keep it simple.
});

// Run the crawler
await crawler.run(startUrls);

await Actor.exit();
