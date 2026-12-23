import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import VendorProduct from '@/models/VendorProduct';
import { updateVendorProduct } from '@/lib/prisma-compat';
import CategorySchema from '@/models/CategorySchema';
import Brand from '@/models/Brand';

// GET single vendor product submission
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const vendorId = request.headers.get('x-user-id');
    const { id } = await params;

    if (!vendorId) {
      return NextResponse.json({ success: false, message: 'Vendor not authenticated.' }, { status: 401 });
    }

    const submission = await VendorProduct.findOne({ _id: id, vendorId })
      .populate('categoryId', 'name slug')
      .populate('brandId', 'name slug');

    if (!submission) {
      return NextResponse.json({ success: false, message: 'Submission not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, submission });
  } catch (error: any) {
    console.error('Fetch vendor submission detail error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch submission details.' }, { status: 500 });
  }
}

// PUT edit submission (if draft or needs_changes)
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const vendorId = request.headers.get('x-user-id');
    const { id } = await params;

    if (!vendorId) {
      return NextResponse.json({ success: false, message: 'Vendor not authenticated.' }, { status: 401 });
    }

    const submission = await VendorProduct.findOne({ _id: id, vendorId });

    if (!submission) {
      return NextResponse.json({ success: false, message: 'Submission not found.' }, { status: 404 });
    }

    // Only allow edit in draft or needs_changes status
    if (submission.status !== 'draft' && submission.status !== 'needs_changes') {
      return NextResponse.json({
        success: false,
        message: 'Cannot edit a submission that has already been submitted or approved.'
      }, { status: 400 });
    }

    const body = await request.json();
    const { categoryId, brandId, expectedPrice, dynamicValues, images, remarks, status, visitLocation, preferredVisitDate, preferredVisitTime } = body;

    const effectiveCategoryId = categoryId || submission.categoryId?._id || submission.categoryId;
    if (brandId) {
      const brand = await Brand.findById(brandId);
      if (!brand || !(brand.categories || []).some((category: any) => (category._id || category) === effectiveCategoryId)) {
        return NextResponse.json({ success: false, message: 'The selected brand is not mapped to this category.' }, { status: 400 });
      }
    }
    const schema = await CategorySchema.findOne({ categoryId: effectiveCategoryId });
    const values = dynamicValues || submission.dynamicValues || {};
    for (const field of schema?.fields || []) {
      if (field.required && (values[field.name] === undefined || values[field.name] === '' || (Array.isArray(values[field.name]) && values[field.name].length === 0))) {
        return NextResponse.json({ success: false, message: `${field.label} is required.` }, { status: 400 });
      }
    }

    const nextStatus = status === 'submitted' ? 'submitted' : submission.status;
    if (nextStatus === 'submitted' && !String(visitLocation ?? submission.visitLocation ?? '').trim()) {
      return NextResponse.json({ success: false, message: 'Visit location is required.' }, { status: 400 });
    }
    if (nextStatus === 'submitted' && !(preferredVisitDate ?? submission.preferredVisitDate) ) {
      return NextResponse.json({ success: false, message: 'Preferred visit date is required.' }, { status: 400 });
    }
    if (nextStatus === 'submitted' && !(preferredVisitTime ?? submission.preferredVisitTime)) {
      return NextResponse.json({ success: false, message: 'Preferred visit time is required.' }, { status: 400 });
    }
    const updateData: Record<string, unknown> = {
      ...(categoryId ? { categoryId } : {}),
      ...(brandId ? { brandId } : {}),
      ...(expectedPrice !== undefined ? { expectedPrice: Number(expectedPrice) } : {}),
      ...(dynamicValues ? { dynamicValues } : {}),
      ...(images ? { images } : {}),
      ...(remarks !== undefined ? { remarks } : {}),
      ...(visitLocation !== undefined ? { visitLocation: String(visitLocation).trim() } : {}),
      ...(preferredVisitDate !== undefined ? { preferredVisitDate } : {}),
      ...(preferredVisitTime !== undefined ? { preferredVisitTime } : {}),
      status: nextStatus
    };
    const updated = await updateVendorProduct(
      id,
      updateData,
      nextStatus !== submission.status
        ? { status: nextStatus, updatedBy: vendorId, comment: 'Product updated and re-submitted for review.' }
        : undefined
    );

    return NextResponse.json({
      success: true,
      submission: updated,
      message: nextStatus === 'submitted' ? 'Product submitted successfully!' : 'Draft updated successfully.'
    });

  } catch (error: any) {
    console.error('Update vendor submission error:', error);
    return NextResponse.json({ success: false, message: 'Failed to update submission.' }, { status: 500 });
  }
}
