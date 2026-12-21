'use html';
'use client';

import React, { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { ClipboardList, Mail, Phone, MapPin, CheckSquare, MessageSquare } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/formatDate';

interface AdminOrdersClientProps {
  orders: any[];
}

export default function AdminOrdersClient({ orders: initialOrders }: AdminOrdersClientProps) {
  const { success, error } = useToast();
  const [orders, setOrders] = useState(initialOrders);

  const handleStatusChange = async (id: string, nextStatus: string) => {
    try {
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json();
      if (data.success) {
        success('Order status updated!');
        setOrders(orders.map(o => o._id === id ? { ...o, status: nextStatus } : o));
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Failed to update status.');
    }
  };

  const statusColors: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
    ready: 'bg-violet-50 text-violet-700 border-violet-200',
    delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelled: 'bg-rose-50 text-rose-700 border-rose-200'
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl md:text-2xl font-black text-neutral-900 flex items-center gap-2">
          <ClipboardList className="h-6 w-6 text-neutral-800" /> Order Enquiries Log
        </h2>
        <p className="text-xs text-neutral-400 font-semibold">Track and process purchase enquiries and logistics statuses</p>
      </div>

      <div className="space-y-6">
        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-100 p-12 text-center text-neutral-400 text-xs shadow-card">
            No purchase enquiries received yet.
          </div>
        ) : (
          orders.map((order) => (
            <div key={order._id} className="bg-white rounded-2xl border border-neutral-100 shadow-card overflow-hidden">
              {/* Order Header */}
              <div className="bg-neutral-50 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-100">
                <div className="space-y-1">
                  <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">Ref ID: {order._id}</span>
                  <h4 className="text-xs font-bold text-neutral-850">
                    Received on: <span className="font-mono">{formatDate(order.createdAt)}</span>
                  </h4>
                </div>
                
                <div className="flex items-center gap-3">
                  <span className="text-sm font-black text-neutral-950 font-mono">₹{order.totalAmount}</span>
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className={cn(
                      "px-3 py-1.5 border rounded-lg text-[10px] font-extrabold uppercase focus:outline-none cursor-pointer",
                      statusColors[order.status]
                    )}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="ready">Ready</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              {/* Order Body Grid */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
                {/* Buyer contact Card */}
                <div className="space-y-3">
                  <h5 className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Buyer Information</h5>
                  <div className="bg-neutral-50 p-4 border border-neutral-100 rounded-xl space-y-2 text-neutral-600 font-medium">
                    <p className="font-bold text-neutral-900">{order.buyerInfo?.name}</p>
                    <p className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {order.buyerInfo?.email}</p>
                    <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {order.buyerInfo?.phone}</p>
                    <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> {order.buyerInfo?.address}</p>
                  </div>
                </div>

                {/* Items details */}
                <div className="space-y-3">
                  <h5 className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Requested Items</h5>
                  <div className="divide-y divide-neutral-50">
                    {order.items?.map((item: any, idx: number) => (
                      <div key={idx} className="py-2.5 flex items-center justify-between first:pt-0 last:pb-0">
                        <div className="space-y-0.5">
                          <span className="font-bold text-neutral-900">{item.productId?.name || 'Deleted Product'}</span>
                          <p className="text-[10px] text-neutral-400 font-semibold">Qty: {item.quantity} | Cond: {item.productId?.condition?.replace('_', ' ') || 'good'}</p>
                        </div>
                        <span className="font-mono font-bold text-neutral-900">₹{item.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
