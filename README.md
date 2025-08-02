# AI Email

An intelligent email processing application that uses AI-powered embeddings to analyze and categorize content from RSS feeds.

## Features

- **Articles with Embeddings**: View RSS articles with their AI-generated embedding vectors
- **Multiple RSS Sources**: Support for various RSS feeds (NYT, BBC, CNN, Reuters)
- **Semantic Analysis**: OpenAI-powered embeddings for content understanding
- **Intelligent Caching**: Cache embeddings to reduce API costs and improve performance
- **Cache Management**: View and manage cached embeddings with statistics
- **Modern UI**: Clean, responsive interface built with Next.js and Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+ 
- OpenAI API key

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env.local` file in the root directory and add your OpenAI API key:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Viewing Articles with Embeddings

1. Navigate to the **Articles** page
2. The application will automatically fetch articles from the default RSS feed (NYT)
3. Each article displays:
   - Title and snippet
   - Publication date and author
   - Link to the original article
   - AI-generated embedding vector (1536 dimensions)
   - Copy functionality for embedding vectors

### Switching RSS Feeds

- Use the input field to enter a custom RSS URL
- Click the quick RSS buttons for popular sources:
  - NYT (New York Times)
  - BBC News
  - CNN
  - Reuters

### Cache Management

1. Navigate to the **Cache** page to view cache statistics
2. View cached articles count, cache size, and last updated time
3. Clear individual source caches or all caches
4. Monitor cache performance and API cost savings

### Caching Benefits

- **Cost Reduction**: Avoid re-embedding the same articles
- **Performance**: Faster response times for cached articles
- **Automatic Management**: Cache expires after 7 days
- **Source Separation**: Separate cache files per RSS source

## API Endpoints

- `GET /api/embeddings?rssUrl=<url>` - Fetch articles with embeddings (cached)
- `POST /api/embeddings` - Submit articles or RSS URL for embedding generation
- `GET /api/cache/stats?rssUrl=<url>` - Get cache statistics for a source
- `POST /api/cache/clear` - Clear cache for a specific source
- `POST /api/cache/clear-all` - Clear all caches

## Technical Details

- **Frontend**: Next.js 15 with TypeScript and Tailwind CSS
- **UI Components**: shadcn/ui components
- **AI**: OpenAI text-embedding-ada-002 model
- **RSS Parsing**: rss-parser library
- **HTTP Client**: Axios for RSS feed fetching
- **Caching**: JSON file-based caching with MD5 keys

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── embeddings/route.ts    # API endpoint for embeddings
│   │   ├── cache/
│   │   │   ├── stats/route.ts     # Cache statistics API
│   │   │   ├── clear/route.ts     # Clear cache API
│   │   │   └── clear-all/route.ts # Clear all caches API
│   │   └── rss/route.ts           # API endpoint for RSS fetching
│   ├── articles/page.tsx          # Articles with embeddings page
│   ├── cache/page.tsx             # Cache management page
│   ├── setup/page.tsx             # Topic setup page
│   └── page.tsx                   # Home page
├── components/
│   ├── ui/                        # shadcn/ui components
│   ├── Navigation.tsx             # Global navigation
│   └── TopicSelector.tsx          # Topic selection component
└── lib/
    ├── embeddings.ts              # OpenAI embedding logic
    ├── cache.ts                   # Caching system
    └── rss-fetcher.ts             # RSS feed processing
```

## Caching System

### How It Works

1. **Cache Key Generation**: MD5 hash of article title + snippet
2. **Storage**: JSON files in `.cache/embeddings/` directory
3. **Source Separation**: Separate cache files per RSS source
4. **Expiration**: Cache entries expire after 7 days
5. **Automatic Management**: Check cache before API calls

### Cache Files

- Location: `.cache/embeddings/`
- Format: `{source}_embeddings.json`
- Structure: Array of cached embedding objects
- Ignored by Git: Added to `.gitignore`

### Cache Statistics

- Total cached articles per source
- Cache file size
- Last updated timestamp
- Cache status (active/empty)

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run rss` - Test RSS fetching
- `npm run embeddings` - Test embedding generation

## Environment Variables

- `OPENAI_API_KEY` - Your OpenAI API key (required)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License
