import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const settings = await prisma.settings.findFirst({ select: { maintenanceMode: true, siteName: true } });
    return NextResponse.json({ success: true, maintenanceMode: Boolean(settings?.maintenanceMode), siteName: settings?.siteName || 'SeedhaTech' });
  } catch {
    return NextResponse.json({ success: true, maintenanceMode: false, siteName: 'SeedhaTech' });
  }
}
