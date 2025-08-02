# Article Embeddings with OpenAI

This project now includes functionality to generate embeddings for RSS articles using OpenAI's `text-embedding-ada-002` model.

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Set Environment Variables**
   Create a `.env.local` file in the root directory with:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ```
   
   Get your API key from: https://platform.openai.com/api-keys

## Usage

### Command Line

**Test with real embeddings (requires API key):**
```bash
npm run embeddings
```

**Test with mock embeddings (no API key required):**
```bash
npm run embeddings:mock
```

**Real embeddings will:**
1. Fetch articles from the New York Times RSS feed
2. Combine each article's title and snippet into a single text string
3. Send all articles as a batch to OpenAI's text-embedding-ada-002 API
4. Return articles with their embeddings
5. Display the results in the console

**Mock embeddings will:**
1. Fetch articles from the New York Times RSS feed
2. Generate mock 1536-dimensional embeddings (same dimensions as text-embedding-ada-002)
3. Display articles with mock embeddings
4. Show the JSON structure for reference

### API Endpoints

#### GET `/api/embeddings`
Fetches articles from RSS feed and returns them with embeddings.

**Query Parameters:**
- `rssUrl` (optional): Custom RSS feed URL (defaults to NYT)

**Example:**
```bash
curl "http://localhost:3000/api/embeddings?rssUrl=https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml"
```

#### POST `/api/embeddings`
Processes articles and returns them with embeddings.

**Request Body:**
```json
{
  "articles": [
    {
      "title": "Article Title",
      "snippet": "Article snippet...",
      "link": "https://example.com",
      "pubDate": "2024-01-01",
      "author": "Author Name"
    }
  ]
}
```

Or provide an RSS URL:
```json
{
  "rssUrl": "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml"
}
```

## How It Works

1. **Text Combination**: Each article's title and snippet are combined into a single text string with a newline separator.

2. **Batch Processing**: All article texts are sent as a single batch request to OpenAI's API for efficiency.

3. **Embedding Generation**: OpenAI's `text-embedding-ada-002` model generates 1536-dimensional embeddings for each article.

4. **Response Format**: Articles are returned with their original data plus the embedding array.

## Response Format

```json
{
  "success": true,
  "count": 20,
  "articles": [
    {
      "id": 1,
      "title": "Article Title",
      "snippet": "Article snippet...",
      "link": "https://example.com",
      "pubDate": "2024-01-01",
      "author": "Author Name",
      "embedding": [0.123, -0.456, 0.789, ...]
    }
  ]
}
```

## Error Handling

The system includes comprehensive error handling for:
- Missing OpenAI API key
- Network errors
- Invalid RSS feeds
- API rate limits
- Malformed responses

## Files

- `src/lib/embeddings.ts` - Core embedding functionality
- `scripts/test-embeddings.ts` - Command line test script
- `src/app/api/embeddings/route.ts` - API endpoints
- `src/lib/rss-fetcher.ts` - RSS fetching functionality (existing) 