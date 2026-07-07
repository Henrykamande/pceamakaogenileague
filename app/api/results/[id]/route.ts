import { NextResponse } from 'next/server';
import { getTokenFromRequest, verifyToken } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db';
import { resultUpdateSchema } from '@/lib/validation';
import { Result } from '@/models/result';
import type { NextRequest } from 'next/server';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const token = getTokenFromRequest(request);
    if (!token) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    const user = verifyToken(token);
    if (user.role !== 'admin') return NextResponse.json({ message: 'Forbidden' }, { status: 403 });

    const { id } = await params;
    const parsed = resultUpdateSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ message: 'Invalid result data', errors: parsed.error.flatten() }, { status: 400 });
    }

    await connectToDatabase();
    const updated = await Result.findByIdAndUpdate(id, parsed.data, { new: true });
    if (!updated) return NextResponse.json({ message: 'Result not found' }, { status: 404 });

    return NextResponse.json({ result: updated });
  } catch (error) {
    return NextResponse.json({ message: 'Unable to update result', error: String(error) }, { status: 500 });
  }
}
