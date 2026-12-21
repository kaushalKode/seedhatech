import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Brand from '@/models/Brand';

// GET all brands
export async function GET() {
  try {
    await dbConnect();
    const brands = await Brand.find({}).populate('categories', 'name slug').sort({ name: 1 });
    return NextResponse.json({ success: true, brands });
  } catch (error: any) {
    console.error('Fetch brands error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch brands.' }, { status: 500 });
  }
}

// POST create brand
export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { name, slug, categories, image, isActive } = body;

    if (!name || !slug) {
      return NextResponse.json({ success: false, message: 'Name and slug are required.' }, { status: 400 });
    }

    const existing = await Brand.findOne({ slug });
    if (existing) {
      return NextResponse.json({ success: false, message: 'Brand slug already exists.' }, { status: 400 });
    }

    const brand = await Brand.create({
      name,
      slug,
      categories: categories || [],
      image: image || '',
      isActive: isActive !== undefined ? Boolean(isActive) : true
    });

    return NextResponse.json({ success: true, brand, message: 'Brand created successfully.' }, { status: 201 });
  } catch (error: any) {
    console.error('Create brand error:', error);
    return NextResponse.json({ success: false, message: 'Failed to create brand.' }, { status: 500 });
  }
}
