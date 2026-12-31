'use html';
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useToast } from '@/components/ui/Toast';
import { Users, UserCheck, ShieldAlert, CheckCircle, Clock } from 'lucide-react';
import { cn } from '@/utils/cn';

interface AdminUsersClientProps {
  users: any[];
}

export default function AdminUsersClient({ users: initialUsers }: AdminUsersClientProps) {
  const { success, error } = useToast();
  const [users, setUsers] = useState(initialUsers);

  const toggleVerification = async (id: string, current: boolean) => {
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isVerified: !current })
      });
      const data = await res.json();
      if (data.success) {
        success(`Merchant verification set to ${!current ? 'Verified' : 'Unverified'}!`);
        setUsers(users.map(u => u._id === id ? { ...u, vendorDetails: { ...u.vendorDetails, isVerified: !current } } : u));
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Failed to change verification status.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl md:text-2xl font-black text-neutral-900 flex items-center gap-2">
          <Users className="h-6 w-6 text-neutral-800" /> User & Merchant Directory
        </h2>
        <p className="text-xs text-neutral-400 font-semibold">Audit platform roles and verify registered trade merchant business entities</p>
        <Link href="/admin/tasks" className="inline-flex mt-3 text-xs font-bold text-blue-600 hover:underline">Create staff users and manage task reports →</Link>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-100 shadow-card p-6">
        {users.length === 0 ? (
          <div className="text-center py-12 text-neutral-400 text-xs">
            No registered users.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-neutral-500">
              <thead className="text-[10px] text-neutral-400 uppercase bg-neutral-50">
                <tr>
                  <th className="px-6 py-3 rounded-l-lg">User Name</th>
                  <th className="px-6 py-3">Email Address</th>
                  <th className="px-6 py-3">Phone</th>
                  <th className="px-6 py-3">Platform Role</th>
                  <th className="px-6 py-3">Business details</th>
                  <th className="px-6 py-3 rounded-r-lg text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {users.map((u) => {
                  const phone = String(u.phone || u.vendorDetails?.phone || '').trim();
                  const phoneUri = phone.replace(/[^+\d]/g, '');
                  const digits = phone.replace(/\D/g, '');
                  const whatsappNumber = digits.length === 10 ? `91${digits}` : digits;
                  return (
                  <tr key={u._id} className="hover:bg-neutral-50/50">
                    <td className="px-6 py-4 font-bold text-neutral-900">{u.name}</td>
                    <td className="px-6 py-4 font-semibold text-neutral-600">{u.email}</td>
                    <td className="px-6 py-4">
                      {phone ? (
                        <div className="space-y-1.5">
                          <span className="block font-semibold text-neutral-700">{phone}</span>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-bold">
                            <a href={`tel:${phoneUri}`} className="text-blue-600 hover:underline" aria-label={`Call ${u.name}`}>Call</a>
                            <a href={`sms:${phoneUri}`} className="text-blue-600 hover:underline" aria-label={`Message ${u.name}`}>Message</a>
                            {whatsappNumber && <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" className="text-emerald-700 hover:underline" aria-label={`WhatsApp ${u.name}`}>WhatsApp</a>}
                          </div>
                        </div>
                      ) : <span className="text-neutral-400">-</span>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-0.5 rounded-lg text-[9px] font-bold border inline-flex items-center gap-1",
                        u.role === 'admin' ? "bg-red-50 border-red-100 text-red-700" : u.role === 'staff' ? "bg-violet-50 border-violet-100 text-violet-700" : "bg-blue-50 border-blue-100 text-blue-700"
                      )}>
                        {u.role === 'admin' ? <ShieldAlert className="h-2.5 w-2.5" /> : <UserCheck className="h-2.5 w-2.5" />}
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-neutral-700">
                      {u.vendorDetails?.businessName || '-'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {u.role === 'vendor' ? (
                        <button
                          onClick={() => toggleVerification(u._id, u.vendorDetails?.isVerified)}
                          className={cn(
                            "px-2.5 py-1 text-[9px] font-bold border rounded-lg cursor-pointer flex items-center gap-1 ml-auto",
                            u.vendorDetails?.isVerified 
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-neutral-50 hover:text-neutral-400"
                              : "bg-amber-50 border-amber-200 text-amber-700 hover:bg-emerald-50 hover:text-emerald-700"
                          )}
                        >
                          {u.vendorDetails?.isVerified ? (
                            <>
                              <CheckCircle className="h-2.5 w-2.5 text-emerald-500" /> Verified
                            </>
                          ) : (
                            <>
                              <Clock className="h-2.5 w-2.5 text-amber-500" /> Verify Merchant
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="text-[10px] text-neutral-400 italic font-semibold">-</span>
                      )}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
