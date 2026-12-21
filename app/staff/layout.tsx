import React from 'react';
import Sidebar from '@/components/layout/Sidebar';
import type { SidebarItem } from '@/components/layout/Sidebar';

export const metadata = { title: 'Staff Workspace | SeedhaTech', description: 'Complete owner-assigned operational tasks and submit action reports.' };

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  const items: SidebarItem[] = [
    { label: 'My Assigned Tasks', href: '/staff', icon: 'inbox' },
  ];
  return <div className="flex flex-col md:flex-row min-h-screen bg-neutral-50/50"><Sidebar items={items} roleTitle="Staff Workspace" /><main className="flex-1 p-6 md:p-10 overflow-x-hidden"><div className="max-w-6xl mx-auto space-y-8">{children}</div></main></div>;
}
