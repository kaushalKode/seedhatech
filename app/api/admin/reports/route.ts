import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const reports = await prisma.taskReport.findMany({
      include: { user: { select: { id: true, name: true, email: true } }, task: { select: { id: true, title: true, actionType: true } } },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return NextResponse.json({ success: true, reports });
  } catch (error) {
    console.error('Fetch reports error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch reports.' }, { status: 500 });
  }
}
