import React from 'react';
import { headers } from 'next/headers';
import dbConnect from '@/lib/db';
import VendorProduct from '@/models/VendorProduct';
import Category from '@/models/Category';
import VendorSubmissionsClient from '@/components/shared/VendorSubmissionsClient';

export const revalidate = 0;

export default async function VendorSubmissionsPage() {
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

  // Fetch vendor submissions
  const submissions = await VendorProduct.find({ vendorId })
    .populate('categoryId', 'name slug')
    .populate('brandId', 'name slug')
    .sort({ updatedAt: -1 });

  // Fetch active categories (for category selectors if editing)
  const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1 });

  // Serialise database documents
  const serialisedSubmissions = JSON.parse(JSON.stringify(submissions));
  const serialisedCategories = JSON.parse(JSON.stringify(categories));

  return (
    <VendorSubmissionsClient
      submissions={serialisedSubmissions}
      categories={serialisedCategories}
    />
  );
}

