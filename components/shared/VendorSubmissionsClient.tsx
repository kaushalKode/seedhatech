'use html';
'use client';

import React, { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import Drawer from '@/components/ui/Drawer';
import DynamicForm from '@/components/pim/DynamicForm';
import ImageUpload from '../ui/ImageUpload';
import { Clock, Eye, AlertCircle, CheckCircle, HelpCircle, Edit3, MessageCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/formatDate';

interface VendorSubmissionsClientProps {
  submissions: any[];
  categories: any[];
}

export default function VendorSubmissionsClient({
  submissions: initialSubmissions,
  categories
}: VendorSubmissionsClientProps) {
  const { success, error } = useToast();
  const [submissions, setSubmissions] = useState(initialSubmissions);
  
  // Edit workflow states
  const [selectedSub, setSelectedSub] = useState<any>(null);
  const [schemaFields, setSchemaFields] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form edit states
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [expectedPrice, setExpectedPrice] = useState('');
  const [remarks, setRemarks] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [visitLocation, setVisitLocation] = useState('');
  const [preferredVisitDate, setPreferredVisitDate] = useState('');
  const [preferredVisitTime, setPreferredVisitTime] = useState('');

  const handleOpenEdit = async (sub: any) => {
    try {
      setLoadingConfig(true);
      setSelectedSub(sub);
      
      // Load selected fields
      setSelectedBrandId(sub.brandId?._id || sub.brandId || '');
      setExpectedPrice(String(sub.expectedPrice));
      setRemarks(sub.remarks || '');
      setImages(sub.images || []);
      setVisitLocation(sub.visitLocation || '');
      setPreferredVisitDate(sub.preferredVisitDate || '');
      setPreferredVisitTime(sub.preferredVisitTime || '');

      // Fetch dynamic configurations
      const schemaRes = await fetch(`/api/vendor/product-config?categoryId=${sub.categoryId?._id || sub.categoryId}`);
      const schemaData = await schemaRes.json();

      if (schemaData.success && schemaData.schema) {
        setSchemaFields(schemaData.schema.fields || []);
      } else {
        setSchemaFields([]);
      }

      setBrands(schemaData.success ? schemaData.brands || [] : []);
    } catch (err) {
      error('Failed to load edit configurations.');
    } finally {
      setLoadingConfig(false);
    }
  };

  const handleProductUpdate = async (dynamicFormValues: any) => {
    if (!visitLocation.trim() || !preferredVisitDate || !preferredVisitTime) {
      error('Please provide a visit location and your preferred date and time.');
      return;
    }
    if (!window.confirm('Are you sure you want to submit these updates for audit?')) return;

    try {
      setSubmitting(true);
      const payload = {
        brandId: selectedBrandId,
        expectedPrice: Number(expectedPrice),
        remarks,
        images,
        visitLocation: visitLocation.trim(),
        preferredVisitDate,
        preferredVisitTime,
        dynamicValues: dynamicFormValues,
        status: 'submitted' // re-submit
      };

      const res = await fetch(`/api/vendor/submissions/${selectedSub._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        success('Product listing re-submitted successfully!');
        setSelectedSub(null);
        // Refresh local listings
        const subRes = await fetch('/api/vendor/submissions');
        const subData = await subRes.json();
        if (subData.success) setSubmissions(subData.submissions);
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Failed to update submission.');
    } finally {
      setSubmitting(false);
    }
  };

  const statusColors: Record<string, string> = {
    draft: 'bg-neutral-100 border-neutral-200 text-neutral-500',
    submitted: 'bg-amber-50 border-amber-200 text-amber-700',
    under_review: 'bg-blue-50 border-blue-200 text-blue-700',
    approved: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    rejected: 'bg-rose-50 border-rose-200 text-rose-700',
    needs_changes: 'bg-violet-50 border-violet-200 text-violet-700'
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-xl md:text-2xl font-black text-neutral-900">My Product Listings</h2>
        <p className="text-xs text-neutral-400 font-semibold font-mono">Track status audits and edit drafts or feedback requests</p>
      </div>

      {/* Submissions Table */}
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-card p-6">
        {submissions.length === 0 ? (
          <div className="text-center py-12 text-neutral-400 text-xs">
            You haven't submitted any listings yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-neutral-500">
              <thead className="text-[10px] text-neutral-400 uppercase bg-neutral-50">
                <tr>
                  <th className="px-6 py-3 rounded-l-lg">Product Model</th>
                  <th className="px-6 py-3">Expected Payout</th>
                  <th className="px-6 py-3">Audit Status</th>
                  <th className="px-6 py-3">Updated Date</th>
                  <th className="px-6 py-3 rounded-r-lg text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {submissions.map((sub) => (
                  <tr key={sub._id} className="hover:bg-neutral-50/50">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg overflow-hidden border bg-neutral-50 p-1 flex items-center justify-center flex-shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={sub.images?.[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=50'} alt="" className="object-contain max-h-full max-w-full" />
                      </div>
                      <div>
                        <span className="font-bold text-neutral-900 leading-tight">
                          {sub.brandId?.name} {sub.categoryId?.name}
                        </span>
                        <p className="text-[9px] text-neutral-400 font-semibold uppercase">{sub.categoryId?.name}</p>
                      </div>
                    </td>
                        <td className="px-6 py-4 font-mono font-bold text-neutral-900">₹{sub.expectedPrice}</td>
                    <td className="px-6 py-4">
                      <span className={cn("px-2.5 py-0.5 rounded-lg text-[9px] font-bold border", statusColors[sub.status])}>
                        {sub.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-neutral-400">
                      {formatDate(sub.updatedAt)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {(sub.status === 'draft' || sub.status === 'needs_changes') ? (
                        <button
                          onClick={() => handleOpenEdit(sub)}
                          className="btn-secondary px-3 py-1.5 text-[10px] font-bold inline-flex items-center gap-1 bg-neutral-900 text-white hover:bg-neutral-800"
                        >
                          <Edit3 className="h-3.5 w-3.5" /> Modify & Re-submit
                        </button>
                      ) : (
                        <button
                          onClick={() => handleOpenEdit(sub)}
                          className="btn-secondary px-3 py-1.5 text-[10px] font-bold inline-flex items-center gap-1 bg-neutral-50 hover:bg-neutral-100"
                        >
                          <Eye className="h-3.5 w-3.5" /> View Timeline Details
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit/Timeline details drawer */}
      <Drawer
        isOpen={!!selectedSub}
        onClose={() => setSelectedSub(null)}
        title={selectedSub && (selectedSub.status === 'draft' || selectedSub.status === 'needs_changes' ? 'Modify Submission' : 'Listing Audit Timeline')}
        size="md"
      >
        {selectedSub && (
          <div className="space-y-6">
            
            {/* Admin feedback comment notification banner */}
            {selectedSub.status === 'needs_changes' && (
              <div className="p-4 bg-violet-50 border border-violet-200 text-violet-800 rounded-xl space-y-1 text-xs">
                <p className="font-extrabold flex items-center gap-1"><MessageCircle className="h-4 w-4 text-violet-600" /> Action Required: Admin Feedback</p>
                <p className="text-violet-600 font-semibold leading-relaxed mt-1">"{selectedSub.approvalHistory?.[selectedSub.approvalHistory.length - 1]?.comment || 'Please update details.'}"</p>
              </div>
            )}

            {/* If view only */}
            {selectedSub.status !== 'draft' && selectedSub.status !== 'needs_changes' ? (
              <div className="space-y-6 text-xs text-neutral-600 leading-relaxed font-semibold">
                
                {/* Images */}
                <div className="grid grid-cols-3 gap-3">
                  {selectedSub.images?.map((img: string, i: number) => (
                    <div key={i} className="aspect-square border rounded-xl overflow-hidden bg-neutral-50 p-1 flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt="" className="object-contain max-h-full max-w-full" />
                    </div>
                  ))}
                </div>

                {/* Specs */}
                <div className="space-y-2 rounded-xl border border-neutral-100 bg-neutral-50 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">Preferred Assessment Visit</h4>
                  <p><span className="text-neutral-400">Location: </span>{selectedSub.visitLocation || 'Not provided'}</p>
                  <p><span className="text-neutral-400">Preferred date: </span>{selectedSub.preferredVisitDate || 'Not provided'}</p>
                  <p><span className="text-neutral-400">Preferred time: </span>{selectedSub.preferredVisitTime || 'Not provided'}</p>
                </div>

                {/* Specs */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">Dynamic Specifications Submitted</h4>
                  <div className="grid grid-cols-2 gap-4 border border-neutral-100 rounded-xl p-4 bg-white">
                    {Object.entries(selectedSub.dynamicValues || {}).map(([key, val]: any) => (
                      <div key={key}>
                        <span className="text-neutral-400 font-medium">{key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}</span>
                        {Array.isArray(val) && val.every((item) => typeof item === 'string' && /^(data:image\/|https?:\/\/)/i.test(item)) ? (
                          <div className="flex flex-wrap gap-2 mt-1.5">
                            {val.map((image: string, index: number) => (
                              <a key={`${index}-${image}`} href={image} target="_blank" rel="noreferrer" className="h-16 w-16 rounded-lg overflow-hidden border border-neutral-200 bg-neutral-50">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={image} alt={`${key} ${index + 1}`} className="h-full w-full object-cover" />
                              </a>
                            ))}
                          </div>
                        ) : (
                          <p className="font-bold text-neutral-800 mt-0.5">{typeof val === 'boolean' ? (val ? 'Yes' : 'No') : Array.isArray(val) ? val.join(', ') : String(val)}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* History logs */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">Audit History Log</h4>
                  <div className="space-y-2 border border-neutral-100 p-3 bg-neutral-50 rounded-xl">
                    {selectedSub.approvalHistory?.map((log: any, idx: number) => (
                      <div key={idx} className="text-[10px] text-neutral-400 pb-2 border-b border-neutral-100/50 last:border-b-0 last:pb-0">
                        <p className="font-bold text-neutral-700 uppercase">{log.status} - <span className="font-mono text-[9px] font-normal">{formatDate(log.updatedAt)}</span></p>
                        {log.comment && <p className="text-neutral-500 mt-0.5">"{log.comment}"</p>}
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            ) : (
              // EDITABLE MODE
              <>
                {loadingConfig ? (
                  <div className="text-xs text-neutral-400 text-center py-6">Loading form configurations...</div>
                ) : (
                  <div className="space-y-6">
                    {/* Manufacturer & Price */}
                    <div className="grid grid-cols-2 gap-4 border border-neutral-100 p-4 rounded-xl bg-neutral-50">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-neutral-700">Manufacturer Brand</label>
                        <select
                          value={selectedBrandId}
                          onChange={(e) => setSelectedBrandId(e.target.value)}
                          className="input-field"
                        >
                          {brands.map((b) => (
                            <option key={b._id} value={b._id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-neutral-700">Expected Price (₹)</label>
                        <input
                          type="number"
                          className="input-field font-mono"
                          value={expectedPrice}
                          onChange={(e) => setExpectedPrice(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Images & Remarks */}
                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-neutral-700">Device Images</label>
                        <ImageUpload value={images} onChange={setImages} maxImages={5} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-neutral-700">Merchant Remarks</label>
                        <textarea
                          rows={3}
                          className="input-field h-20 resize-none"
                          value={remarks}
                          onChange={(e) => setRemarks(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-3 rounded-xl border border-neutral-100 p-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">Preferred Assessment Visit</h4>
                      <label className="block space-y-1.5">
                        <span className="text-[10px] font-bold text-neutral-700">Map location or address</span>
                        <input type="text" value={visitLocation} onChange={(event) => setVisitLocation(event.target.value)} className="input-field" placeholder="Paste a Google Maps link or enter the device location" required />
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="space-y-1.5">
                          <span className="text-[10px] font-bold text-neutral-700">Preferred date</span>
                          <input type="date" value={preferredVisitDate} onChange={(event) => setPreferredVisitDate(event.target.value)} className="input-field" required />
                        </label>
                        <label className="space-y-1.5">
                          <span className="text-[10px] font-bold text-neutral-700">Preferred time</span>
                          <input type="time" value={preferredVisitTime} onChange={(event) => setPreferredVisitTime(event.target.value)} className="input-field" required />
                        </label>
                      </div>
                    </div>

                    <hr className="border-neutral-100" />

                    {/* Specifications dynamic form */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-850">Technical Specifications Form</h4>
                      <DynamicForm
                        fields={schemaFields}
                        onSubmit={handleProductUpdate}
                        defaultValues={selectedSub.dynamicValues || {}}
                        submitButtonText={submitting ? 'Re-submitting...' : 'Save & Re-submit'}
                        isLoading={submitting}
                      />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </Drawer>
    </div>
  );
}
