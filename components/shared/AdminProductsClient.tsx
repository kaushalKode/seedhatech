'use html';
'use client';

import React, { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { ToggleLeft, ToggleRight, Trash2, ShieldCheck, Heart, Power, Smartphone, Star } from 'lucide-react';
import { cn } from '@/utils/cn';

interface AdminProductsClientProps {
  products: any[];
}

export default function AdminProductsClient({ products: initialProducts }: AdminProductsClientProps) {
  const { success, error } = useToast();
  const [products, setProducts] = useState(initialProducts);

  const toggleFeatured = async (id: string, current: boolean) => {
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFeatured: !current })
      });
      const data = await res.json();
      if (data.success) {
        success(`Product ${!current ? 'featured' : 'unfeatured'}!`);
        setProducts(products.map(p => p._id === id ? { ...p, isFeatured: !current } : p));
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Operation failed.');
    }
  };

  const toggleStatus = async (id: string, current: string) => {
    const nextStatus = current === 'active' ? 'inactive' : 'active';
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json();
      if (data.success) {
        success(`Product listing set to ${nextStatus}!`);
        setProducts(products.map(p => p._id === id ? { ...p, status: nextStatus } : p));
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Operation failed.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this listing from public store?')) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        success('Product deleted.');
        setProducts(products.filter(p => p._id !== id));
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Deletion failed.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl md:text-2xl font-black text-neutral-900">Approved Public Catalog</h2>
        <p className="text-xs text-neutral-400 font-semibold">Audit live catalog, feature products on homepage slider, or edit selling prices</p>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-100 shadow-card p-6">
        {products.length === 0 ? (
          <div className="text-center py-12 text-neutral-400 text-xs">
            No public products live yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-neutral-500">
              <thead className="text-[10px] text-neutral-400 uppercase bg-neutral-50">
                <tr>
                  <th className="px-6 py-3 rounded-l-lg">Product Details</th>
                  <th className="px-6 py-3">Selling Price</th>
                  <th className="px-6 py-3">Warranty</th>
                  <th className="px-6 py-3">Condition</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Featured</th>
                  <th className="px-6 py-3 rounded-r-lg text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-neutral-50/50">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg overflow-hidden border bg-neutral-50 p-1 flex items-center justify-center flex-shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.images?.[0]} alt="" className="object-contain max-h-full max-w-full" />
                      </div>
                      <div>
                        <span className="font-bold text-neutral-900 leading-tight">{p.name}</span>
                        <p className="text-[9px] text-neutral-400 font-medium uppercase tracking-wider">{p.brandId?.name} | {p.categoryId?.name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-neutral-900">₹{p.sellingPrice}</td>
                    <td className="px-6 py-4 font-medium text-neutral-600">{p.warranty || 'No Warranty'}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 bg-neutral-100 text-neutral-800 text-[9px] font-bold rounded-lg border">
                        {p.condition.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleStatus(p._id, p.status)}
                        className={cn(
                          "px-2.5 py-0.5 rounded-lg text-[9px] font-bold border flex items-center gap-1 cursor-pointer transition-colors",
                          p.status === 'active' 
                            ? "bg-emerald-50 border-emerald-100 text-emerald-700 hover:bg-rose-50 hover:border-rose-100 hover:text-rose-700" 
                            : "bg-neutral-50 border-neutral-200 text-neutral-400 hover:bg-emerald-50 hover:border-emerald-100 hover:text-emerald-700"
                        )}
                        title="Click to toggle active status"
                      >
                        <Power className="h-2.5 w-2.5" />
                        {p.status === 'active' ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => toggleFeatured(p._id, p.isFeatured)}
                        className="cursor-pointer"
                      >
                        {p.isFeatured ? (
                          <Star className="h-4.5 w-4.5 text-amber-400 fill-amber-400" />
                        ) : (
                          <Star className="h-4.5 w-4.5 text-neutral-300" />
                        )}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(p._id)}
                        className="p-1 text-neutral-400 hover:text-rose-600 cursor-pointer inline-flex"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
