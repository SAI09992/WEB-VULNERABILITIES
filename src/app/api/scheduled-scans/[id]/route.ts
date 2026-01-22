import { NextRequest, NextResponse } from 'next/server';
import { SchedulingService } from '@/lib/schedulingService';

// GET /api/scheduled-scans/[id] - Get a specific scheduled scan
export async function GET(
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
    
    const scheduledScans = await SchedulingService.getScheduledScans(userId);
    const scheduledScan = scheduledScans.find(scan => scan.id === scanId);
    
    if (!scheduledScan) {
      return NextResponse.json(
        { error: 'Scheduled scan not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: scheduledScan
    });
  } catch (error) {
    console.error('Error fetching scheduled scan:', error);
    return NextResponse.json(
      { error: 'Failed to fetch scheduled scan' },
      { status: 500 }
    );
  }
}

// PUT /api/scheduled-scans/[id] - Update a scheduled scan
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: scanId } = await params;
    const body = await request.json();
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
    
    const updatedScan = await SchedulingService.updateScheduledScan(scanId, userId, body);
    
    if (!updatedScan) {
      return NextResponse.json(
        { error: 'Failed to update scheduled scan' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: updatedScan
    });
  } catch (error) {
    console.error('Error updating scheduled scan:', error);
    return NextResponse.json(
      { error: 'Failed to update scheduled scan' },
      { status: 500 }
    );
  }
}

// DELETE /api/scheduled-scans/[id] - Delete a scheduled scan
export async function DELETE(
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
    
    const success = await SchedulingService.deleteScheduledScan(scanId, userId);
    
    if (!success) {
      return NextResponse.json(
        { error: 'Failed to delete scheduled scan' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Scheduled scan deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting scheduled scan:', error);
    return NextResponse.json(
      { error: 'Failed to delete scheduled scan' },
      { status: 500 }
    );
  }
}
