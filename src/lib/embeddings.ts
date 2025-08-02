import OpenAI from 'openai';
import { Article } from './rss-fetcher';
import { 
  getArticlesToEmbed, 
  saveEmbeddingsToCache, 
  getCacheStats,
  getSourceFromUrl,
  type CachedEmbedding 
} from './cache';
import dotenv from 'dotenv';

// Load environment variables from .env.local
dotenv.config({ path: '.env.local' });

// Support both ES modules and CommonJS
const isESModule = typeof module === 'undefined' || typeof module.exports === 'undefined';

// Define the interface for articles with embeddings
interface ArticleWithEmbedding extends Article {
  embedding: number[];
}

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Combines article title and snippet into a single text string
 * @param article - The article to combine text from
 * @returns Combined text string
 */
const combineArticleText = (article: Article): string => {
  return `${article.title}\n\n${article.snippet}`.trim();
};

/**
 * Gets embeddings for a batch of articles using OpenAI's text-embedding-ada-002 model
 * @param articles - Array of articles to get embeddings for
 * @param rssUrl - RSS URL for cache source identification
 * @returns Promise<Array<ArticleWithEmbedding>> Array of articles with their embeddings
 */
const getArticleEmbeddings = async (
  articles: Article[], 
  rssUrl?: string
): Promise<ArticleWithEmbedding[]> => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY environment variable is required');
    }

    const source = rssUrl ? getSourceFromUrl(rssUrl) : 'default_source';
    console.log(`Processing ${articles.length} articles for source: ${source}`);

    // Check cache for existing embeddings
    const { toEmbed, cached } = getArticlesToEmbed(articles, source);
    
    console.log(`Found ${cached.size} cached embeddings, ${toEmbed.length} articles need embedding`);

    // Get cache statistics
    const cacheStats = getCacheStats(source);
    console.log(`Cache stats: ${cacheStats.totalEntries} entries, last updated: ${cacheStats.lastUpdated}`);

    let newEmbeddings: ArticleWithEmbedding[] = [];

    // Only call OpenAI API if there are articles to embed
    if (toEmbed.length > 0) {
      console.log(`Getting embeddings for ${toEmbed.length} new articles...`);

      // Combine all article texts into a single batch
      const texts = toEmbed.map(article => combineArticleText(article));

      // Get embeddings in batch using OpenAI API
      const response = await openai.embeddings.create({
        model: 'text-embedding-ada-002',
        input: texts,
      });

      console.log(`Successfully received embeddings for ${response.data.length} articles`);

      // Combine articles with their embeddings
      newEmbeddings = toEmbed.map((article, index) => ({
        ...article,
        embedding: response.data[index].embedding,
      }));

      // Save new embeddings to cache
      saveEmbeddingsToCache(newEmbeddings, source);
      console.log(`Saved ${newEmbeddings.length} new embeddings to cache`);
    }

    // Combine cached and new embeddings
    const allArticlesWithEmbeddings: ArticleWithEmbedding[] = [];

    // Add cached articles
    articles.forEach(article => {
      const cacheKey = `${article.title}:${article.snippet}`;
      const cachedEntry = Array.from(cached.values()).find(
        entry => entry.title === article.title && entry.snippet === article.snippet
      );
      
      if (cachedEntry) {
        allArticlesWithEmbeddings.push({
          ...article,
          embedding: cachedEntry.embedding,
        });
      }
    });

    // Add new articles
    allArticlesWithEmbeddings.push(...newEmbeddings);

    // Sort by original article order
    const articleMap = new Map(articles.map((article, index) => [article.id, index]));
    allArticlesWithEmbeddings.sort((a, b) => {
      const aIndex = articleMap.get(a.id) || 0;
      const bIndex = articleMap.get(b.id) || 0;
      return aIndex - bIndex;
    });

    console.log(`Returning ${allArticlesWithEmbeddings.length} articles with embeddings`);
    return allArticlesWithEmbeddings;

  } catch (error) {
    console.error('Error getting embeddings:', error instanceof Error ? error.message : 'Unknown error');
    throw new Error(`Failed to get embeddings: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

/**
 * Display articles with their embeddings (first few dimensions for readability)
 * @param articlesWithEmbeddings - Array of articles with embeddings
 */
const displayArticlesWithEmbeddings = (articlesWithEmbeddings: ArticleWithEmbedding[]): void => {
  console.log('\n=== Articles with Embeddings ===\n');
  
  articlesWithEmbeddings.forEach((article, index) => {
    console.log(`${index + 1}. ${article.title}`);
    console.log(`   Snippet: ${article.snippet.substring(0, 150)}${article.snippet.length > 150 ? '...' : ''}`);
    console.log(`   Link: ${article.link}`);
    console.log(`   Published: ${article.pubDate}`);
    console.log(`   Author: ${article.author}`);
    console.log(`   Embedding (first 5 dimensions): [${article.embedding.slice(0, 5).join(', ')}...]`);
    console.log(`   Embedding dimensions: ${article.embedding.length}`);
    console.log(''); // Empty line for readability
  });
};

/**
 * Get articles with embeddings as JSON string
 * @param articlesWithEmbeddings - Array of articles with embeddings
 * @returns Formatted JSON string
 */
const getArticlesWithEmbeddingsAsJSON = (articlesWithEmbeddings: ArticleWithEmbedding[]): string => {
  return JSON.stringify(articlesWithEmbeddings, null, 2);
};

/**
 * Get cache statistics for a specific source
 * @param rssUrl - RSS URL for source identification
 * @returns Cache metadata
 */
const getEmbeddingsCacheStats = (rssUrl?: string) => {
  const source = rssUrl ? getSourceFromUrl(rssUrl) : 'default_source';
  return getCacheStats(source);
};

export {
  getArticleEmbeddings,
  displayArticlesWithEmbeddings,
  getArticlesWithEmbeddingsAsJSON,
  getEmbeddingsCacheStats,
  combineArticleText,
  type ArticleWithEmbedding,
};

// Support CommonJS exports
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getArticleEmbeddings,
    displayArticlesWithEmbeddings,
    getArticlesWithEmbeddingsAsJSON,
    getEmbeddingsCacheStats,
    combineArticleText,
  };
} 