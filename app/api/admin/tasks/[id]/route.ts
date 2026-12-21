import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const data: Record<string, unknown> = {};
    for (const field of ['title', 'description', 'actionType', 'status', 'priority']) if (body[field] !== undefined) data[field] = String(body[field]);
    if (body.dueDate !== undefined) data.dueDate = body.dueDate ? new Date(body.dueDate) : null;
    if (body.assignedToId) {
      const staff = await prisma.user.findFirst({ where: { id: body.assignedToId, role: 'staff' } });
      if (!staff) return NextResponse.json({ success: false, message: 'Assignee must be a staff account.' }, { status: 400 });
      data.assignedToId = body.assignedToId;
    }
    const task = await prisma.task.update({ where: { id }, data, include: { assignedTo: { select: { id: true, name: true, email: true } }, reports: { orderBy: { createdAt: 'desc' } } } });
    return NextResponse.json({ success: true, task });
  } catch (error) {
    console.error('Update task error:', error);
    return NextResponse.json({ success: false, message: 'Failed to update task.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.task.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Task deleted.' });
  } catch (error) {
    console.error('Delete task error:', error);
    return NextResponse.json({ success: false, message: 'Failed to delete task.' }, { status: 500 });
  }
}
