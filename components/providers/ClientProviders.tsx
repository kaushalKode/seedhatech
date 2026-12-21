'use html';
'use client';

import React from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/components/ui/Toast';
import MaintenanceGuard from '@/components/providers/MaintenanceGuard';

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ToastProvider>
        <MaintenanceGuard>{children}</MaintenanceGuard>
      </ToastProvider>
    </AuthProvider>
  );
}
