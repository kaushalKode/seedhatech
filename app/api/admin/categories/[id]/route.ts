import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';

// PUT update category
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();
    const { name, slug, image, displayOrder, isActive } = body;

    if (!name || !slug) {
      return NextResponse.json({ success: false, message: 'Name and slug are required.' }, { status: 400 });
    }

    // Check slug duplicate (excluding self)
    const existing = await Category.findOne({ slug, _id: { $ne: id } });
    if (existing) {
      return NextResponse.json({ success: false, message: 'Category slug already exists.' }, { status: 400 });
    }

    const category = await Category.findByIdAndUpdate(
      id,
      {
        name,
        slug,
        image: image || '',
        displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
        isActive: isActive !== undefined ? Boolean(isActive) : true
      },
      { new: true }
    );

    if (!category) {
      return NextResponse.json({ success: false, message: 'Category not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, category, message: 'Category updated successfully.' });
  } catch (error: any) {
    console.error('Update category error:', error);
    return NextResponse.json({ success: false, message: 'Failed to update category.' }, { status: 500 });
  }
}

// DELETE category
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const category = await Category.findByIdAndDelete(id);

    if (!category) {
      return NextResponse.json({ success: false, message: 'Category not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Category deleted successfully.' });
  } catch (error: any) {
    console.error('Delete category error:', error);
    return NextResponse.json({ success: false, message: 'Failed to delete category.' }, { status: 500 });
  }
}
