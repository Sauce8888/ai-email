import { NextRequest, NextResponse } from 'next/server';
import { fetchArticlesFromRSS } from '@/lib/rss-fetcher';
import { getArticleEmbeddings } from '@/lib/embeddings';
import { RSS_FEEDS, getCategories } from '@/lib/rss-config';

interface BulkFetchResponse {
  success: boolean;
  totalFeeds: number;
  totalArticles: number;
  results: Array<{
    feed: {
      name: string;
      url: string;
      category: string;
    };
    success: boolean;
    count: number;
    articles?: any[];
    error?: string;
  }>;
  summary: {
    successfulFeeds: number;
    failedFeeds: number;
    totalArticlesFetched: number;
    totalArticlesWithEmbeddings: number;
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      categories = [], // Filter by specific categories
      maxFeeds = RSS_FEEDS.length, // Limit number of feeds to process
      includeEmbeddings = true // Whether to generate embeddings
    } = body;

    // Filter feeds by categories if specified
    let feedsToProcess = RSS_FEEDS;
    if (categories.length > 0) {
      feedsToProcess = RSS_FEEDS.filter(feed => categories.includes(feed.category));
    }

    // Limit the number of feeds to process
    feedsToProcess = feedsToProcess.slice(0, maxFeeds);

    console.log(`Starting bulk fetch for ${feedsToProcess.length} RSS feeds...`);

    const results = [];
    let totalArticlesFetched = 0;
    let totalArticlesWithEmbeddings = 0;
    let successfulFeeds = 0;
    let failedFeeds = 0;

    // Process feeds sequentially to avoid overwhelming the system
    for (const feed of feedsToProcess) {
      try {
        console.log(`Processing feed: ${feed.name} (${feed.category})`);
        
        // Fetch articles from RSS feed
        const articles = await fetchArticlesFromRSS(feed.url);
        
        if (articles.length === 0) {
          results.push({
            feed: {
              name: feed.name,
              url: feed.url,
              category: feed.category
            },
            success: false,
            count: 0,
            error: 'No articles found in RSS feed'
          });
          failedFeeds++;
          continue;
        }

        totalArticlesFetched += articles.length;

        let articlesWithEmbeddings = articles;
        
        // Generate embeddings if requested
        if (includeEmbeddings) {
          try {
            articlesWithEmbeddings = await getArticleEmbeddings(articles, feed.url);
            totalArticlesWithEmbeddings += articlesWithEmbeddings.length;
          } catch (embeddingError) {
            console.error(`Failed to generate embeddings for ${feed.name}:`, embeddingError);
            // Continue without embeddings
          }
        }

        results.push({
          feed: {
            name: feed.name,
            url: feed.url,
            category: feed.category
          },
          success: true,
          count: articlesWithEmbeddings.length,
          articles: articlesWithEmbeddings
        });

        successfulFeeds++;
        
        console.log(`✓ Successfully processed ${feed.name}: ${articlesWithEmbeddings.length} articles`);

      } catch (error) {
        console.error(`✗ Failed to process ${feed.name}:`, error);
        
        results.push({
          feed: {
            name: feed.name,
            url: feed.url,
            category: feed.category
          },
          success: false,
          count: 0,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        
        failedFeeds++;
      }

      // Add a small delay between feeds to be respectful to servers
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    const summary = {
      successfulFeeds,
      failedFeeds,
      totalArticlesFetched,
      totalArticlesWithEmbeddings
    };

    console.log(`Bulk fetch completed:`, summary);

    return NextResponse.json({
      success: true,
      totalFeeds: feedsToProcess.length,
      totalArticles: totalArticlesFetched,
      results,
      summary
    });

  } catch (error) {
    console.error('Bulk fetch API Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categories = searchParams.get('categories')?.split(',') || [];
    const maxFeeds = parseInt(searchParams.get('maxFeeds') || RSS_FEEDS.length.toString());
    const includeEmbeddings = searchParams.get('includeEmbeddings') !== 'false';

    // Filter feeds by categories if specified
    let feedsToProcess = RSS_FEEDS;
    if (categories.length > 0) {
      feedsToProcess = RSS_FEEDS.filter(feed => categories.includes(feed.category));
    }

    // Limit the number of feeds to process
    feedsToProcess = feedsToProcess.slice(0, maxFeeds);

    return NextResponse.json({
      success: true,
      totalFeeds: RSS_FEEDS.length,
      feedsToProcess: feedsToProcess.length,
      categories: getCategories(),
      availableFeeds: feedsToProcess.map(feed => ({
        name: feed.name,
        category: feed.category,
        url: feed.url
      })),
      parameters: {
        categories,
        maxFeeds,
        includeEmbeddings
      }
    });

  } catch (error) {
    console.error('Bulk fetch info API Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
} 