import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { cosineSimilarity } from '@/lib/utils';
import { getCacheStats } from '@/lib/cache';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface CachedEmbedding {
  title: string;
  snippet: string;
  link: string;
  embedding: number[];
  cachedAt: string;
  source: string;
}

interface SearchResult {
  title: string;
  snippet: string;
  link: string;
  similarity: number;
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
 * Get embedding for a query using OpenAI API
 */
const getQueryEmbedding = async (query: string): Promise<number[]> => {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OPENAI_API_KEY environment variable is required');
  }

  const response = await openai.embeddings.create({
    model: 'text-embedding-ada-002',
    input: query,
  });

  return response.data[0].embedding;
};

/**
 * Search for articles using cosine similarity
 */
const searchArticles = async (query: string, topK: number = 5): Promise<SearchResult[]> => {
  // Get query embedding
  const queryEmbedding = await getQueryEmbedding(query);
  
  // Load all cached embeddings
  const cachedEmbeddings = loadAllCachedEmbeddings();
  
  if (cachedEmbeddings.length === 0) {
    return [];
  }

  // Calculate similarity scores for all articles
  const articlesWithScores = cachedEmbeddings.map(article => {
    const similarity = cosineSimilarity(queryEmbedding, article.embedding);
    return {
      title: article.title,
      snippet: article.snippet,
      link: article.link,
      similarity,
      source: article.source,
    };
  });

  // Sort by similarity score (descending) and return top K results
  const topResults = articlesWithScores
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);

  return topResults;
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const topK = parseInt(searchParams.get('topK') || '5');

    if (!query) {
      return NextResponse.json(
        {
          success: false,
          error: 'Query parameter "q" is required',
        },
        { status: 400 }
      );
    }

    // Search for articles
    const results = await searchArticles(query, topK);

    // Get cache statistics
    const cacheStats = getCacheStats('all');

    return NextResponse.json({
      success: true,
      query,
      results,
      totalResults: results.length,
      cacheStats: {
        totalEntries: cacheStats.totalEntries,
        lastUpdated: cacheStats.lastUpdated,
      },
    });

  } catch (error) {
    console.error('Search API Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { query, topK = 5 } = body;

    if (!query) {
      return NextResponse.json(
        {
          success: false,
          error: 'Query is required in request body',
        },
        { status: 400 }
      );
    }

    // Search for articles
    const results = await searchArticles(query, topK);

    // Get cache statistics
    const cacheStats = getCacheStats('all');

    return NextResponse.json({
      success: true,
      query,
      results,
      totalResults: results.length,
      cacheStats: {
        totalEntries: cacheStats.totalEntries,
        lastUpdated: cacheStats.lastUpdated,
      },
    });

  } catch (error) {
    console.error('Search API Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
} 