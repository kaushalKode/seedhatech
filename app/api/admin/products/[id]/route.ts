import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';

// PUT update product settings by admin
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();
    const { name, sellingPrice, status, isFeatured, inventory, warranty, condition, seo } = body;

    const updateFields: any = {};
    if (name) updateFields.name = name;
    if (sellingPrice !== undefined) updateFields.sellingPrice = Number(sellingPrice);
    if (status) updateFields.status = status;
    if (isFeatured !== undefined) updateFields.isFeatured = Boolean(isFeatured);
    if (inventory !== undefined) updateFields.inventory = Number(inventory);
    if (warranty !== undefined) updateFields.warranty = warranty;
    if (condition) updateFields.condition = condition;
    if (seo) updateFields.seo = seo;

    const product = await Product.findByIdAndUpdate(id, updateFields, { new: true });

    if (!product) {
      return NextResponse.json({ success: false, message: 'Product not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, product, message: 'Product updated successfully.' });
  } catch (error: any) {
    console.error('Update product by admin error:', error);
    return NextResponse.json({ success: false, message: 'Failed to update product details.' }, { status: 500 });
  }
}

// DELETE product
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const product = await Product.findByIdAndDelete(id);

    if (!product) {
      return NextResponse.json({ success: false, message: 'Product not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Product deleted successfully.' });
  } catch (error: any) {
    console.error('Delete product error:', error);
    return NextResponse.json({ success: false, message: 'Failed to delete product.' }, { status: 500 });
  }
}
