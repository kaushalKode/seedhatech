import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const staff = await prisma.user.findMany({
      where: { role: 'staff' },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json({ success: true, staff });
  } catch (error) {
    console.error('Fetch staff error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch staff.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!name || !email || password.length < 6) {
      return NextResponse.json({ success: false, message: 'Name, email, and a password of at least 6 characters are required.' }, { status: 400 });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ success: false, message: 'A user with this email already exists.' }, { status: 409 });
    const staff = await prisma.user.create({
      data: { name, email, passwordHash: await bcrypt.hash(password, 10), role: 'staff', isVerified: true },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    return NextResponse.json({ success: true, staff, message: 'Staff account created successfully.' }, { status: 201 });
  } catch (error) {
    console.error('Create staff error:', error);
    return NextResponse.json({ success: false, message: 'Failed to create staff account.' }, { status: 500 });
  }
}
