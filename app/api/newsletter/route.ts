import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ success: false, message: 'Enter a valid email address.' }, { status: 400 });
    }
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      create: { email },
      update: { isActive: true }
    });
    return NextResponse.json({ success: true, message: 'You are subscribed to the latest listings.' }, { status: 201 });
  } catch (error) {
    console.error('Subscribe newsletter error:', error);
    return NextResponse.json({ success: false, message: 'Failed to subscribe.' }, { status: 500 });
  }
}
