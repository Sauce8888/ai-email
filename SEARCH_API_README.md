# Search API Documentation

## Overview

The Search API provides semantic search functionality for cached articles using OpenAI embeddings and cosine similarity. It allows users to search through all cached articles by querying with natural language and receiving the most relevant results.

## Endpoint

`/api/search`

## Methods

### GET Request

Search using query parameters.

**URL Parameters:**
- `q` (required): The search query string
- `topK` (optional): Number of top results to return (default: 5)

**Example:**
```
GET /api/search?q=technology&topK=3
```

### POST Request

Search using JSON body.

**Request Body:**
```json
{
  "query": "technology",
  "topK": 3
}
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/search \
  -H "Content-Type: application/json" \
  -d '{"query": "technology", "topK": 3}'
```

## Response Format

### Success Response

```json
{
  "success": true,
  "query": "technology",
  "results": [
    {
      "title": "Article Title",
      "snippet": "Article snippet or description...",
      "link": "https://example.com/article",
      "similarity": 0.85,
      "source": "rss_nytimes_com"
    }
  ],
  "totalResults": 3,
  "cacheStats": {
    "totalEntries": 150,
    "lastUpdated": "2024-01-15T10:30:00.000Z"
  }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Query parameter 'q' is required"
}
```

## How It Works

1. **Query Embedding**: The user's query is converted to an embedding vector using OpenAI's `text-embedding-ada-002` model
2. **Similarity Calculation**: Cosine similarity is calculated between the query embedding and all cached article embeddings
3. **Ranking**: Articles are ranked by similarity score (highest first)
4. **Results**: Top K most similar articles are returned with their metadata

## Prerequisites

Before using the search API, you need to:

1. **Cache Articles**: First fetch and cache articles using the `/api/embeddings` endpoint
2. **OpenAI API Key**: Ensure `OPENAI_API_KEY` is set in your `.env.local` file

## Example Usage

### Step 1: Cache Articles
```bash
# Fetch and cache articles from RSS feed
curl "http://localhost:3000/api/embeddings?rssUrl=https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml"
```

### Step 2: Search Articles
```bash
# Search for technology-related articles
curl "http://localhost:3000/api/search?q=artificial intelligence&topK=5"
```

## Testing

Use the provided test scripts to verify the API functionality:

```bash
# JavaScript version
node scripts/test-search.js

# TypeScript version
npx ts-node scripts/test-search.ts
```

## Performance Notes

- **Caching**: The API uses cached embeddings to avoid repeated OpenAI API calls
- **Similarity Calculation**: Cosine similarity is calculated in-memory for all cached articles
- **Scalability**: For large numbers of articles, consider implementing pagination or database storage

## Error Handling

The API handles various error scenarios:

- Missing query parameter
- Invalid OpenAI API key
- Network errors
- Empty cache (no articles found)

## Cache Structure

The search API reads from the same cache used by the embeddings API:

```
.cache/embeddings/
├── rss_nytimes_com_embeddings.json
├── rss_techcrunch_com_embeddings.json
└── ...
```

Each cache file contains an array of articles with their embeddings and metadata. 