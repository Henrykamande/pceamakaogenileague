import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Season } from '@/models/season';

export async function GET() {
  await connectToDatabase();
  const season = await Season.findOne({ active: true }).lean();
  return NextResponse.json({ season });
}
