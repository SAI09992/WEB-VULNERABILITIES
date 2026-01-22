import { NextRequest, NextResponse } from 'next/server';

const PYTHON_API_URL = 'http://localhost:5000';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();
    
    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    console.log('🔍 Phishing detection request for:', url);

    // Call Python API
    const response = await fetch(`${PYTHON_API_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url }),
    });

    if (!response.ok) {
      throw new Error(`Python API error: ${response.status}`);
    }

    const result = await response.json();
    
    console.log('🎯 Phishing detection result:', result);

    return NextResponse.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('❌ Phishing detection error:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to analyze URL for phishing',
        details: error instanceof Error ? error.message : 'Unknown error',
        fallback: {
          is_phishing: false,
          confidence: 0.0,
          probability: 0.0,
          risk_level: 'Unknown'
        }
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Check Python API health
    const response = await fetch(`${PYTHON_API_URL}/health`);
    
    if (!response.ok) {
      throw new Error('Python API not available');
    }

    const health = await response.json();
    
    return NextResponse.json({
      success: true,
      data: health
    });

  } catch (error) {
    return NextResponse.json(
      { 
        error: 'Phishing detection service unavailable',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 503 }
    );
  }
}
