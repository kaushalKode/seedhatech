import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import { verifyJWT } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
  try {
    await dbConnect();
    
    // Check if headers set by middleware are present
    const userId = request.headers.get('x-user-id');
    
    let targetUserId = userId;

    if (!targetUserId) {
      // Fallback: manually verify token if request bypassed middleware or direct call
      const cookieStore = await cookies();
      const token = cookieStore.get('token')?.value;
      if (token) {
        const decoded = await verifyJWT(token);
        if (decoded) {
          targetUserId = decoded.id;
        }
      }
    }

    if (!targetUserId) {
      return NextResponse.json(
        { success: false, message: 'Not authenticated.' },
        { status: 401 }
      );
    }

    const user = await User.findById(targetUserId).select('-passwordHash');
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      user
    });
  } catch (error: any) {
    console.error('Auth check error:', error);
    return NextResponse.json(
      { success: false, message: 'An internal server error occurred.' },
      { status: 500 }
    );
  }
}
