import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import HomepageContent from '@/models/HomepageContent';

// GET homepage content
export async function GET() {
  try {
    await dbConnect();
    let content = await HomepageContent.findOne({});
    
    if (!content) {
      // Create default empty document if none exists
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

    return NextResponse.json({ success: true, content });
  } catch (error: any) {
    console.error('Fetch homepage CMS error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch homepage content.' }, { status: 500 });
  }
}

// POST update homepage content
export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { heroSlides, featuredCategories, featuredProducts, services, faqs, testimonials, announcement } = body;

    const content = await HomepageContent.findOneAndUpdate(
      {},
      {
        heroSlides,
        featuredCategories,
        featuredProducts,
        services,
        faqs,
        testimonials,
        announcement
      },
      { new: true, upsert: true }
    );

    return NextResponse.json({ success: true, content, message: 'Homepage content saved successfully.' });
  } catch (error: any) {
    console.error('Save homepage CMS error:', error);
    return NextResponse.json({ success: false, message: 'Failed to save homepage content.' }, { status: 500 });
  }
}
