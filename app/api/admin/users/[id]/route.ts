import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { updateUser } from '@/lib/prisma-compat';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();
    const { role, isVerified } = body;

    const user = await User.findById(id);
    if (!user) {
      return NextResponse.json({ success: false, message: 'User not found.' }, { status: 404 });
    }

    const updatedUser = await updateUser(id, {
      ...(role ? { role } : {}),
      ...(isVerified !== undefined ? { isVerified: Boolean(isVerified) } : {})
    });

    return NextResponse.json({
      success: true,
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        vendorDetails: updatedUser.vendorDetails
      },
      message: 'User updated successfully.'
    });

  } catch (error: any) {
    console.error('Update user detail error:', error);
    return NextResponse.json({ success: false, message: 'Failed to update user.' }, { status: 500 });
  }
}
