import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import CategorySchema from '@/models/CategorySchema';
import Settings from '@/models/Settings';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import ProductDetailClient from '@/components/shared/ProductDetailClient';
import { ChevronRight } from 'lucide-react';

export const revalidate = 0;

interface ProductDetailPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  await dbConnect();
  const { slug } = await params;
  const product = await Product.findOne({ slug, status: 'active' });
  if (!product) return { title: 'Product not found | SeedhaTech' };
  return {
    title: product.seo?.title || `${product.name} | SeedhaTech`,
    description: product.seo?.description || `View the inspected pre-owned ${product.name} listing on SeedhaTech.`
  };
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  await dbConnect();
  
  const { slug } = await params;

  // Fetch product
  const product = await Product.findOne({ slug, status: 'active' })
    .populate('categoryId', 'name slug image')
    .populate('brandId', 'name slug image')
    .populate({
      path: 'vendorId',
      select: 'name email vendorDetails'
    });

  if (!product) {
    notFound();
  }

  // Fetch PIM specifications schema fields for this category
  const schema = await CategorySchema.findOne({ categoryId: product.categoryId._id });
  const schemaFields = schema ? schema.fields : [];

  // Fetch related products (same category, active, limit 4, excluding current product)
  const relatedProducts = await Product.find({
    categoryId: product.categoryId._id,
    _id: { $ne: product._id },
    status: 'active'
  })
  .limit(4);

  // Fetch site settings for contact support
  let settings = await Settings.findOne({});
  if (!settings) {
    settings = {
      contactPhone: '+1 (555) 019-2834',
      whatsappNumber: '+15550192834'
    } as any;
  }

  // Serialise database documents before passing to Client Components to avoid JSON warning logs
  const serialisedProduct = JSON.parse(JSON.stringify(product));
  const serialisedSchemaFields = JSON.parse(JSON.stringify(schemaFields));
  const serialisedRelatedProducts = JSON.parse(JSON.stringify(relatedProducts));

  return (
    <div className="min-h-screen bg-neutral-50/50 pb-24 md:pb-12">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 pt-24 md:pt-28">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-6">
          <Link href="/" className="hover:text-neutral-900">Home</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href="/products" className="hover:text-neutral-900">Explore</Link>
          <ChevronRight className="h-3 w-3" />
          <Link href={`/products?category=${product.categoryId.slug}`} className="hover:text-neutral-900">
            {product.categoryId.name}
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-neutral-600 line-clamp-1">{product.name}</span>
        </div>

        {/* Client details engine */}
        <ProductDetailClient
          product={serialisedProduct}
          schemaFields={serialisedSchemaFields}
          relatedProducts={serialisedRelatedProducts}
          supportContact={{
            phone: settings.contactPhone,
            whatsapp: settings.whatsappNumber
          }}
        />
      </div>

      <BottomNav />
    </div>
  );
}

