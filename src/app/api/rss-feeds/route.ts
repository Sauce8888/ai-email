import { NextRequest, NextResponse } from 'next/server';
import { RSS_FEEDS, getCategories, getFeedsByCategory } from '@/lib/rss-config';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    let feeds = RSS_FEEDS;
    
    if (category && category !== 'All') {
      feeds = getFeedsByCategory(category);
    }

    const categories = getCategories();

    return NextResponse.json({
      success: true,
      feeds,
      categories: ['All', ...categories],
      totalFeeds: RSS_FEEDS.length,
      totalCategories: categories.length,
    });

  } catch (error) {
    console.error('RSS Feeds API Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
} 