import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import FieldTemplate from '@/models/FieldTemplate';

// DELETE template
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const template = await FieldTemplate.findByIdAndDelete(id);

    if (!template) {
      return NextResponse.json({ success: false, message: 'Template not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Template deleted successfully.' });
  } catch (error: any) {
    console.error('Delete template error:', error);
    return NextResponse.json({ success: false, message: 'Failed to delete template.' }, { status: 500 });
  }
}
