import React from 'react';
import dbConnect from '@/lib/db';
import VendorProduct from '@/models/VendorProduct';
import AdminSubmissionsClient from '@/components/shared/AdminSubmissionsClient';

export const revalidate = 0;

export default async function AdminSubmissionsPage() {
  await dbConnect();

  // Fetch all submissions (not drafts)
  const submissions = await VendorProduct.find({ status: { $ne: 'draft' } })
    .populate('vendorId', 'name email vendorDetails')
    .populate('categoryId', 'name')
    .populate('brandId', 'name')
    .sort({ updatedAt: -1 });

  // Serialise database documents
  const serialisedSubmissions = JSON.parse(JSON.stringify(submissions));

  return (
    <AdminSubmissionsClient submissions={serialisedSubmissions} />
  );
}

