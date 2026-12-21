import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import VendorProduct from '@/models/VendorProduct';
import Product from '@/models/Product';
import { updateVendorProduct } from '@/lib/prisma-compat';
import Settings from '@/models/Settings';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const adminId = request.headers.get('x-user-id');
    const { id } = await params;

    if (!adminId) {
      return NextResponse.json({ success: false, message: 'Admin not authenticated.' }, { status: 401 });
    }

    const submission = await VendorProduct.findById(id);
    if (!submission) {
      return NextResponse.json({ success: false, message: 'Vendor submission not found.' }, { status: 404 });
    }

    const body = await request.json();
    const { status, comment, sellingPrice, warranty, condition, name, isFeatured, inventory } = body;

    const validStatuses = ['under_review', 'needs_changes', 'rejected', 'approved'];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json({ success: false, message: 'Provide a valid status review: ' + validStatuses.join(', ') }, { status: 400 });
    }

    // Workflow validation
    let effectiveSellingPrice = sellingPrice;
    if (status === 'approved' && !effectiveSellingPrice) {
      const settings = await Settings.findOne();
      effectiveSellingPrice = Math.round(submission.expectedPrice * (1 + Number(settings?.platformFeePercent || 0) / 100));
    }
    if (status === 'approved') {
      if (!effectiveSellingPrice || !condition || !name) {
        return NextResponse.json({
          success: false,
          message: 'To approve a product, sellingPrice, condition and name are required.'
        }, { status: 400 });
      }
    }

    // Update vendor product status and append its audit event atomically at the
    // repository layer.
    const updatedSubmission = await updateVendorProduct(id, { status }, {
      status,
      updatedBy: adminId,
      comment: comment || `Status updated to ${status}.`
    });

    let product = null;

    if (status === 'approved') {
      // Generate unique slug
      const baseSlug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      const uniqueSlug = `${baseSlug}-${Date.now().toString().slice(-6)}`;

      // Create or update approved public Product listing
      product = await Product.findOneAndUpdate(
        { vendorProductId: submission._id },
        {
          vendorProductId: submission._id,
          vendorId: submission.vendorId?._id || submission.vendorId,
          categoryId: submission.categoryId?._id || submission.categoryId,
          brandId: submission.brandId?._id || submission.brandId,
          name,
          slug: uniqueSlug,
          sellingPrice: Number(effectiveSellingPrice),
          expectedPrice: submission.expectedPrice,
          dynamicValues: submission.dynamicValues,
          images: submission.images,
          status: 'active',
          isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : false,
          inventory: inventory !== undefined ? Number(inventory) : 1,
          warranty: warranty || 'No Warranty',
          condition,
          seo: {
            title: `Buy ${name} (Used - ${condition})`,
            description: `Quality pre-owned ${name}. Tested, inspected, includes ${warranty || 'no'} warranty.`
          }
        },
        { new: true, upsert: true }
      );
    } else {
      // If status changed from approved to something else, deactivate or remove public listing
      await Product.findOneAndDelete({ vendorProductId: submission._id });
    }

    return NextResponse.json({
      success: true,
      submission: updatedSubmission,
      product,
      message: status === 'approved' ? 'Submission approved and product is now live.' : `Submission updated to ${status}.`
    });

  } catch (error: any) {
    console.error('Admin review submission error:', error);
    return NextResponse.json({ success: false, message: 'Failed to complete review action.' }, { status: 500 });
  }
}
