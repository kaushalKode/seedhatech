import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Brand from '@/models/Brand';
import CategorySchema from '@/models/CategorySchema';

// Return the PIM configuration a vendor needs to submit a product for one category.
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');

    if (!categoryId) {
      return NextResponse.json(
        { success: false, message: 'categoryId parameter is required.' },
        { status: 400 }
      );
    }

    await dbConnect();

    const [schema, brands] = await Promise.all([
      CategorySchema.findOne({ categoryId }),
      Brand.find({ categories: categoryId, isActive: true }).sort({ name: 1 }),
    ]);

    return NextResponse.json({
      success: true,
      schema: schema || { categoryId, fields: [] },
      brands,
    });
  } catch (error) {
    console.error('Fetch vendor product configuration error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to load product configuration.' },
      { status: 500 }
    );
  }
}
