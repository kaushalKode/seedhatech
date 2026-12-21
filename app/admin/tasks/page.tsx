import React from 'react';
import prisma from '@/lib/prisma';
import AdminTasksClient from '@/components/shared/AdminTasksClient';

export const revalidate = 0;

export default async function AdminTasksPage() {
  const [staff, tasks] = await Promise.all([
    prisma.user.findMany({ where: { role: 'staff' }, select: { id: true, name: true, email: true }, orderBy: { name: 'asc' } }),
    prisma.task.findMany({ include: { assignedTo: { select: { id: true, name: true, email: true } }, reports: { include: { user: { select: { name: true } } }, orderBy: { createdAt: 'desc' } } }, orderBy: { updatedAt: 'desc' } }),
  ]);
  return <AdminTasksClient initialStaff={JSON.parse(JSON.stringify(staff))} initialTasks={JSON.parse(JSON.stringify(tasks))} />;
}
