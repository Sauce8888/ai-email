import { NextRequest, NextResponse } from 'next/server';
import { clearCache, getSourceFromUrl } from '@/lib/cache';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { rssUrl } = body;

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
    clearCache(source);

    return NextResponse.json({
      success: true,
      message: `Cache cleared for source: ${source}`,
      source,
    });

  } catch (error) {
    console.error('Cache Clear API Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
} 