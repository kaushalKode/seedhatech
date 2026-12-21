import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import VendorProduct from '@/models/VendorProduct';

// GET all submissions for Admin
export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const filter: any = {};
    if (status) {
      filter.status = status;
    } else {
      // By default, admin might want to see items that aren't drafts
      filter.status = { $ne: 'draft' };
    }

    const submissions = await VendorProduct.find(filter)
      .populate('vendorId', 'name email vendorDetails')
      .populate('categoryId', 'name slug')
      .populate('brandId', 'name slug')
      .sort({ updatedAt: -1 });

    return NextResponse.json({ success: true, submissions });
  } catch (error: any) {
    console.error('Fetch all submissions for admin error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch vendor submissions.' }, { status: 500 });
  }
}
