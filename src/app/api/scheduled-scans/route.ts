import { NextRequest, NextResponse } from 'next/server';
import { SchedulingService } from '@/lib/schedulingService';

// GET /api/scheduled-scans - Get all scheduled scans for the user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }
    
    const scheduledScans = await SchedulingService.getScheduledScans(userId);
    
    return NextResponse.json({
      success: true,
      data: scheduledScans
    });
  } catch (error) {
    console.error('Error fetching scheduled scans:', error);
    return NextResponse.json(
      { error: 'Failed to fetch scheduled scans' },
      { status: 500 }
    );
  }
}

// POST /api/scheduled-scans - Create a new scheduled scan
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, name, schedule_type, schedule_config, email_notifications, userId } = body;
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }
    
    // Validate required fields
    if (!url || !name || !schedule_type || !schedule_config) {
      return NextResponse.json(
        { error: 'Missing required fields: url, name, schedule_type, schedule_config' },
        { status: 400 }
      );
    }
    
    // Validate schedule type
    if (!['random', 'weekly', 'monthly'].includes(schedule_type)) {
      return NextResponse.json(
        { error: 'Invalid schedule_type. Must be: random, weekly, or monthly' },
        { status: 400 }
      );
    }
    
    // Validate schedule config based on type
    if (schedule_type === 'random') {
      if (!schedule_config.minIntervalHours || !schedule_config.maxIntervalHours) {
        return NextResponse.json(
          { error: 'Random schedule requires minIntervalHours and maxIntervalHours' },
          { status: 400 }
        );
      }
      if (schedule_config.minIntervalHours >= schedule_config.maxIntervalHours) {
        return NextResponse.json(
          { error: 'minIntervalHours must be less than maxIntervalHours' },
          { status: 400 }
        );
      }
    } else if (schedule_type === 'weekly') {
      if (typeof schedule_config.dayOfWeek !== 'number' || 
          schedule_config.dayOfWeek < 0 || 
          schedule_config.dayOfWeek > 6) {
        return NextResponse.json(
          { error: 'Weekly schedule requires dayOfWeek (0-6, where 0 is Sunday)' },
          { status: 400 }
        );
      }
    } else if (schedule_type === 'monthly') {
      if (typeof schedule_config.dayOfMonth !== 'number' || 
          schedule_config.dayOfMonth < 1 || 
          schedule_config.dayOfMonth > 31) {
        return NextResponse.json(
          { error: 'Monthly schedule requires dayOfMonth (1-31)' },
          { status: 400 }
        );
      }
    }
    
    const scheduledScan = await SchedulingService.createScheduledScan(userId, {
      url,
      name,
      schedule_type,
      schedule_config,
      email_notifications
    });
    
    if (!scheduledScan) {
      return NextResponse.json(
        { error: 'Failed to create scheduled scan' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      data: scheduledScan
    });
  } catch (error) {
    console.error('Error creating scheduled scan:', error);
    return NextResponse.json(
      { error: 'Failed to create scheduled scan' },
      { status: 500 }
    );
  }
}
