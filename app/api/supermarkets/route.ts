import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { Supermarket } from '@/lib/types';

const DATA_FILE = path.join(process.cwd(), 'data', 'supermarkets.json');

export async function GET() {
  try {
    const fileContent = await fs.readFile(DATA_FILE, 'utf-8');
    const supermarkets: Supermarket[] = JSON.parse(fileContent);
    
    return NextResponse.json(supermarkets);
  } catch (error) {
    console.error('Error reading supermarkets data:', error);
    
    // Return empty array if file doesn't exist
    return NextResponse.json([]);
  }
}
