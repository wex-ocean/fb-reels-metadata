# Facebook Reels Metadata Scraper

🚀 **Win the content game with data-driven insights.**

This Apify Actor robustly scrapes public **Facebook Reels metadata** from any Facebook Page or Profile. It is designed for creators, marketers, and analysts who need to track trends, monitor competitors, and analyze engagement metrics.

## ✨ Features

- **Deep Metadata Extraction**: Retrieves video URL, caption, publish timestamp, view count, like count, comment count, share count, and duration.
- **Infinite Scroll Support**: Automatically scrolls through the "Reels" tab to collect as many reels as requested.
- **Stealth & Robustness**: Built with **Crawlee** and **Playwright** to mimic real user behavior and handle dynamic content loading.
- **Proxy Support**: Fully integrated with Apify Proxy (Residential proxies recommended for best results).
- **Concurrency**: Optimized for speed with configurable concurrency.

## 🎯 Use Cases

- **Competitor Analysis**: See which reels are performing best for your competitors.
- **Trend Tracking**: Identify trending audio, hashtags, and content formats.
- **Viral Content Research**: Find high-engagement reels to model your content after.
- **Brand Monitoring**: Track engagement on your own or partner pages.

## 📋 Input

| Field | Type | Description | Default |
|-------|------|-------------|---------|
| `startUrls` | Array | List of Facebook Page/Profile URLs (e.g., `https://www.facebook.com/MrBeast/`). | Required |
| `maxReels` | Integer | Maximum number of reels to scrape per page. Set to `0` for no limit. | `20` |
| `proxyConfiguration` | Object | Proxy settings. **Residential proxies are strongly recommended** to avoid blocks. | Residential |

## 📦 Output

The actor stores results in the Apify Dataset in JSON format.

### Example JSON
```json
{
  "url": "https://www.facebook.com/MrBeast/reel/123456789",
  "creatorName": "MrBeast",
  "description": "I gave away a private island! 🏝️ #challenge",
  "timestamp": "2023-10-27T14:30:00.000Z",
  "stats": {
    "likes": 500000,
    "comments": 12000,
    "shares": 5000,
    "plays": 2500000
  },
  "duration": "59s",
  "scrapedAt": "2023-10-28T10:00:00.000Z"
}
```

## 🛠️ Usage

### Local Development
1. Install dependencies: `npm install`
2. Run the actor: `apify start`

### Apify Platform
1. Deploy to Apify: `apify push`
2. Run via the console or API.

## ⚠️ Important Note
Facebook is aggressive with anti-scraping. If you see empty results or errors:
- **Enable Residential Proxies**. Datacenter proxies are easily detected.
- Reduce `maxConcurrency` to mimic human browsing speed.
- Ensure the target Page is **Public**.

## License
Apache-2.0
