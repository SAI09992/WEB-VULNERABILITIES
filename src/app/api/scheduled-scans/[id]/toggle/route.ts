import { NextRequest, NextResponse } from 'next/server';
import { SchedulingService } from '@/lib/schedulingService';

// POST /api/scheduled-scans/[id]/toggle - Toggle active status of a scheduled scan
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: scanId } = await params;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!scanId) {
      return NextResponse.json(
        { error: 'Scan ID is required' },
        { status: 400 }
      );
    }
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }
    
    const updatedScan = await SchedulingService.toggleScheduledScan(scanId, userId);
    
    if (!updatedScan) {
      return NextResponse.json(
        { error: 'Failed to toggle scheduled scan' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: updatedScan,
      message: `Scheduled scan ${updatedScan.is_active ? 'activated' : 'deactivated'} successfully`
    });
  } catch (error) {
    console.error('Error toggling scheduled scan:', error);
    return NextResponse.json(
      { error: 'Failed to toggle scheduled scan' },
      { status: 500 }
    );
  }
}
