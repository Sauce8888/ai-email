import { NextRequest, NextResponse } from 'next/server';
import { fetchArticlesFromRSS } from '@/lib/rss-fetcher';

/**
 * GET handler for RSS feed API endpoint
 * Fetches articles from the New York Times RSS feed
 */
export const GET = async (request: NextRequest) => {
  try {
    // Get RSS URL from query parameters or use default
    const { searchParams } = new URL(request.url);
    const rssUrl = searchParams.get('url') || 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml';
    
    // Fetch articles from RSS feed
    const articles = await fetchArticlesFromRSS(rssUrl);
    
    // Return articles as JSON response
    return NextResponse.json({
      success: true,
      count: articles.length,
      articles: articles,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('RSS API Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch RSS feed',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
};

/**
 * POST handler for RSS feed API endpoint
 * Allows fetching articles with custom parameters
 */
export const POST = async (request: NextRequest) => {
  try {
    const body = await request.json();
    const { rssUrl = 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml', limit } = body;
    
    // Fetch articles from RSS feed
    let articles = await fetchArticlesFromRSS(rssUrl);
    
    // Apply limit if specified
    if (limit && typeof limit === 'number' && limit > 0) {
      articles = articles.slice(0, limit);
    }
    
    // Return articles as JSON response
    return NextResponse.json({
      success: true,
      count: articles.length,
      articles: articles,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('RSS API Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch RSS feed',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}; 