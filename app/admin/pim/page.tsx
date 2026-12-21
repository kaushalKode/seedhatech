import React from 'react';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import Brand from '@/models/Brand';
import FieldTemplate from '@/models/FieldTemplate';
import PimWorkspaceClient from '@/components/shared/PimWorkspaceClient';

export const revalidate = 0;

export default async function AdminPimPage() {
  await dbConnect();

  // Fetch Categories
  const categories = await Category.find({}).sort({ displayOrder: 1, name: 1 });

  // Fetch Brands (with populated categories)
  const brands = await Brand.find({}).populate('categories', 'name slug').sort({ name: 1 });

  // Fetch Field Templates
  const templates = await FieldTemplate.find({}).sort({ name: 1 });

  // Serialise database documents before passing to client components to avoid warning logs
  const serialisedCategories = JSON.parse(JSON.stringify(categories));
  const serialisedBrands = JSON.parse(JSON.stringify(brands));
  const serialisedTemplates = JSON.parse(JSON.stringify(templates));

  return (
    <PimWorkspaceClient
      categories={serialisedCategories}
      brands={serialisedBrands}
      templates={serialisedTemplates}
    />
  );
}

