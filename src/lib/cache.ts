import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { Article } from './rss-fetcher';

// Define the interface for cached embeddings
interface CachedEmbedding {
  title: string;
  snippet: string;
  link: string;
  embedding: number[];
  cachedAt: string;
  source: string;
}

interface CacheMetadata {
  totalEntries: number;
  lastUpdated: string;
  cacheSize: number;
}

/**
 * Generate a cache key from article title and snippet
 * @param title - Article title
 * @param snippet - Article snippet
 * @returns MD5 hash of title + snippet
 */
const generateCacheKey = (title: string, snippet: string): string => {
  const content = `${title}:${snippet}`;
  return crypto.createHash('md5').update(content).digest('hex');
};

/**
 * Get the cache directory path
 * @returns Path to the cache directory
 */
const getCacheDir = (): string => {
  const cacheDir = path.join(process.cwd(), '.cache', 'embeddings');
  
  // Create cache directory if it doesn't exist
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }
  
  return cacheDir;
};

/**
 * Get the cache file path for a specific RSS source
 * @param source - RSS source identifier
 * @returns Path to the cache file
 */
const getCacheFilePath = (source: string): string => {
  const cacheDir = getCacheDir();
  const safeSource = source.replace(/[^a-zA-Z0-9]/g, '_');
  return path.join(cacheDir, `${safeSource}_embeddings.json`);
};

/**
 * Load cached embeddings from file
 * @param source - RSS source identifier
 * @returns Map of cache keys to cached embeddings
 */
const loadCache = (source: string): Map<string, CachedEmbedding> => {
  const cacheFile = getCacheFilePath(source);
  
  if (!fs.existsSync(cacheFile)) {
    return new Map();
  }
  
  try {
    const cacheData = fs.readFileSync(cacheFile, 'utf-8');
    const cachedEmbeddings: CachedEmbedding[] = JSON.parse(cacheData);
    
    const cacheMap = new Map<string, CachedEmbedding>();
    cachedEmbeddings.forEach(entry => {
      const key = generateCacheKey(entry.title, entry.snippet);
      cacheMap.set(key, entry);
    });
    
    return cacheMap;
  } catch (error) {
    console.warn('Failed to load cache:', error);
    return new Map();
  }
};

/**
 * Save cached embeddings to file
 * @param source - RSS source identifier
 * @param cacheMap - Map of cache keys to cached embeddings
 */
const saveCache = (source: string, cacheMap: Map<string, CachedEmbedding>): void => {
  const cacheFile = getCacheFilePath(source);
  const cachedEmbeddings = Array.from(cacheMap.values());
  
  try {
    fs.writeFileSync(cacheFile, JSON.stringify(cachedEmbeddings, null, 2));
  } catch (error) {
    console.error('Failed to save cache:', error);
  }
};

/**
 * Check if a cached embedding is still valid (not older than 7 days)
 * @param cachedEmbedding - Cached embedding entry
 * @returns True if the cache entry is still valid
 */
const isCacheValid = (cachedEmbedding: CachedEmbedding): boolean => {
  const cacheDate = new Date(cachedEmbedding.cachedAt);
  const now = new Date();
  const daysDiff = (now.getTime() - cacheDate.getTime()) / (1000 * 60 * 60 * 24);
  
  return daysDiff < 7; // Cache for 7 days
};

/**
 * Get cache statistics
 * @param source - RSS source identifier
 * @returns Cache metadata
 */
const getCacheStats = (source: string): CacheMetadata => {
  const cacheFile = getCacheFilePath(source);
  
  if (!fs.existsSync(cacheFile)) {
    return {
      totalEntries: 0,
      lastUpdated: new Date().toISOString(),
      cacheSize: 0,
    };
  }
  
  try {
    const stats = fs.statSync(cacheFile);
    const cacheData = fs.readFileSync(cacheFile, 'utf-8');
    const cachedEmbeddings: CachedEmbedding[] = JSON.parse(cacheData);
    
    return {
      totalEntries: cachedEmbeddings.length,
      lastUpdated: new Date(stats.mtime).toISOString(),
      cacheSize: stats.size,
    };
  } catch (error) {
    console.warn('Failed to get cache stats:', error);
    return {
      totalEntries: 0,
      lastUpdated: new Date().toISOString(),
      cacheSize: 0,
    };
  }
};

/**
 * Clear cache for a specific source
 * @param source - RSS source identifier
 */
const clearCache = (source: string): void => {
  const cacheFile = getCacheFilePath(source);
  
  if (fs.existsSync(cacheFile)) {
    try {
      fs.unlinkSync(cacheFile);
      console.log(`Cache cleared for source: ${source}`);
    } catch (error) {
      console.error('Failed to clear cache:', error);
    }
  }
};

/**
 * Clear all caches
 */
const clearAllCaches = (): void => {
  const cacheDir = getCacheDir();
  
  if (fs.existsSync(cacheDir)) {
    try {
      const files = fs.readdirSync(cacheDir);
      files.forEach(file => {
        if (file.endsWith('_embeddings.json')) {
          fs.unlinkSync(path.join(cacheDir, file));
        }
      });
      console.log('All caches cleared');
    } catch (error) {
      console.error('Failed to clear all caches:', error);
    }
  }
};

/**
 * Get articles that need embeddings (not in cache or cache expired)
 * @param articles - Array of articles to check
 * @param source - RSS source identifier
 * @returns Object with articles to embed and cached articles
 */
const getArticlesToEmbed = (
  articles: Article[], 
  source: string
): { 
  toEmbed: Article[], 
  cached: Map<string, CachedEmbedding> 
} => {
  const cacheMap = loadCache(source);
  const toEmbed: Article[] = [];
  const validCache = new Map<string, CachedEmbedding>();
  
  articles.forEach(article => {
    const cacheKey = generateCacheKey(article.title, article.snippet);
    const cached = cacheMap.get(cacheKey);
    
    if (cached && isCacheValid(cached)) {
      validCache.set(cacheKey, cached);
    } else {
      toEmbed.push(article);
    }
  });
  
  return { toEmbed, cached: validCache };
};

/**
 * Save new embeddings to cache
 * @param articles - Articles with embeddings
 * @param source - RSS source identifier
 */
const saveEmbeddingsToCache = (
  articles: Array<Article & { embedding: number[] }>, 
  source: string
): void => {
  const cacheMap = loadCache(source);
  
  articles.forEach(article => {
    const cacheKey = generateCacheKey(article.title, article.snippet);
    const cachedEmbedding: CachedEmbedding = {
      title: article.title,
      snippet: article.snippet,
      link: article.link,
      embedding: article.embedding,
      cachedAt: new Date().toISOString(),
      source,
    };
    
    cacheMap.set(cacheKey, cachedEmbedding);
  });
  
  saveCache(source, cacheMap);
};

/**
 * Get source identifier from RSS URL
 * @param rssUrl - RSS URL
 * @returns Source identifier
 */
const getSourceFromUrl = (rssUrl: string): string => {
  try {
    const url = new URL(rssUrl);
    return url.hostname.replace(/\./g, '_');
  } catch {
    return 'unknown_source';
  }
};

export {
  getArticlesToEmbed,
  saveEmbeddingsToCache,
  getCacheStats,
  clearCache,
  clearAllCaches,
  getSourceFromUrl,
  type CachedEmbedding,
  type CacheMetadata,
}; 