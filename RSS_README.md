# RSS Feed Fetcher

This Node.js application fetches and parses articles from the New York Times RSS feed, extracting the title, snippet, and link from each article.

## Features

- ✅ Fetches RSS feed from New York Times Homepage
- ✅ Extracts title, snippet, and link from each article
- ✅ Includes additional metadata (publication date, author)
- ✅ TypeScript support with proper type definitions
- ✅ Error handling and timeout protection
- ✅ User-Agent headers for proper HTTP requests
- ✅ Console output formatting
- ✅ JSON export functionality

## Installation

The required dependencies are already installed:

```bash
npm install rss-parser axios
npm install --save-dev ts-node
```

## Usage

### Running the RSS Fetcher

You can run the RSS fetcher using the provided npm scripts:

```bash
# Run JavaScript version
npm run rss

# Run TypeScript version
npm run rss:ts
```

### Using the RSS Fetcher in Your Code

#### JavaScript

```javascript
const { fetchArticlesFromRSS, displayArticles } = require('./src/lib/rss-fetcher');

// Fetch articles
const articles = await fetchArticlesFromRSS();

// Display articles in console
displayArticles(articles);

// Access individual article data
articles.forEach(article => {
  console.log(`Title: ${article.title}`);
  console.log(`Snippet: ${article.snippet}`);
  console.log(`Link: ${article.link}`);
});
```

#### TypeScript

```typescript
import { fetchArticlesFromRSS, displayArticles, type Article } from './src/lib/rss-fetcher';

// Fetch articles with type safety
const articles: Article[] = await fetchArticlesFromRSS();

// Display articles in console
displayArticles(articles);

// Access individual article data with full type support
articles.forEach((article: Article) => {
  console.log(`Title: ${article.title}`);
  console.log(`Snippet: ${article.snippet}`);
  console.log(`Link: ${article.link}`);
  console.log(`Published: ${article.pubDate}`);
  console.log(`Author: ${article.author}`);
});
```

### Custom RSS Feed URL

You can specify a different RSS feed URL:

```javascript
const articles = await fetchArticlesFromRSS('https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml');
```

## Article Data Structure

Each article object contains the following properties:

```typescript
interface Article {
  id: number;           // Sequential ID
  title: string;        // Article title
  snippet: string;      // Article snippet/description
  link: string;         // Direct link to the article
  pubDate: string;      // Publication date
  author: string;       // Article author
}
```

## Error Handling

The RSS fetcher includes comprehensive error handling:

- Network timeout (10 seconds)
- HTTP error responses
- RSS parsing errors
- Missing or malformed data

## Example Output

```
🚀 Testing RSS Feed Fetcher...

Fetching RSS feed from: https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml
Successfully parsed RSS feed: NYT > Home Page
Found 25 articles

=== New York Times Articles ===

1. Article Title Here
   Snippet: This is a brief description of the article content that provides a summary...
   Link: https://www.nytimes.com/2024/01/01/article-url
   Published: Mon, 01 Jan 2024 10:00:00 GMT
   Author: John Doe

📄 First Article as JSON:
{
  "id": 1,
  "title": "Article Title Here",
  "snippet": "This is a brief description...",
  "link": "https://www.nytimes.com/2024/01/01/article-url",
  "pubDate": "Mon, 01 Jan 2024 10:00:00 GMT",
  "author": "John Doe"
}

📊 Summary:
Total articles fetched: 25
Articles with titles: 25
Articles with snippets: 25
Articles with links: 25
```

## Files

- `src/lib/rss-fetcher.js` - JavaScript version of the RSS fetcher
- `src/lib/rss-fetcher.ts` - TypeScript version with type definitions
- `scripts/test-rss.js` - JavaScript test script
- `scripts/test-rss.ts` - TypeScript test script

## Dependencies

- `rss-parser` - For parsing RSS/XML feeds
- `axios` - For making HTTP requests
- `ts-node` - For running TypeScript files directly (dev dependency) 