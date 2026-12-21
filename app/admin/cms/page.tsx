import React from 'react';
import dbConnect from '@/lib/db';
import HomepageContent from '@/models/HomepageContent';
import AdminCmsClient from '@/components/shared/AdminCmsClient';

export const revalidate = 0;

export default async function AdminCmsPage() {
  await dbConnect();

  let content = await HomepageContent.findOne({});
  if (!content) {
    content = await HomepageContent.create({
      heroSlides: [],
      featuredCategories: [],
      featuredProducts: [],
      services: [],
      faqs: [],
      testimonials: [],
      announcement: { text: '', isActive: false }
    });
  }

  // Serialise database documents
  const serialisedContent = JSON.parse(JSON.stringify(content));

  return (
    <AdminCmsClient content={serialisedContent} />
  );
}

