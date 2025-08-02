import { NextRequest, NextResponse } from 'next/server';
import { getCacheStats, getSourceFromUrl } from '@/lib/cache';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rssUrl = searchParams.get('rssUrl');

    if (!rssUrl) {
      return NextResponse.json(
        {
          success: false,
          error: 'RSS URL is required',
        },
        { status: 400 }
      );
    }

    const source = getSourceFromUrl(rssUrl);
    const stats = getCacheStats(source);

    return NextResponse.json({
      success: true,
      stats,
      source,
    });

  } catch (error) {
    console.error('Cache Stats API Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
} 