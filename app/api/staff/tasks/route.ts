import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) return NextResponse.json({ success: false, message: 'Authentication required.' }, { status: 401 });
    const tasks = await prisma.task.findMany({ where: { assignedToId: userId }, include: { reports: { orderBy: { createdAt: 'desc' } } }, orderBy: { updatedAt: 'desc' } });
    return NextResponse.json({ success: true, tasks });
  } catch (error) {
    console.error('Fetch staff tasks error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch assigned tasks.' }, { status: 500 });
  }
}
