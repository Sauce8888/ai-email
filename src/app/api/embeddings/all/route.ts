import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface CachedEmbedding {
  title: string;
  snippet: string;
  link: string;
  embedding: number[];
  cachedAt: string;
  source: string;
}

interface ArticleWithEmbedding {
  id: number;
  title: string;
  snippet: string;
  link: string;
  pubDate: string;
  author: string;
  embedding: number[];
  source: string;
}

/**
 * Get the cache directory path
 */
const getCacheDir = (): string => {
  const cacheDir = path.join(process.cwd(), '.cache', 'embeddings');
  return cacheDir;
};

/**
 * Load all cached embeddings from all sources
 */
const loadAllCachedEmbeddings = (): CachedEmbedding[] => {
  const cacheDir = getCacheDir();
  
  if (!fs.existsSync(cacheDir)) {
    return [];
  }

  const allEmbeddings: CachedEmbedding[] = [];
  
  try {
    const files = fs.readdirSync(cacheDir);
    
    files.forEach(file => {
      if (file.endsWith('_embeddings.json')) {
        const filePath = path.join(cacheDir, file);
        const cacheData = fs.readFileSync(filePath, 'utf-8');
        const cachedEmbeddings: CachedEmbedding[] = JSON.parse(cacheData);
        allEmbeddings.push(...cachedEmbeddings);
      }
    });
  } catch (error) {
    console.error('Error loading cached embeddings:', error);
  }

  return allEmbeddings;
};

/**
 * Convert cached embeddings to the format expected by the frontend
 */
const convertToArticleFormat = (cachedEmbeddings: CachedEmbedding[]): ArticleWithEmbedding[] => {
  return cachedEmbeddings.map((embedding, index) => ({
    id: index + 1,
    title: embedding.title,
    snippet: embedding.snippet,
    link: embedding.link,
    pubDate: embedding.cachedAt, // Use cachedAt as pubDate since we don't have the original pubDate
    author: 'Unknown', // We don't have author info in cache
    embedding: embedding.embedding,
    source: embedding.source,
  }));
};

export async function GET(request: NextRequest) {
  try {
    // Load all cached embeddings from all sources
    const cachedEmbeddings = loadAllCachedEmbeddings();
    
    // Convert to the format expected by the frontend
    const articles = convertToArticleFormat(cachedEmbeddings);

    return NextResponse.json({
      success: true,
      count: articles.length,
      articles: articles,
      totalSources: new Set(cachedEmbeddings.map(e => e.source)).size,
    });

  } catch (error) {
    console.error('API Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
} 