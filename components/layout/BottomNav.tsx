'use html';
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Home, Search, PlusCircle, User } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function BottomNav() {
  const { user } = useAuth();
  const pathname = usePathname();

  const links = [
    { label: 'Home', href: '/', icon: Home },
    { label: 'Browse', href: '/products', icon: Search },
    { label: 'Sell Device', href: '/vendor/submit', icon: PlusCircle },
    { 
      label: user ? 'Dashboard' : 'Sign In', 
      href: user 
        ? (user.role === 'admin' ? '/admin' : user.role === 'staff' ? '/staff' : '/vendor') 
        : '/auth/login', 
      icon: User 
    }
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-neutral-950 border-t border-neutral-800 px-6 py-2 pb-5 flex items-center justify-between">
      {links.map((link) => {
        const Icon = link.icon;
        const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));

        return (
          <Link
            key={link.label}
            href={link.href}
            className={cn(
              "flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-neutral-400 hover:text-white transition-colors w-16",
              isActive && "text-primary-600 font-bold"
            )}
          >
            <Icon className={cn("h-5 w-5 transition-transform duration-200", isActive && "scale-105")} />
            <span>{link.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
