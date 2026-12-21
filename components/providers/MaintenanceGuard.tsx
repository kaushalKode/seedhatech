'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export default function MaintenanceGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [maintenance, setMaintenance] = useState(false);
  const bypass = pathname.startsWith('/admin') || pathname.startsWith('/vendor') || pathname.startsWith('/staff') || pathname.startsWith('/auth') || pathname.startsWith('/api');

  useEffect(() => {
    if (bypass) return;
    fetch('/api/site-status').then((response) => response.json()).then((data) => setMaintenance(Boolean(data.maintenanceMode))).catch(() => setMaintenance(false));
  }, [bypass]);

  if (!bypass && maintenance) {
    return (
      <main className="min-h-screen bg-neutral-950 text-white flex items-center justify-center px-6 text-center">
        <div className="max-w-md space-y-4">
          <p className="text-xs uppercase tracking-[0.3em] text-primary-500">SeedhaTech</p>
          <h1 className="text-3xl font-black">We’ll be back shortly</h1>
          <p className="text-sm text-neutral-400">The storefront is temporarily unavailable while we complete maintenance. Vendor and administrator workspaces remain available.</p>
        </div>
      </main>
    );
  }
  return children;
}
