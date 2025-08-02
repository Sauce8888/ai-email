# RSS Configuration

This document explains how to manage RSS feed URLs in the AI Email application.

## Centralized RSS Management

All RSS feed URLs are now centrally managed in `src/lib/rss-config.ts`. This provides:

- ✅ **Easy Management**: Add, remove, or modify RSS feeds in one place
- ✅ **Categorization**: Organize feeds by category (News, Technology, Science, Business)
- ✅ **Metadata**: Each feed includes name, description, and language
- ✅ **Type Safety**: Full TypeScript support with interfaces
- ✅ **API Access**: RESTful API endpoint for frontend consumption

## Adding New RSS Feeds

To add a new RSS feed, edit `src/lib/rss-config.ts` and add a new entry to the `RSS_FEEDS` array:

```typescript
{
  name: "Your Feed Name",
  url: "https://example.com/feed.xml",
  category: "Technology", // Choose from: News, Technology, Science, Business
  description: "Brief description of the feed content",
  language: "en" // Language code (en, es, fr, etc.)
}
```

## Available Categories

- **News**: General news sources (CNN, NYT, BBC, Reuters, Time, Washington Post, Vox, HuffPost, Yahoo)
- **Technology**: Tech-focused sources (TechCrunch, Wired, NYT Tech, Mashable, Gizmodo, The Verge, Ars Technica)
- **Business**: Business and financial news (Fortune, HBR, Business Insider, Entrepreneur, Economist, McKinsey)
- **Politics**: Political news and analysis (CNN Politics, HuffPost Politics, Politico, The Nation, MSNBC)
- **Sports**: Sports news and updates (BBC Sport, ESPN, Yahoo Sports, CBS Sports)
- **Science**: Scientific research and discoveries (Nature, Science Magazine)

## API Endpoint

The RSS feeds are available via API at `/api/rss-feeds`:

### Get All Feeds
```bash
GET /api/rss-feeds
```

### Get Feeds by Category
```bash
GET /api/rss-feeds?category=Technology
```

### Response Format
```json
{
  "success": true,
  "feeds": [
    {
      "name": "TechCrunch",
      "url": "https://techcrunch.com/feed/",
      "category": "Technology",
      "description": "Latest technology news and startup information",
      "language": "en"
    }
  ],
  "categories": ["All", "News", "Technology", "Science", "Business"],
  "totalFeeds": 15,
  "totalCategories": 4
}
```

## Frontend Integration

The articles page (`/articles`) now uses this configuration:

1. **Category Filtering**: Users can filter feeds by category
2. **Visual Selection**: Feed buttons show name and category
3. **Dynamic Loading**: Feeds are loaded from the centralized config

## Utility Functions

The RSS config provides several utility functions:

```typescript
import { 
  getFeedsByCategory, 
  getCategories, 
  getDefaultRssUrl,
  getAllRssUrls,
  findFeedByUrl,
  getFeedsByLanguage 
} from '@/lib/rss-config';

// Get all technology feeds
const techFeeds = getFeedsByCategory('Technology');

// Get all available categories
const categories = getCategories();

// Get default RSS URL
const defaultUrl = getDefaultRssUrl();

// Find feed by URL
const feed = findFeedByUrl('https://example.com/feed.xml');
```

## Current RSS Feeds

### News Sources (9 feeds)
- CNN – Top Stories
- NYTimes – Homepage
- BBC News – World
- Reuters – Top Stories
- Time Magazine – Top Stories
- Washington Post – Politics
- Vox – All
- Huffington Post
- Yahoo News

### Technology Sources (7 feeds)
- TechCrunch
- Wired
- NYTimes – Technology
- Mashable
- Gizmodo
- The Verge
- Ars Technica

### Business Sources (6 feeds)
- Fortune
- Harvard Business Review
- Business Insider
- Entrepreneur
- Economist – Latest
- McKinsey

### Politics Sources (5 feeds)
- CNN Politics
- HuffPost Politics
- Politico
- The Nation
- MSNBC

### Sports Sources (4 feeds)
- BBC Sport
- ESPN – Top Headlines
- Yahoo Sports
- CBS Sports

### Science Sources (2 feeds)
- Nature
- Science Magazine

**Total: 33 RSS feeds across 6 categories**

## Best Practices

1. **Test Feeds**: Always test RSS URLs before adding them
2. **Categorize Properly**: Use appropriate categories for easy filtering
3. **Provide Descriptions**: Clear descriptions help users understand content
4. **Check Language**: Specify correct language codes for international feeds
5. **Regular Updates**: Periodically check if feeds are still active

## Troubleshooting

If a feed stops working:

1. Check if the RSS URL is still valid
2. Verify the feed format hasn't changed
3. Test the URL in a browser or RSS reader
4. Remove or update the feed in the configuration

## Future Enhancements

Potential improvements to consider:

- Feed validation on startup
- Automatic feed health monitoring
- User-customizable feed lists
- Feed popularity tracking
- Multi-language support expansion 