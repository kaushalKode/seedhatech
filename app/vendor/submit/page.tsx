import React from 'react';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import VendorSubmitClient from '@/components/shared/VendorSubmitClient';

export const revalidate = 0;

export default async function VendorSubmitPage() {
  await dbConnect();

  // Fetch active categories
  const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1, name: 1 });

  // Serialise database documents
  const serialisedCategories = JSON.parse(JSON.stringify(categories));

  return (
    <VendorSubmitClient categories={serialisedCategories} />
  );
}

