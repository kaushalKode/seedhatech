import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Settings from '@/models/Settings';

export async function GET() {
  try {
    await dbConnect();
    let settings = await Settings.findOne({});
    if (!settings) {
      settings = await Settings.create({});
    }
    return NextResponse.json({ success: true, settings });
  } catch (error: any) {
    console.error('Fetch settings error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch settings.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { siteName, contactEmail, contactPhone, whatsappNumber, businessAddress, platformFeePercent, maintenanceMode } = body;

    const parsedFee = platformFeePercent === undefined ? 0 : Number(platformFeePercent);
    if (!Number.isFinite(parsedFee) || parsedFee < 0 || parsedFee > 100) {
      return NextResponse.json({ success: false, message: 'Platform fee must be between 0 and 100 percent.' }, { status: 400 });
    }
    const settings = await Settings.findOneAndUpdate(
      {},
      {
        siteName,
        contactEmail,
        contactPhone,
        whatsappNumber,
        businessAddress,
        platformFeePercent: parsedFee,
        maintenanceMode: maintenanceMode !== undefined ? Boolean(maintenanceMode) : false
      },
      { new: true, upsert: true }
    );

    return NextResponse.json({ success: true, settings, message: 'Global settings updated successfully.' });
  } catch (error: any) {
    console.error('Save settings error:', error);
    return NextResponse.json({ success: false, message: 'Failed to save settings.' }, { status: 500 });
  }
}
