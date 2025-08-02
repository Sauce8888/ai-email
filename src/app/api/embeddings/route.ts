import { NextRequest, NextResponse } from 'next/server';
import { fetchArticlesFromRSS } from '@/lib/rss-fetcher';
import { getArticleEmbeddings } from '@/lib/embeddings';

export async function GET(request: NextRequest) {
  try {
    // Get RSS URL from query parameters, default to NYT
    const { searchParams } = new URL(request.url);
    const rssUrl = searchParams.get('rssUrl') || 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml';

    // Fetch articles from RSS feed
    const articles = await fetchArticlesFromRSS(rssUrl);

    // Get embeddings for all articles with caching
    const articlesWithEmbeddings = await getArticleEmbeddings(articles, rssUrl);

    return NextResponse.json({
      success: true,
      count: articlesWithEmbeddings.length,
      articles: articlesWithEmbeddings,
      rssUrl,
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { articles, rssUrl } = body;

    let articlesToProcess;
    let sourceUrl = rssUrl;

    if (articles) {
      // Use provided articles
      articlesToProcess = articles;
    } else if (rssUrl) {
      // Fetch articles from provided RSS URL
      articlesToProcess = await fetchArticlesFromRSS(rssUrl);
      sourceUrl = rssUrl;
    } else {
      // Use default RSS URL
      const defaultUrl = 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml';
      articlesToProcess = await fetchArticlesFromRSS(defaultUrl);
      sourceUrl = defaultUrl;
    }

    // Get embeddings for articles with caching
    const articlesWithEmbeddings = await getArticleEmbeddings(articlesToProcess, sourceUrl);

    return NextResponse.json({
      success: true,
      count: articlesWithEmbeddings.length,
      articles: articlesWithEmbeddings,
      rssUrl: sourceUrl,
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