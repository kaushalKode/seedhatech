import React from 'react';
import { headers } from 'next/headers';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import VendorProfileForm from '@/components/shared/VendorProfileForm';

export const revalidate = 0;

export default async function VendorProfilePage() {
  await dbConnect();

  // Read vendorId from headers
  const headerList = await headers();
  const vendorId = headerList.get('x-user-id');

  if (!vendorId) {
    return (
      <div className="text-center py-10 bg-white border border-neutral-100 rounded-2xl text-neutral-400">
        Authentication required.
      </div>
    );
  }

  // Fetch vendor details
  const user = await User.findById(vendorId).select('-passwordHash');

  // Serialise database document
  const serialisedUser = JSON.parse(JSON.stringify(user));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-black text-neutral-900">Merchant Settings</h2>
        <p className="text-xs text-neutral-400 font-semibold">Manage store name, contact numbers, and fulfillment coordinates</p>
      </div>

      <VendorProfileForm user={serialisedUser} />
    </div>
  );
}

