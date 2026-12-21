'use client';

import React, { useEffect, ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export default function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  // Prevent background scroll when modal is open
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-neutral-950/60 transition-opacity duration-300 animate-in fade-in"
        onClick={onClose}
      />
      
      {/* Content Container */}
      <div 
        className={cn(
          "bg-white w-full border border-neutral-300 border-t-4 border-t-primary-500 flex flex-col relative z-10 overflow-hidden max-h-[90vh] transition-all duration-300 transform animate-in zoom-in-95",
          size === 'sm' && "max-w-md",
          size === 'md' && "max-w-lg",
          size === 'lg' && "max-w-2xl",
          size === 'xl' && "max-w-4xl"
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

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto flex-1 text-sm text-neutral-600">
          {children}
        </div>
      </div>
    </div>
  );
}
