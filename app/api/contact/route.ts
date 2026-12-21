import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message } = body;
    if (!name || !email || !subject || !message) {
      return NextResponse.json({ success: false, message: 'Name, email, subject and message are required.' }, { status: 400 });
    }
    const contactMessage = await prisma.contactMessage.create({ data: { name, email: String(email).toLowerCase(), subject, message } });
    return NextResponse.json({ success: true, messageId: contactMessage.id, message: 'Message received. Our support team will respond shortly.' }, { status: 201 });
  } catch (error) {
    console.error('Create contact message error:', error);
    return NextResponse.json({ success: false, message: 'Failed to send your message.' }, { status: 500 });
  }
}

