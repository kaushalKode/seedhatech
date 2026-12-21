import React from 'react';
import Sidebar from '@/components/layout/Sidebar';
import type { SidebarItem } from '@/components/layout/Sidebar';

export const metadata = {
  title: 'Sell / Trade-In | SeedhaTech',
  description: 'Submit used electronics entries for verification and track approval statuses.'
};

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const vendorNavItems: SidebarItem[] = [
    { label: 'Dashboard Overview', href: '/vendor', icon: 'dashboard' },
    { label: 'Submit Product', href: '/vendor/submit', icon: 'plusCircle' },
    { label: 'My Listings', href: '/vendor/submissions', icon: 'inbox' },
    { label: 'Business Profile', href: '/vendor/profile', icon: 'user' }
  ];

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-neutral-50/50">
      {/* Sidebar Panel */}
      <Sidebar items={vendorNavItems} roleTitle="Merchant" />

      {/* Main Panel Viewport */}
      <main className="flex-1 p-6 md:p-10 overflow-x-hidden">
        <div className="max-w-6xl mx-auto space-y-8">
          {children}
        </div>
      </main>
    </div>
  );
}
