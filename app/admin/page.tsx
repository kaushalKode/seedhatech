import React from 'react';
import Link from 'next/link';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import VendorProduct from '@/models/VendorProduct';
import Order from '@/models/Order';
import User from '@/models/User';
import { Smartphone, Inbox, ShoppingBag, Users, ChevronRight, CheckCircle, Clock } from 'lucide-react';

export const revalidate = 0;

export default async function AdminDashboard() {
  await dbConnect();

  // Fetch counts
  const liveCount = await Product.countDocuments({ status: 'active' });
  const pendingSubmissions = await VendorProduct.countDocuments({ status: 'submitted' });
  const totalOrders = await Order.countDocuments({});
  const totalVendors = await User.countDocuments({ role: 'vendor' });

  // Fetch recent pending submissions
  const recentPending = await VendorProduct.find({ status: 'submitted' })
    .populate('vendorId', 'name vendorDetails')
    .populate('categoryId', 'name')
    .populate('brandId', 'name')
    .sort({ updatedAt: -1 })
    .limit(5);

  const stats = [
    { label: 'Live Catalog Products', count: liveCount, icon: Smartphone, color: 'text-neutral-900 bg-neutral-100' },
    { label: 'Pending Reviews', count: pendingSubmissions, icon: Inbox, color: 'text-amber-700 bg-amber-50 border-amber-100' },
    { label: 'Order Enquiries', count: totalOrders, icon: ShoppingBag, color: 'text-blue-700 bg-blue-50 border-blue-100' },
    { label: 'Registered Merchants', count: totalVendors, icon: Users, color: 'text-emerald-700 bg-emerald-50 border-emerald-100' }
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-xl md:text-2xl font-black text-neutral-900">Dashboard Overview</h2>
        <p className="text-xs text-neutral-400 font-semibold">Real-time metrics tracking catalog, submissions and orders</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-card flex flex-col justify-between h-32">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">{stat.label}</span>
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center border ${stat.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <h3 className="text-2xl font-black text-neutral-950 mt-4 leading-none">{stat.count}</h3>
            </div>
          );
        })}
      </div>

      {/* Layout Content columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Submissions review quicklist */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-neutral-100 shadow-card space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-neutral-900">Recent Submissions Pending Review</h3>
              <p className="text-[11px] text-neutral-400 font-medium font-mono">Merchants waiting for price assignment and approval</p>
            </div>
            <Link href="/admin/vendor-submissions" className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-0.5">
              Review List <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-neutral-50">
            {recentPending.length === 0 ? (
              <div className="text-center py-12 text-neutral-400 text-xs">
                <CheckCircle className="h-8 w-8 mx-auto text-emerald-500 mb-2" />
                Inbox is clean! All submissions reviewed.
              </div>
            ) : (
              recentPending.map((sub: any) => (
                <div key={sub._id.toString()} className="flex items-center justify-between py-4 text-xs">
                  <div className="space-y-1">
                    <span className="font-bold text-neutral-900 hover:underline">
                      {sub.brandId?.name} device entry ({sub.categoryId?.name})
                    </span>
                    <p className="text-[10px] text-neutral-400 font-semibold">
                      Submitted by: {sub.vendorId?.vendorDetails?.businessName || sub.vendorId?.name}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-neutral-900 font-mono">₹{sub.expectedPrice}</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 border border-amber-200 text-amber-700 rounded-lg text-[10px] font-bold">
                      <Clock className="h-2.5 w-2.5" /> Pending
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Platform Quick links */}
        <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-card space-y-4">
          <h3 className="text-sm font-bold text-neutral-900">Merchant Settings & PIM</h3>
          <p className="text-[11px] text-neutral-400 font-medium leading-relaxed">Direct shortcuts to configure validation constraints, attribute definitions, and visual category schemas.</p>
          
          <div className="space-y-2.5 pt-2 flex flex-col">
            <Link href="/admin/pim" className="btn-secondary py-2.5 text-xs font-semibold justify-center bg-neutral-50 hover:bg-neutral-100">
              Open PIM Workspace
            </Link>
            <Link href="/admin/cms" className="btn-secondary py-2.5 text-xs font-semibold justify-center">
              Manage Home CMS Content
            </Link>
            <Link href="/admin/users" className="btn-secondary py-2.5 text-xs font-semibold justify-center">
              Merchant Approvals
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
