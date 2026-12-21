import React from 'react';
import dbConnect from '@/lib/db';
import Order from '@/models/Order';
import AdminOrdersClient from '@/components/shared/AdminOrdersClient';

export const revalidate = 0;

export default async function AdminOrdersPage() {
  await dbConnect();

  const orders = await Order.find({})
    .populate({
      path: 'items.productId',
      select: 'name slug images condition'
    })
    .sort({ createdAt: -1 });

  // Serialise database documents
  const serialisedOrders = JSON.parse(JSON.stringify(orders));

  return (
    <AdminOrdersClient orders={serialisedOrders} />
  );
}

