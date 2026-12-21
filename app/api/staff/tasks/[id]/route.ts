import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = request.headers.get('x-user-id');
    const { id } = await params;
    const body = await request.json();
    if (!userId) return NextResponse.json({ success: false, message: 'Authentication required.' }, { status: 401 });
    const task = await prisma.task.findFirst({ where: { id, assignedToId: userId } });
    if (!task) return NextResponse.json({ success: false, message: 'Task not found or not assigned to you.' }, { status: 404 });
    const status = body.status || task.status;
    const report = await prisma.$transaction(async (tx) => {
      const updatedTask = await tx.task.update({ where: { id }, data: { status } });
      const createdReport = await tx.taskReport.create({ data: { taskId: id, userId, status, note: String(body.note || '').trim(), minutesSpent: Math.max(0, Number(body.minutesSpent || 0)) } });
      return { updatedTask, createdReport };
    });
    return NextResponse.json({ success: true, ...report, message: 'Task report submitted.' });
  } catch (error) {
    console.error('Submit task report error:', error);
    return NextResponse.json({ success: false, message: 'Failed to submit task report.' }, { status: 500 });
  }
}
