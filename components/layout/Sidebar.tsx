'use html';
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Smartphone, LogOut, ArrowLeft, Menu, X, LayoutDashboard, Compass, Inbox, ShoppingBag, Layers, Users, Settings, PlusCircle, User } from 'lucide-react';
import { cn } from '@/utils/cn';

const navigationIcons = {
  dashboard: LayoutDashboard,
  compass: Compass,
  inbox: Inbox,
  smartphone: Smartphone,
  shoppingBag: ShoppingBag,
  layers: Layers,
  users: Users,
  settings: Settings,
  plusCircle: PlusCircle,
  user: User,
};

export interface SidebarItem {
  label: string;
  href: string;
  icon: keyof typeof navigationIcons;
}

interface SidebarProps {
  items: SidebarItem[];
  roleTitle: string;
}

export default function Sidebar({ items, roleTitle }: SidebarProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile Top Header */}
      <div className="md:hidden sticky top-0 z-30 flex items-center justify-between bg-neutral-950 border-b border-neutral-800 px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-primary-600 text-neutral-950 rounded flex items-center justify-center">
            <Smartphone className="h-4.5 w-4.5" />
          </div>
          <span className="font-bold text-sm text-white tracking-tight">
            SeedhaTech <span className="text-xs text-neutral-400 font-semibold">({roleTitle})</span>
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 hover:bg-neutral-100 rounded-lg text-neutral-500 cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Backdrop for mobile */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-neutral-950/20 backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Navigation drawer sidebar */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 z-30 w-64 bg-neutral-950 border-r border-neutral-800 flex flex-col justify-between py-6 px-4 transition-transform duration-300 md:translate-x-0 md:sticky md:h-screen md:top-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="space-y-6">
          {/* Brand Logo & Context */}
          <div className="flex items-center justify-between px-3">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 bg-primary-600 text-neutral-950 rounded flex items-center justify-center">
                <Smartphone className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-extrabold text-sm text-white leading-none">SeedhaTech</h1>
                <span className="text-[10px] text-neutral-400 font-semibold">{roleTitle}</span>
              </div>
            </div>
          </div>

          <hr className="border-neutral-800 mx-2" />

          {/* Navigation links */}
          <nav className="space-y-1.5">
            {items.map((item) => {
              const Icon = navigationIcons[item.icon];
              const isActive = pathname === item.href || (item.href !== '/admin' && item.href !== '/vendor' && pathname.startsWith(item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded text-xs font-semibold text-neutral-400 hover:bg-neutral-900 hover:text-white transition-all duration-200",
                    isActive && "bg-primary-600 text-neutral-950 hover:bg-primary-600 hover:text-neutral-950"
                  )}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="space-y-3 px-2">
          {/* Back to Marketplace */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[11px] font-bold text-neutral-400 hover:text-primary-500 transition-colors px-2 py-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Storefront</span>
          </Link>

          <hr className="border-neutral-800" />

          {/* User Widget */}
          {user && (
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white leading-tight truncate max-w-[120px]">{user.name}</span>
                <span className="text-[10px] text-neutral-500 font-medium truncate max-w-[120px]">{user.email}</span>
              </div>
              <button
                onClick={logout}
                className="p-2 text-neutral-400 hover:text-primary-500 hover:bg-neutral-900 rounded cursor-pointer transition-colors"
                title="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
