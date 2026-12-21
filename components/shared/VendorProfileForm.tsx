'use html';
'use client';

import React, { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { Save, User, Building, Phone, MapPin, BadgeCheck, ShieldAlert } from 'lucide-react';
import { cn } from '@/utils/cn';

interface VendorProfileFormProps {
  user: any;
}

export default function VendorProfileForm({ user: initialUser }: VendorProfileFormProps) {
  const { success, error } = useToast();
  const [formData, setFormData] = useState({
    name: initialUser.name || '',
    businessName: initialUser.vendorDetails?.businessName || '',
    phone: initialUser.vendorDetails?.phone || '',
    address: initialUser.vendorDetails?.address || ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await fetch('/api/vendor/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        success(data.message);
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Failed to update business profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl bg-white p-8 rounded-3xl border border-neutral-100 shadow-card">
      <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 border-l-2 border-neutral-900 pl-2 mb-2">Business Settings</h3>
      
      {/* Merchant verification banner */}
      <div className={cn(
        "p-4 rounded-xl border flex items-center gap-3 text-xs font-semibold",
        initialUser.vendorDetails?.isVerified 
          ? "bg-emerald-50 border-emerald-100 text-emerald-800"
          : "bg-amber-50 border-amber-100 text-amber-800"
      )}>
        {initialUser.vendorDetails?.isVerified ? (
          <>
            <BadgeCheck className="h-5 w-5 text-emerald-500 flex-shrink-0" />
            <div>
              <p>Certified Trade Merchant</p>
              <p className="text-[10px] text-emerald-500 font-medium">Your profile has been vetted and approved by SeedhaTech. Your listings are published directly.</p>
            </div>
          </>
        ) : (
          <>
            <ShieldAlert className="h-5 w-5 text-amber-500 flex-shrink-0 animate-bounce" />
            <div>
              <p>Verification Pending</p>
              <p className="text-[10px] text-amber-500 font-medium font-mono">Platform Admin is checking your registration records. Listings are reviewed before publishing.</p>
            </div>
          </>
        )}
      </div>

      {/* Input grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-neutral-700 block">Contact Name</label>
          <div className="relative">
            <User className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              className="input-field pl-10"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-neutral-700 block">Business Entity Name</label>
          <div className="relative">
            <Building className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              className="input-field pl-10"
              value={formData.businessName}
              onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
              required
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-neutral-700 block">Store Phone Line</label>
          <div className="relative">
            <Phone className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              className="input-field pl-10"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
            />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-bold text-neutral-700 block">Fulfillment/Pickup Address</label>
        <div className="relative">
          <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            className="input-field pl-10"
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            required
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="btn-accent px-6 py-2.5 text-xs font-bold gap-1 bg-neutral-900 text-white cursor-pointer hover:bg-neutral-800 disabled:opacity-50"
      >
        <Save className="h-4.5 w-4.5" /> {submitting ? 'Saving...' : 'Update Profile'}
      </button>
    </form>
  );
}
