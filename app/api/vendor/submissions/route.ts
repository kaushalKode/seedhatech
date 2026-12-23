import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import VendorProduct from '@/models/VendorProduct';
import CategorySchema from '@/models/CategorySchema';
import Brand from '@/models/Brand';

// GET all submissions for the logged-in vendor
export async function GET(request: Request) {
  try {
    await dbConnect();
    const vendorId = request.headers.get('x-user-id');

    if (!vendorId) {
      return NextResponse.json({ success: false, message: 'Vendor not authenticated.' }, { status: 401 });
    }

    const submissions = await VendorProduct.find({ vendorId })
      .populate('categoryId', 'name slug')
      .populate('brandId', 'name slug')
      .sort({ createdAt: -1 });

    return NextResponse.json({ success: true, submissions });
  } catch (error: any) {
    console.error('Fetch vendor submissions error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch submissions.' }, { status: 500 });
  }
}

// POST submit/create product by vendor
export async function POST(request: Request) {
  try {
    await dbConnect();
    const vendorId = request.headers.get('x-user-id');

    if (!vendorId) {
      return NextResponse.json({ success: false, message: 'Vendor not authenticated.' }, { status: 401 });
    }

    const body = await request.json();
    const { categoryId, brandId, expectedPrice, dynamicValues, images, remarks, visitLocation, preferredVisitDate, preferredVisitTime } = body;

    if (!categoryId || !brandId || expectedPrice === undefined) {
      return NextResponse.json({ success: false, message: 'Category, Brand and Expected Price are required.' }, { status: 400 });
    }
    if (!String(visitLocation || '').trim() || !preferredVisitDate || !preferredVisitTime) {
      return NextResponse.json({ success: false, message: 'Visit location, preferred date and preferred time are required.' }, { status: 400 });
    }

    const numericPrice = Number(expectedPrice);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return NextResponse.json({ success: false, message: 'Expected Price must be a positive number.' }, { status: 400 });
    }
    const brand = await Brand.findById(brandId);
    if (!brand || !(brand.categories || []).some((category: any) => (category._id || category) === categoryId)) {
      return NextResponse.json({ success: false, message: 'The selected brand is not mapped to this category.' }, { status: 400 });
    }
    const schema = await CategorySchema.findOne({ categoryId });
    const values = dynamicValues || {};
    for (const field of schema?.fields || []) {
      if (field.required && (values[field.name] === undefined || values[field.name] === '' || (Array.isArray(values[field.name]) && values[field.name].length === 0))) {
        return NextResponse.json({ success: false, message: `${field.label} is required.` }, { status: 400 });
      }
      if (field.type === 'number' && values[field.name] !== undefined && Number.isNaN(Number(values[field.name]))) {
        return NextResponse.json({ success: false, message: `${field.label} must be a number.` }, { status: 400 });
      }
      if ((field.type === 'dropdown' || field.type === 'radio') && field.options?.length && values[field.name] !== undefined && !field.options.includes(values[field.name])) {
        return NextResponse.json({ success: false, message: `${field.label} contains an invalid option.` }, { status: 400 });
      }
    }

    const submissionStatus = 'submitted';

    const submission = await VendorProduct.create({
      vendorId,
      categoryId,
      brandId,
      status: submissionStatus,
      expectedPrice: numericPrice,
      dynamicValues: dynamicValues || {},
      images: images || [],
      remarks: remarks || '',
      visitLocation: String(visitLocation).trim(),
      preferredVisitDate,
      preferredVisitTime,
      approvalHistory: [
        {
          status: submissionStatus,
          updatedBy: vendorId as any,
          comment: submissionStatus === 'submitted' ? 'Product submitted for admin review.' : 'Draft created.'
        }
      ]
    });

    return NextResponse.json({
      success: true,
      submission,
      message: submissionStatus === 'submitted' ? 'Product submitted successfully!' : 'Draft saved successfully.'
    }, { status: 201 });

  } catch (error: any) {
    console.error('Create vendor submission error:', error);
    return NextResponse.json({ success: false, message: 'Failed to create submission.' }, { status: 500 });
  }
}
