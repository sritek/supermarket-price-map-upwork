import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Supermarket } from '@/lib/types';

const DATA_FILE = path.join(process.cwd(), 'data', 'supermarkets.json');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

export async function POST(request: NextRequest) {
  try {
    // Check for password in header (basic auth)
    const authHeader = request.headers.get('authorization');
    const password = request.cookies.get('admin_auth')?.value;
    
    // Accept auth from either header or cookie
    const isAuthenticated = 
      authHeader === `Bearer ${ADMIN_PASSWORD}` || 
      password === ADMIN_PASSWORD;

    if (!isAuthenticated) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const supermarkets: Supermarket[] = body.supermarkets;

    if (!Array.isArray(supermarkets)) {
      return NextResponse.json(
        { error: 'Invalid data format. Expected array of supermarkets.' },
        { status: 400 }
      );
    }

    // Validate each supermarket
    for (const sm of supermarkets) {
      if (!sm.id || !sm.name || typeof sm.latitude !== 'number' || 
          typeof sm.longitude !== 'number' || typeof sm.price !== 'number' || 
          !sm.updatedAt) {
        return NextResponse.json(
          { error: `Invalid supermarket data: ${JSON.stringify(sm)}` },
          { status: 400 }
        );
      }
    }

    // Ensure data directory exists
    const dataDir = path.dirname(DATA_FILE);
    try {
      await fs.access(dataDir);
    } catch {
      await fs.mkdir(dataDir, { recursive: true });
    }

    // Write to file
    await fs.writeFile(DATA_FILE, JSON.stringify(supermarkets, null, 2), 'utf-8');

    return NextResponse.json({
      success: true,
      count: supermarkets.length,
      message: `Successfully saved ${supermarkets.length} supermarket entries`,
    });
  } catch (error) {
    console.error('Error uploading supermarkets:', error);
    return NextResponse.json(
      { error: 'Failed to save data' },
      { status: 500 }
    );
  }
}
