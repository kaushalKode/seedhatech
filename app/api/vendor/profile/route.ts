import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { updateUser } from '@/lib/prisma-compat';

export async function GET(request: Request) {
  try {
    await dbConnect();
    const vendorId = request.headers.get('x-user-id');

    if (!vendorId) {
      return NextResponse.json({ success: false, message: 'Vendor not authenticated.' }, { status: 401 });
    }

    const user = await User.findById(vendorId).select('-passwordHash');
    if (!user) {
      return NextResponse.json({ success: false, message: 'Vendor profile not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, user });
  } catch (error: any) {
    console.error('Fetch vendor profile error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch profile.' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    await dbConnect();
    const vendorId = request.headers.get('x-user-id');

    if (!vendorId) {
      return NextResponse.json({ success: false, message: 'Vendor not authenticated.' }, { status: 401 });
    }

    const body = await request.json();
    const { name, businessName, phone, address } = body;

    const user = await User.findById(vendorId);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Vendor profile not found.' }, { status: 404 });
    }

    const updated = await updateUser(vendorId, {
      ...(name ? { name } : {}),
      ...(businessName ? { businessName } : {}),
      ...(phone ? { phone } : {}),
      ...(address !== undefined ? { address } : {})
    });

    return NextResponse.json({
      success: true,
      user: {
        id: updated._id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        vendorDetails: updated.vendorDetails
      },
      message: 'Profile updated successfully.'
    });

  } catch (error: any) {
    console.error('Update vendor profile error:', error);
    return NextResponse.json({ success: false, message: 'Failed to update profile.' }, { status: 500 });
  }
}
