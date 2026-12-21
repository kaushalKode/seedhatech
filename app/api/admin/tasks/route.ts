import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

const taskInclude = {
  assignedTo: { select: { id: true, name: true, email: true } },
  createdBy: { select: { id: true, name: true } },
  reports: { include: { user: { select: { id: true, name: true } } }, orderBy: { createdAt: 'desc' as const } },
};

export async function GET() {
  try {
    const tasks = await prisma.task.findMany({ include: taskInclude, orderBy: { updatedAt: 'desc' } });
    return NextResponse.json({ success: true, tasks });
  } catch (error) {
    console.error('Fetch tasks error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch tasks.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const ownerId = request.headers.get('x-user-id');
    const body = await request.json();
    const title = String(body.title || '').trim();
    const assignedToId = String(body.assignedToId || '');
    if (!ownerId || !title || !assignedToId) return NextResponse.json({ success: false, message: 'Title and assignee are required.' }, { status: 400 });
    const assignee = await prisma.user.findFirst({ where: { id: assignedToId, role: 'staff' } });
    if (!assignee) return NextResponse.json({ success: false, message: 'Tasks can only be assigned to staff accounts.' }, { status: 400 });
    const task = await prisma.task.create({
      data: {
        title,
        description: String(body.description || '').trim(),
        actionType: String(body.actionType || 'general'),
        priority: body.priority || 'medium',
        status: body.status || 'assigned',
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        createdById: ownerId,
        assignedToId,
      },
      include: taskInclude,
    });
    return NextResponse.json({ success: true, task, message: 'Task assigned successfully.' }, { status: 201 });
  } catch (error) {
    console.error('Create task error:', error);
    return NextResponse.json({ success: false, message: 'Failed to assign task.' }, { status: 500 });
  }
}
