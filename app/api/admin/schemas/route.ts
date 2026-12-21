import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import CategorySchema from '@/models/CategorySchema';

// GET schema for a category
export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');

    if (!categoryId) {
      return NextResponse.json({ success: false, message: 'categoryId parameter is required.' }, { status: 400 });
    }

    const schema = await CategorySchema.findOne({ categoryId });
    
    if (!schema) {
      // Return empty fields array so the editor can start fresh
      return NextResponse.json({
        success: true,
        schema: { categoryId, fields: [] }
      });
    }

    return NextResponse.json({ success: true, schema });
  } catch (error: any) {
    console.error('Fetch schema error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch category schema.' }, { status: 500 });
  }
}

// POST create or update category schema
export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { categoryId, fields } = body;

    if (!categoryId || !Array.isArray(fields)) {
      return NextResponse.json({ success: false, message: 'categoryId and fields array are required.' }, { status: 400 });
    }

    // Sort fields by displayOrder before saving
    const sortedFields = [...fields].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

    const schema = await CategorySchema.findOneAndUpdate(
      { categoryId },
      { categoryId, fields: sortedFields },
      { new: true, upsert: true }
    );

    return NextResponse.json({ success: true, schema, message: 'Category schema saved successfully.' });
  } catch (error: any) {
    console.error('Save schema error:', error);
    return NextResponse.json({ success: false, message: 'Failed to save category schema.' }, { status: 500 });
  }
}
