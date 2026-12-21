'use html';
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Menu, X, LogOut, LayoutDashboard, UserCheck, ShieldAlert, Search } from 'lucide-react';
import { cn } from '@/utils/cn';

interface NavbarProps {
  hasAnnouncement?: boolean;
}

export default function Navbar({ hasAnnouncement = false }: NavbarProps) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Monitor scroll for header background opacity
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on path changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { label: 'Smartphones', href: '/products?category=smartphones' },
    { label: 'Consoles', href: '/products?category=gaming-consoles' },
    { label: 'Cameras', href: '/products?category=cameras' },
    { label: 'Sell / Trade-In', href: '/vendor' }
  ];

  return (
    <header
      className={cn(
        "fixed left-0 right-0 z-40 w-full border-b border-neutral-800 bg-neutral-950",
        hasAnnouncement ? "top-10" : "top-0",
        scrolled ? "py-2" : "py-3"
      )}
    >
      <div className="max-w-7xl mx-auto px-5 lg:px-6 flex items-center gap-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group shrink-0" aria-label="SeedhaTech home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/seedhatech-horizontal-lockup.png" alt="SeedhaTech — Seedhi Deal. Smart Tech." className="w-[220px] h-12 object-contain" />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden xl:flex items-center gap-5 flex-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-[11px] font-medium text-neutral-300 hover:text-primary-500 transition-colors duration-200 whitespace-nowrap",
                pathname === link.href.split('?')[0] && "text-primary-500"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Authentication State */}
        <div className="hidden md:flex items-center gap-3 ml-auto">
          <Link href="/products" className="text-neutral-300 hover:text-primary-500 p-2" aria-label="Search products"><Search className="h-4 w-4" /></Link>
          {loading ? (
            <div className="h-9 w-24 bg-neutral-100 animate-pulse rounded-xl" />
          ) : user ? (
            <div className="flex items-center gap-3">
              {/* Dashboard Link */}
              <Link 
                href={user.role === 'admin' ? '/admin' : user.role === 'staff' ? '/staff' : '/vendor'}
                className="inline-flex flex-row items-center justify-center shrink-0 whitespace-nowrap border border-neutral-700 text-white h-9 py-1 px-3 text-xs font-semibold gap-1.5 hover:border-primary-500 hover:text-primary-500"
              >
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
                {user.role === 'admin' ? 'Owner Panel' : user.role === 'staff' ? 'Staff Tasks' : 'My Submissions'}
              </Link>
              
              {/* Profile/Role tag */}
              <div className="flex items-center gap-1 text-[10px] text-neutral-300 font-medium px-2.5 py-1 bg-neutral-900 border border-neutral-700 rounded-full">
                {user.role === 'admin' ? (
                  <>
                    <ShieldAlert className="h-3 w-3 text-primary-500" />
                    <span>Owner</span>
                  </>
                ) : user.role === 'staff' ? (
                  <>
                    <UserCheck className="h-3 w-3 text-primary-500" />
                    <span>Staff</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="h-3 w-3 text-emerald-500" />
                    <span>Vendor</span>
                  </>
                )}
              </div>

              {/* Logout button */}
              <button
                onClick={logout}
                className="p-2 hover:bg-neutral-800 text-neutral-300 hover:text-primary-500 rounded transition-all duration-200 cursor-pointer"
                title="Log Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/auth/login" className="text-xs font-semibold text-neutral-300 hover:text-white transition-colors px-3 py-2">
                Sign In
              </Link>
              <Link href="/auth/register" className="btn-accent h-9 py-1 px-4 text-xs font-semibold">
                Sell / Trade-In
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden ml-auto p-2 text-neutral-300 hover:text-primary-500 hover:bg-neutral-900 rounded transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="absolute inset-x-0 top-full z-30 bg-neutral-950 border-b border-neutral-800 p-6 space-y-6 flex flex-col md:hidden">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-semibold text-neutral-300 hover:text-primary-500 py-1 transition-colors",
                  pathname === link.href.split('?')[0] && "text-primary-500"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <hr className="border-neutral-800" />

          {/* Mobile Auth actions */}
          <div className="flex flex-col gap-3">
            {loading ? (
              <div className="h-10 w-full bg-neutral-100 animate-pulse rounded-xl" />
            ) : user ? (
              <div className="space-y-3">
                <div className="text-xs text-neutral-500 font-medium px-1">
                  Signed in as <span className="font-semibold text-white">{user.name}</span> ({user.role})
                </div>
                <Link 
                  href={user.role === 'admin' ? '/admin' : user.role === 'staff' ? '/staff' : '/vendor'}
                  className="inline-flex flex-row items-center justify-center gap-1.5 whitespace-nowrap w-full border border-neutral-700 text-white py-2.5 text-xs font-semibold"
                >
                  <LayoutDashboard className="h-4 w-4 shrink-0" />
                  Go to Dashboard
                </Link>
                <button
                  onClick={logout}
                  className="w-full btn-accent py-2.5 text-xs font-semibold justify-center"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link href="/auth/login" className="border border-neutral-700 text-white py-2.5 text-xs font-semibold justify-center">
                  Sign In
                </Link>
                <Link href="/auth/register" className="btn-primary py-2.5 text-xs font-semibold justify-center">
                  Join Vendor
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
