import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Brand from '@/models/Brand';

// PUT update brand
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();
    const { name, slug, categories, image, isActive } = body;

    if (!name || !slug) {
      return NextResponse.json({ success: false, message: 'Name and slug are required.' }, { status: 400 });
    }

    const existing = await Brand.findOne({ slug, _id: { $ne: id } });
    if (existing) {
      return NextResponse.json({ success: false, message: 'Brand slug already exists.' }, { status: 400 });
    }

    const brand = await Brand.findByIdAndUpdate(
      id,
      {
        name,
        slug,
        categories: categories || [],
        image: image || '',
        isActive: isActive !== undefined ? Boolean(isActive) : true
      },
      { new: true }
    );

    if (!brand) {
      return NextResponse.json({ success: false, message: 'Brand not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, brand, message: 'Brand updated successfully.' });
  } catch (error: any) {
    console.error('Update brand error:', error);
    return NextResponse.json({ success: false, message: 'Failed to update brand.' }, { status: 500 });
  }
}

// DELETE brand
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const brand = await Brand.findByIdAndDelete(id);

    if (!brand) {
      return NextResponse.json({ success: false, message: 'Brand not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Brand deleted successfully.' });
  } catch (error: any) {
    console.error('Delete brand error:', error);
    return NextResponse.json({ success: false, message: 'Failed to delete brand.' }, { status: 500 });
  }
}
