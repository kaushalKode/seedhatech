import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import FieldTemplate from '@/models/FieldTemplate';

// GET all templates
export async function GET() {
  try {
    await dbConnect();
    const templates = await FieldTemplate.find({}).sort({ name: 1 });
    return NextResponse.json({ success: true, templates });
  } catch (error: any) {
    console.error('Fetch templates error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch templates.' }, { status: 500 });
  }
}

// POST create template
export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { name, description, fields } = body;

    if (!name || !Array.isArray(fields)) {
      return NextResponse.json({ success: false, message: 'Name and fields array are required.' }, { status: 400 });
    }

    const existing = await FieldTemplate.findOne({ name });
    if (existing) {
      return NextResponse.json({ success: false, message: 'Template name already exists.' }, { status: 400 });
    }

    // Sort fields by displayOrder
    const sortedFields = [...fields].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

    const template = await FieldTemplate.create({
      name,
      description: description || '',
      fields: sortedFields
    });

    return NextResponse.json({ success: true, template, message: 'Template created successfully.' }, { status: 201 });
  } catch (error: any) {
    console.error('Create template error:', error);
    return NextResponse.json({ success: false, message: 'Failed to create template.' }, { status: 500 });
  }
}
