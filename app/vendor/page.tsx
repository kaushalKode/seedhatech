import React from 'react';
import Link from 'next/link';
import { headers } from 'next/headers';
import dbConnect from '@/lib/db';
import VendorProduct from '@/models/VendorProduct';
import { PlusCircle, Inbox, User, AlertCircle, ArrowUpRight, HelpCircle, CheckCircle } from 'lucide-react';

export const revalidate = 0;

export default async function VendorDashboard() {
  await dbConnect();

  // Read vendorId from headers
  const headerList = await headers();
  const vendorId = headerList.get('x-user-id');

  if (!vendorId) {
    return (
      <div className="text-center py-10 bg-white border border-neutral-100 rounded-2xl text-neutral-400">
        Authentication mismatch. Please try logging in again.
      </div>
    );
  }

  // Count metrics
  const draftCount = await VendorProduct.countDocuments({ vendorId, status: 'draft' });
  const submittedCount = await VendorProduct.countDocuments({ vendorId, status: 'submitted' });
  const approvedCount = await VendorProduct.countDocuments({ vendorId, status: 'approved' });
  const needsChangesCount = await VendorProduct.countDocuments({ vendorId, status: 'needs_changes' });

  const stats = [
    { label: 'Saved Drafts', count: draftCount, color: 'text-neutral-500 bg-neutral-50 border-neutral-200' },
    { label: 'Submitted Reviews', count: submittedCount, color: 'text-amber-700 bg-amber-50 border-amber-200' },
    { label: 'Approved & Live', count: approvedCount, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
    { label: 'Action Required', count: needsChangesCount, color: 'text-violet-700 bg-violet-50 border-violet-200' }
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-neutral-900">Merchant Center</h2>
          <p className="text-xs text-neutral-400 font-semibold">Submit pre-owned devices, check audit feedback, and track sales</p>
        </div>
        
        <Link href="/vendor/submit" className="btn-primary py-2.5 px-4 text-xs font-bold gap-1 self-start">
          <PlusCircle className="h-4 w-4" /> Submit New Item
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-card flex flex-col justify-between h-28">
            <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">{stat.label}</span>
            <div className="flex items-baseline justify-between mt-2">
              <h3 className="text-2xl font-black text-neutral-950 leading-none">{stat.count}</h3>
              <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-lg border uppercase ${stat.color}`}>
                Items
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Workflow Explanation card */}
      <div className="bg-white p-8 rounded-3xl border border-neutral-100 shadow-card grid grid-cols-1 md:grid-cols-3 gap-8">
        
        <div className="space-y-2">
          <div className="h-9 w-9 bg-neutral-100 text-neutral-800 rounded-xl flex items-center justify-center font-bold text-xs">
            1
          </div>
          <h4 className="text-xs font-bold text-neutral-900">Submit Specifications</h4>
          <p className="text-[11px] text-neutral-400 font-semibold leading-relaxed">
            Select a device category. The system loads custom PIM schema fields. Input exact IMEI, battery cycles, and physical condition.
          </p>
        </div>

        <div className="space-y-2">
          <div className="h-9 w-9 bg-neutral-100 text-neutral-800 rounded-xl flex items-center justify-center font-bold text-xs">
            2
          </div>
          <h4 className="text-xs font-bold text-neutral-900">Admin Review Check</h4>
          <p className="text-[11px] text-neutral-400 font-semibold leading-relaxed">
            Our platform admin audits the IMEI validation and logs. They will approve the item, reject it, or request changes if photos are blurry.
          </p>
        </div>

        <div className="space-y-2">
          <div className="h-9 w-9 bg-neutral-100 text-neutral-800 rounded-xl flex items-center justify-center font-bold text-xs">
            3
          </div>
          <h4 className="text-xs font-bold text-neutral-900">Published to Storefront</h4>
          <p className="text-[11px] text-neutral-400 font-semibold leading-relaxed">
            Upon approval, the system assigns markup selling fees and publishes the item in the public browse catalog, covered with store warranty.
          </p>
        </div>

      </div>
    </div>
  );
}
