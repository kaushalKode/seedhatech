import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import { HelpCircle, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col justify-between">
      <Navbar />
      
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-20 text-center space-y-6">
        <div className="h-16 w-16 bg-neutral-100 rounded-2xl flex items-center justify-center text-neutral-400 border border-neutral-200/50 shadow-sm">
          <HelpCircle className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <span className="text-[10px] text-primary-600 font-extrabold uppercase tracking-widest font-mono">Error 404</span>
          <h1 className="text-2xl md:text-3xl font-black text-neutral-900 tracking-tight">Page Not Found</h1>
          <p className="text-xs text-neutral-400 font-semibold max-w-sm mx-auto">
            The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
          </p>
        </div>
        
        <div className="flex gap-4">
          <Link href="/" className="btn-primary py-2.5 px-6 text-xs font-semibold justify-center gap-1.5 shadow-sm">
            <ArrowLeft className="h-4 w-4" /> Go Home
          </Link>
          <Link href="/products" className="btn-secondary py-2.5 px-6 text-xs font-semibold justify-center">
            Browse Devices
          </Link>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
