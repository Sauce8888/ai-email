import { NextRequest, NextResponse } from 'next/server';
import { clearAllCaches } from '@/lib/cache';

export async function POST(request: NextRequest) {
  try {
    clearAllCaches();

    return NextResponse.json({
      success: true,
      message: 'All caches cleared successfully',
    });

  } catch (error) {
    console.error('Cache Clear All API Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
} 