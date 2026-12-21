import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import prisma from '@/lib/prisma';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    const validStatuses = ['pending', 'confirmed', 'ready', 'delivered', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json({ success: false, message: 'Invalid order status: ' + validStatuses.join(', ') }, { status: 400 });
    }

    const current = await prisma.order.findUnique({ where: { id }, include: { items: true } });
    if (!current) {
      return NextResponse.json({ success: false, message: 'Order not found.' }, { status: 404 });
    }
    if (current.status !== 'cancelled' && status === 'cancelled') {
      await prisma.$transaction([
        ...current.items.map((item) => prisma.product.update({ where: { id: item.productId }, data: { inventory: { increment: item.quantity } } })),
        prisma.order.update({ where: { id }, data: { status } })
      ]);
    } else if (current.status === 'cancelled' && status !== 'cancelled') {
      for (const item of current.items) {
        const reserved = await prisma.product.updateMany({ where: { id: item.productId, status: 'active', inventory: { gte: item.quantity } }, data: { inventory: { decrement: item.quantity } } });
        if (reserved.count !== 1) {
          return NextResponse.json({ success: false, message: 'Insufficient inventory to reopen this cancelled order.' }, { status: 409 });
        }
      }
      await prisma.order.update({ where: { id }, data: { status } });
    } else {
      await prisma.order.update({ where: { id }, data: { status } });
    }
    const order = await Order.findById(id);

    if (!order) {
      return NextResponse.json({ success: false, message: 'Order not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, order, message: 'Order status updated successfully.' });
  } catch (error: any) {
    console.error('Update order status error:', error);
    return NextResponse.json({ success: false, message: 'Failed to update order status.' }, { status: 500 });
  }
}
