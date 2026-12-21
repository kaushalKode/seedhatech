import React from 'react';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import AdminProductsClient from '@/components/shared/AdminProductsClient';

export const revalidate = 0;

export default async function AdminProductsPage() {
  await dbConnect();

  const products = await Product.find({})
    .populate('categoryId', 'name slug')
    .populate('brandId', 'name slug')
    .sort({ createdAt: -1 });

  // Serialise database documents
  const serialisedProducts = JSON.parse(JSON.stringify(products));

  return (
    <AdminProductsClient products={serialisedProducts} />
  );
}

