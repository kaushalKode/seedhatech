import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';

// GET all categories
export async function GET() {
  try {
    await dbConnect();
    const categories = await Category.find({}).sort({ displayOrder: 1, name: 1 });
    return NextResponse.json({ success: true, categories });
  } catch (error: any) {
    console.error('Fetch categories error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch categories.' }, { status: 500 });
  }
}

// POST create category
export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { name, slug, image, displayOrder, isActive } = body;

    if (!name || !slug) {
      return NextResponse.json({ success: false, message: 'Name and slug are required.' }, { status: 400 });
    }

    const existing = await Category.findOne({ slug });
    if (existing) {
      return NextResponse.json({ success: false, message: 'Category slug already exists.' }, { status: 400 });
    }

    const category = await Category.create({
      name,
      slug,
      image: image || '',
      displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
      isActive: isActive !== undefined ? Boolean(isActive) : true
    });

    return NextResponse.json({ success: true, category, message: 'Category created successfully.' }, { status: 201 });
  } catch (error: any) {
    console.error('Create category error:', error);
    return NextResponse.json({ success: false, message: 'Failed to create category.' }, { status: 500 });
  }
}
