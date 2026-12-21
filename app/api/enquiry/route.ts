import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import Product from '@/models/Product';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    await dbConnect();
    const body = await request.json();
    const { buyerInfo, productId, quantity } = body;

    if (!buyerInfo || !buyerInfo.name || !buyerInfo.email || !buyerInfo.phone || !buyerInfo.address || !productId) {
      return NextResponse.json({
        success: false,
        message: 'Provide complete buyer details (name, email, phone, address) and a valid productId.'
      }, { status: 400 });
    }

    const product = await Product.findById(productId);
    if (!product || product.status !== 'active') {
      return NextResponse.json({ success: false, message: 'Product is unavailable.' }, { status: 404 });
    }

    const qty = quantity && Number.isInteger(Number(quantity)) && Number(quantity) > 0 ? Number(quantity) : 1;
    if (qty > Number(product.inventory || 0)) {
      return NextResponse.json({ success: false, message: `Only ${product.inventory} item(s) are currently available.` }, { status: 409 });
    }
    const totalAmount = product.sellingPrice * qty;

    const createdOrder = await prisma.$transaction(async (tx) => {
      const reserved = await tx.product.updateMany({
        where: { id: product._id, status: 'active', inventory: { gte: qty } },
        data: { inventory: { decrement: qty } }
      });
      if (reserved.count !== 1) throw new Error('INVENTORY_UNAVAILABLE');
      return tx.order.create({
        data: {
          buyerName: buyerInfo.name,
          buyerEmail: buyerInfo.email,
          buyerPhone: buyerInfo.phone,
          buyerAddress: buyerInfo.address,
          totalAmount,
          status: 'pending',
          items: { create: [{ productId: product._id, price: product.sellingPrice, quantity: qty }] }
        }
      });
    }).catch((error) => {
      if (error instanceof Error && error.message === 'INVENTORY_UNAVAILABLE') return null;
      throw error;
    });

    if (!createdOrder) {
      return NextResponse.json({ success: false, message: 'The requested quantity is no longer available.' }, { status: 409 });
    }
    const order = await Order.findById(createdOrder.id);

    return NextResponse.json({
      success: true,
      order,
      message: 'Enquiry submitted successfully! The vendor will contact you shortly.'
    }, { status: 201 });

  } catch (error: any) {
    console.error('Submit enquiry error:', error);
    return NextResponse.json({ success: false, message: 'Failed to submit enquiry.' }, { status: 500 });
  }
}
