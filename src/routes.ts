import { createPlaywrightRouter, Dataset } from 'crawlee';
import { parseAbbreviatedNumber, sleep } from './utils.js';
import { config } from './config.js';

export const router = createPlaywrightRouter();

router.addDefaultHandler(async ({ enqueueLinks, log, request }) => {
    log.info(`Processing ${request.url}`);
    const url = new URL(request.url);
    if (!url.pathname.includes('/reels')) {
        const reelsUrl = `${url.origin}${url.pathname.replace(/\/$/, '')}/reels`;
        log.info(`Enqueuing Reels tab: ${reelsUrl}`);
        await enqueueLinks({
            urls: [reelsUrl],
            label: 'REELS_LIST',
        });
    } else {
        if (request.label !== 'REELS_LIST') {
            await enqueueLinks({
                urls: [request.url],
                label: 'REELS_LIST',
            });
        }
    }
});

router.addHandler('REELS_LIST', async ({ page, log, enqueueLinks, request }) => {
    log.info(`Scanning Reels list: ${request.url}`);

    await page.waitForSelector('div[role="main"]', { timeout: 15000 }).catch(() => log.warning('Main content missing'));

    let collectedCount = 0;
    const maxReels = config.maxReels;
    let noNewCount = 0;
    const enrolledUrls = new Set<string>();

    while (collectedCount < maxReels && noNewCount < 5) {
        // Find all reel links
        const links = await page.locator('a[href*="/reel/"]').all();
        let newFound = 0;

        for (const link of links) {
            if (collectedCount >= maxReels) break;
            const href = await link.getAttribute('href');
            if (href) {
                const absoluteUrl = new URL(href, request.url).href.split('?')[0];
                if (!enrolledUrls.has(absoluteUrl)) {
                    enrolledUrls.add(absoluteUrl);
                    collectedCount++;
                    newFound++;

                    log.info(`Enqueuing reel: ${absoluteUrl}`);
                    await enqueueLinks({
                        urls: [absoluteUrl],
                        label: 'REEL_DETAIL',
                    });
                }
            }
        }

        if (newFound === 0) {
            noNewCount++;
            await page.mouse.wheel(0, 500);
            await sleep(1000);
        } else {
            noNewCount = 0;
            await page.mouse.wheel(0, 1000);
            await sleep(1500);
        }
    }
});

router.addHandler('REEL_DETAIL', async ({ page, log, request }) => {
    log.info(`Parsing Reel: ${request.url}`);

    // Attempt to close login dialogs that might appear on direct link visit
    try {
        const closeBtn = page.getByRole('button', { name: /close|not now/i }).first();
        if (await closeBtn.isVisible()) await closeBtn.click();
    } catch (e) { }

    // Wait for critical element
    await page.waitForSelector('video', { timeout: 10000 }).catch(() => log.warning('Video element not found'));

    // Extract Data
    // These selectors are hypothetical and need adjustment based on real DOM
    const description = await page.locator('div[data-ad-preview="message"]').innerText().catch(() => '');
    const creatorName = await page.locator('h2, h3').first().innerText().catch(() => '');

    // Likes, Comments often reside in a side bar or overlay
    // Text search might be safer than obscure classes
    const likesText = await page.getByRole('button', { name: /like/i }).innerText().catch(() => '');
    const commentsText = await page.getByRole('button', { name: /comment/i }).innerText().catch(() => '');
    const sharesText = await page.getByRole('button', { name: /share/i }).innerText().catch(() => '');
    const playsText = await page.getByText(/play|view/i).first().innerText().catch(() => '');

    const duration = await page.locator('video').getAttribute('duration').catch(() => null); // unlikely to be attr, usually propery

    // Get timestamp from <time> tag if present
    const timestamp = await page.locator('time').getAttribute('datetime').catch(() => new Date().toISOString());

    await Dataset.pushData({
        url: request.url,
        creatorName,
        description,
        timestamp,
        stats: {
            likes: parseAbbreviatedNumber(likesText),
            comments: parseAbbreviatedNumber(commentsText),
            shares: parseAbbreviatedNumber(sharesText),
            plays: parseAbbreviatedNumber(playsText),
        },
        duration,
        scrapedAt: new Date().toISOString(),
    });
});
