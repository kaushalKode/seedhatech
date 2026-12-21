import { NextResponse } from 'next/server';
import { seedDatabase } from '@/lib/seed';
import { cookies } from 'next/headers';
import { verifyJWT } from '@/lib/auth';

export async function GET() {
  try {
    const token = (await cookies()).get('token')?.value;
    const session = token ? await verifyJWT(token) : null;
    if (session?.role !== 'admin') {
      return NextResponse.json({ success: false, message: 'Admin authentication required.' }, { status: 403 });
    }
    await seedDatabase();
    return NextResponse.json({
      success: true,
      message: 'Database seeded successfully with default categories, brands, schemas, templates, vendor, admin, and products.'
    });
  } catch (error: any) {
    console.error('Seeding API error:', error);
    return NextResponse.json({
      success: false,
      message: 'Database seeding failed.',
      error: error.message || error
    }, { status: 500 });
  }
}

export async function POST() {
  return GET();
}
