import React from 'react';
import Sidebar from '@/components/layout/Sidebar';
import type { SidebarItem } from '@/components/layout/Sidebar';

export const metadata = {
  title: 'Owner Control Center | SeedhaTech',
  description: 'Manage categories, dynamic brand mappings, category schemas, and vendor products.'
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const adminNavItems: SidebarItem[] = [
    { label: 'Dashboard Overview', href: '/admin', icon: 'dashboard' },
    { label: 'PIM Configurations', href: '/admin/pim', icon: 'compass' },
    { label: 'Vendor Submissions', href: '/admin/vendor-submissions', icon: 'inbox' },
    { label: 'Live Catalog', href: '/admin/products', icon: 'smartphone' },
    { label: 'Order Enquiries', href: '/admin/orders', icon: 'shoppingBag' },
    { label: 'Homepage CMS', href: '/admin/cms', icon: 'layers' },
    { label: 'User Directory', href: '/admin/users', icon: 'users' },
    { label: 'Tasks & Reports', href: '/admin/tasks', icon: 'inbox' },
    { label: 'System Settings', href: '/admin/settings', icon: 'settings' }
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-neutral-50/50">
      {/* Sidebar Panel */}
      <Sidebar items={adminNavItems} roleTitle="Administrator" />

      {/* Main Panel Viewport */}
      <main className="flex-1 p-6 md:p-10 overflow-x-hidden">
        <div className="max-w-6xl mx-auto space-y-8">
          {children}
        </div>
      </main>
    </div>
  );
}
