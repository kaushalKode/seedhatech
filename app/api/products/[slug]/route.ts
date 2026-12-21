import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import CategorySchema from '@/models/CategorySchema';

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    await dbConnect();
    const { slug } = await params;

    const product = await Product.findOne({ slug, status: 'active' })
      .populate('categoryId', 'name slug image')
      .populate('brandId', 'name slug image')
      .populate({
        path: 'vendorId',
        select: 'name vendorDetails'
      });

    if (!product) {
      return NextResponse.json({ success: false, message: 'Product not found.' }, { status: 404 });
    }

    // Fetch the schema fields associated with this category
    const schema = await CategorySchema.findOne({ categoryId: product.categoryId._id });

    return NextResponse.json({
      success: true,
      product,
      schemaFields: schema ? schema.fields : []
    });
  } catch (error: any) {
    console.error('Fetch public product details error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch product details.' }, { status: 500 });
  }
}
