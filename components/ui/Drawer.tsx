'use client';

import React, { useEffect, ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export default function Drawer({ isOpen, onClose, title, children, size = 'md' }: DrawerProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-neutral-950/60 transition-opacity duration-300 animate-in fade-in"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10 md:pl-0">
        {/* Drawer container: slides up on mobile, slides in from right on desktop */}
        <div 
          className={cn(
            "fixed inset-x-0 bottom-0 h-[85vh] md:h-full md:relative md:inset-y-0 md:left-auto md:right-0 bg-white border-t-4 border-t-primary-500 flex flex-col w-full z-10 transition-all duration-300 transform animate-in slide-in-from-bottom md:slide-in-from-right",
            size === 'sm' && "md:max-w-md",
            size === 'md' && "md:max-w-lg",
            size === 'lg' && "md:max-w-2xl"
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-white">
            {title ? (
              <div><p className="font-mono text-[9px] uppercase tracking-[0.16em] text-primary-700">SeedhaTech</p><h3 className="text-base font-bold text-neutral-900">{title}</h3></div>
            ) : (
              <div />
            )}
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-neutral-100 rounded-full transition-colors cursor-pointer text-neutral-500 hover:text-neutral-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 p-6 overflow-y-auto text-sm text-neutral-600">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
