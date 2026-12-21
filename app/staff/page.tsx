import React from 'react';
import { headers } from 'next/headers';
import prisma from '@/lib/prisma';
import StaffTasksClient from '@/components/shared/StaffTasksClient';

export const revalidate = 0;

export default async function StaffPage() {
  const userId = (await headers()).get('x-user-id');
  const tasks = userId ? await prisma.task.findMany({ where: { assignedToId: userId }, include: { reports: { orderBy: { createdAt: 'desc' } } }, orderBy: { updatedAt: 'desc' } }) : [];
  return <StaffTasksClient initialTasks={JSON.parse(JSON.stringify(tasks))} />;
}
