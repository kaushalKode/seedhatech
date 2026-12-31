'use html';
'use client';

import React, { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import Modal from '@/components/ui/Modal';
import Drawer from '@/components/ui/Drawer';
import { Clock, Eye, AlertCircle, CheckCircle, HelpCircle, X, ExternalLink, MessageCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/formatDate';

interface AdminSubmissionsClientProps {
  submissions: any[];
}

export default function AdminSubmissionsClient({ submissions: initialSubmissions }: AdminSubmissionsClientProps) {
  const { success, error } = useToast();
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [selectedSub, setSelectedSub] = useState<any>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  
  // Review form states
  const [reviewStatus, setReviewStatus] = useState<'under_review' | 'needs_changes' | 'rejected' | 'approved'>('under_review');
  const [reviewComment, setReviewComment] = useState('');
  
  // Approved specific states
  const [sellingPrice, setSellingPrice] = useState(0);
  const [approvedName, setApprovedName] = useState('');
  const [condition, setCondition] = useState<'like_new' | 'good' | 'fair'>('good');
  const [warranty, setWarranty] = useState('6 Months Warranty');
  const [isFeatured, setIsFeatured] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const vendor = selectedSub?.vendorId;
  const vendorName = vendor?.name || 'Vendor';
  const vendorBusinessName = vendor?.vendorDetails?.businessName;
  const vendorEmail = String(vendor?.email || '').trim();
  const vendorPhone = String(vendor?.phone || vendor?.vendorDetails?.phone || '').trim();
  const vendorPhoneUri = vendorPhone.replace(/[^+\d]/g, '');
  const vendorPhoneDigits = vendorPhone.replace(/\D/g, '');
  const whatsappNumber = vendorPhoneDigits.length === 10 ? `91${vendorPhoneDigits}` : vendorPhoneDigits;
  const vendorAddress = String(vendor?.address || vendor?.vendorDetails?.address || '').trim();

  const filtered = submissions.filter((sub) => {
    if (filterStatus === 'all') return true;
    return sub.status === filterStatus;
  });

  const handleOpenReview = (sub: any) => {
    setSelectedSub(sub);
    setReviewStatus(sub.status === 'submitted' ? 'under_review' : sub.status);
    setReviewComment('');
    setSellingPrice(Math.round(sub.expectedPrice * 1.1)); // default markup
    setApprovedName(`${sub.brandId?.name} ${sub.categoryId?.name}`); // default name guess
    setCondition('good');
    setWarranty('6 Months Warranty');
    setIsFeatured(false);
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      
      const payload: any = {
        status: reviewStatus,
        comment: reviewComment
      };

      if (reviewStatus === 'approved') {
        payload.sellingPrice = Number(sellingPrice);
        payload.name = approvedName;
        payload.condition = condition;
        payload.warranty = warranty;
        payload.isFeatured = isFeatured;
      }

      const res = await fetch(`/api/admin/vendor-submissions/${selectedSub._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        success(data.message);
        setSelectedSub(null);
        // Refresh local listings
        const subRes = await fetch('/api/admin/vendor-submissions');
        const subData = await subRes.json();
        if (subData.success) setSubmissions(subData.submissions);
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Failed to save review action.');
    } finally {
      setSubmitting(false);
    }
  };

  const statusTags: Record<string, string> = {
    draft: 'bg-neutral-100 border-neutral-200 text-neutral-400',
    submitted: 'bg-amber-50 border-amber-200 text-amber-700',
    under_review: 'bg-blue-50 border-blue-200 text-blue-700',
    approved: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    rejected: 'bg-rose-50 border-rose-200 text-rose-700',
    needs_changes: 'bg-violet-50 border-violet-200 text-violet-700'
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-neutral-900">Vendor Submissions</h2>
          <p className="text-xs text-neutral-400 font-semibold">Verify specifications and listing prices of submitted electronics</p>
        </div>
        
        {/* Status filters */}
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 bg-white border border-neutral-200 rounded-xl text-xs font-bold focus:outline-none cursor-pointer self-start"
        >
          <option value="all">All Submissions</option>
          <option value="submitted">Submitted (Waiting review)</option>
          <option value="under_review">Under Review</option>
          <option value="approved">Approved & Public</option>
          <option value="rejected">Rejected</option>
          <option value="needs_changes">Needs Changes</option>
        </select>
      </div>

      {/* Submissions list */}
      <div className="bg-white rounded-2xl border border-neutral-100 shadow-card p-6">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-neutral-400 text-xs">
            No submissions found under this filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-neutral-500">
              <thead className="text-[10px] text-neutral-400 uppercase bg-neutral-50">
                <tr>
                  <th className="px-6 py-3 rounded-l-lg">Product details</th>
                  <th className="px-6 py-3">Merchant</th>
                  <th className="px-6 py-3">Expected Price</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 rounded-r-lg text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-50">
                {filtered.map((sub) => (
                  <tr key={sub._id} className="hover:bg-neutral-50/50">
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg overflow-hidden border bg-neutral-50 p-1 flex items-center justify-center flex-shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={sub.images?.[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=50'} alt="" className="object-contain max-h-full max-w-full" />
                      </div>
                      <div>
                        <span className="font-bold text-neutral-900 leading-tight">
                          {sub.brandId?.name} {sub.categoryId?.name}
                        </span>
                        <p className="text-[10px] text-neutral-400 font-medium">Specs defined: {Object.keys(sub.dynamicValues || {}).join(', ')}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-neutral-800">
                      {sub.vendorId?.vendorDetails?.businessName || sub.vendorId?.name}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-neutral-900">₹{sub.expectedPrice}</td>
                    <td className="px-6 py-4">
                      <span className={cn("px-2.5 py-0.5 rounded-lg text-[9px] font-bold border", statusTags[sub.status])}>
                        {sub.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleOpenReview(sub)}
                        className="btn-secondary px-3 py-1.5 text-[10px] font-bold inline-flex items-center gap-1 bg-neutral-50 hover:bg-neutral-100"
                      >
                        <Eye className="h-3.5 w-3.5" /> Inspect & Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review details drawer overlay */}
      <Drawer
        isOpen={!!selectedSub}
        onClose={() => setSelectedSub(null)}
        title="Inspect Vendor submission"
        size="md"
      >
        {selectedSub && (
          <div className="space-y-6">
            
            {/* General item info */}
            <div className="flex gap-4 p-4 bg-neutral-50 border border-neutral-100 rounded-2xl">
              <button
                type="button"
                onClick={() => selectedSub.images?.[0] && setPreviewImage(selectedSub.images[0])}
                aria-label="View uploaded device photo"
                className="h-16 w-16 bg-white overflow-hidden border p-1 rounded-xl flex items-center justify-center flex-shrink-0 cursor-zoom-in"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={selectedSub.images?.[0]} alt="Uploaded device" className="object-contain max-h-full max-w-full" />
              </button>
              <div className="space-y-1">
                <span className="text-[10px] text-neutral-400 font-bold uppercase">{selectedSub.brandId?.name}</span>
                <h4 className="text-sm font-bold text-neutral-900 leading-tight">{selectedSub.brandId?.name} Device listing</h4>
                <p className="text-xs text-neutral-400 font-semibold">Expected price: <span className="text-neutral-900 font-mono font-bold">₹{selectedSub.expectedPrice}</span></p>
              </div>
            </div>

            {/* Vendor contact details */}
            <div className="space-y-3 rounded-xl border border-neutral-100 bg-white p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">Vendor Contact Details</h4>
              <div className="space-y-2 text-xs text-neutral-700">
                <p><span className="text-neutral-400">Name: </span><span className="font-semibold">{vendorName}</span></p>
                {vendorBusinessName && <p><span className="text-neutral-400">Business: </span><span className="font-semibold">{vendorBusinessName}</span></p>}
                <p>
                  <span className="text-neutral-400">Phone: </span>
                  {vendorPhone ? <span className="font-semibold">{vendorPhone}</span> : <span className="text-neutral-400">Not provided</span>}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] font-bold">
                  {vendorPhoneUri && <a href={`tel:${vendorPhoneUri}`} className="text-blue-600 hover:underline">Call</a>}
                  {vendorPhoneUri && <a href={`sms:${vendorPhoneUri}`} className="text-blue-600 hover:underline">Message</a>}
                  {whatsappNumber && <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" className="text-emerald-700 hover:underline">WhatsApp</a>}
                </div>
                <p>
                  <span className="text-neutral-400">Email: </span>
                  {vendorEmail ? <a href={`mailto:${vendorEmail}`} className="font-semibold text-blue-600 hover:underline">{vendorEmail}</a> : <span className="text-neutral-400">Not provided</span>}
                </p>
                <p><span className="text-neutral-400">Address: </span>{vendorAddress || 'Not provided'}</p>
              </div>
            </div>

            {selectedSub.images?.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {selectedSub.images.slice(1).map((image: string, index: number) => (
                  <button
                    key={`${index}-${image}`}
                    type="button"
                    onClick={() => setPreviewImage(image)}
                    aria-label={`View uploaded device photo ${index + 2}`}
                    className="h-16 w-16 overflow-hidden rounded-lg border border-neutral-200 bg-white p-1 cursor-zoom-in hover:border-neutral-400"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt={`Uploaded device ${index + 2}`} className="h-full w-full object-contain" />
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2 rounded-xl border border-neutral-100 bg-neutral-50 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">Preferred Assessment Visit</h4>
              <p className="text-xs text-neutral-700">
                <span className="text-neutral-400">Location: </span>
                {selectedSub.visitLocation?.startsWith('http') ? (
                  <a href={selectedSub.visitLocation} target="_blank" rel="noreferrer" className="font-semibold text-primary-700 underline">Open map location</a>
                ) : selectedSub.visitLocation || 'Not provided'}
              </p>
              <p className="text-xs text-neutral-700"><span className="text-neutral-400">Preferred date: </span>{selectedSub.preferredVisitDate || 'Not provided'}</p>
              <p className="text-xs text-neutral-700"><span className="text-neutral-400">Preferred time: </span>{selectedSub.preferredVisitTime || 'Not provided'}</p>
            </div>

            {/* Dynamic specs layout */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">Dynamic Specifications</h4>
              <div className="grid grid-cols-2 gap-4 border border-neutral-100 rounded-xl p-4 bg-white shadow-xs">
                {Object.entries(selectedSub.dynamicValues || {}).map(([key, val]: any) => (
                  <div key={key} className="text-xs">
                    <span className="text-neutral-400 font-medium">{key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}</span>
                    {Array.isArray(val) && val.every((item) => typeof item === 'string' && /^(data:image\/|https?:\/\/)/i.test(item)) ? (
                      <div className="flex flex-wrap gap-2 mt-1.5">
                        {val.map((image: string, index: number) => (
                          <button key={`${index}-${image}`} type="button" onClick={() => setPreviewImage(image)} aria-label={`View ${key} image ${index + 1}`} className="h-16 w-16 rounded-lg overflow-hidden border border-neutral-200 bg-neutral-50 cursor-zoom-in">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={image} alt={`${key} ${index + 1}`} className="h-full w-full object-cover" />
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="font-bold text-neutral-800 mt-0.5">{typeof val === 'boolean' ? (val ? 'Yes' : 'No') : Array.isArray(val) ? val.join(', ') : String(val)}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Remarks */}
            {selectedSub.remarks && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">Merchant Remarks</h4>
                <p className="text-xs italic bg-neutral-50 p-4 border border-neutral-100 text-neutral-600 rounded-xl leading-relaxed">
                  "{selectedSub.remarks}"
                </p>
              </div>
            )}

            {/* Approval History logs */}
            {selectedSub.approvalHistory && selectedSub.approvalHistory.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">Workflow Timeline Log</h4>
                <div className="space-y-2 max-h-36 overflow-y-auto border border-neutral-100 p-3 bg-neutral-50 rounded-xl">
                  {selectedSub.approvalHistory.map((log: any, idx: number) => (
                    <div key={idx} className="text-[10px] text-neutral-400 leading-relaxed border-b border-neutral-100 pb-2 last:border-b-0">
                      <p className="font-bold text-neutral-700 uppercase">{log.status} - <span className="font-mono text-[9px] font-normal">{formatDate(log.updatedAt)}</span></p>
                      {log.comment && <p className="text-neutral-500 mt-0.5">"{log.comment}"</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <hr className="border-neutral-100" />

            {/* Review form controls */}
            <form onSubmit={handleSaveReview} className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800">Review Decision</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-700">Audit Status</label>
                  <select
                    value={reviewStatus}
                    onChange={(e: any) => setReviewStatus(e.target.value)}
                    className="input-field"
                  >
                    <option value="under_review">Under Review</option>
                    <option value="needs_changes">Needs Changes / Feedback</option>
                    <option value="rejected">Reject Submission</option>
                    <option value="approved">Approve & Publish Catalog</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-700 font-mono">Feedback Comment</label>
                  <input
                    type="text"
                    placeholder="e.g. Approved/Please upload cover photo"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Conditional Approval details inputs */}
              {reviewStatus === 'approved' && (
                <div className="bg-primary-50/50 border border-primary-200 p-5 rounded-2xl space-y-4 animate-in slide-in-from-top-2">
                  <h4 className="text-xs font-bold text-neutral-900 border-l-2 border-primary-600 pl-2">Live Catalog Configuration</h4>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-700">Approved Public Title</label>
                    <input
                      type="text"
                      className="input-field"
                      value={approvedName}
                      onChange={(e) => setApprovedName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-700">Selling Catalog Price (₹)</label>
                      <input
                        type="number"
                        className="input-field"
                        value={sellingPrice}
                        onChange={(e) => setSellingPrice(Number(e.target.value))}
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-700">Warranty Assignment</label>
                      <input
                        type="text"
                        className="input-field"
                        value={warranty}
                        onChange={(e) => setWarranty(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-700">Inspect Condition</label>
                      <select
                        value={condition}
                        onChange={(e: any) => setCondition(e.target.value)}
                        className="input-field"
                      >
                        <option value="like_new">Like New</option>
                        <option value="good">Good</option>
                        <option value="fair">Fair</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-700 block">Feature on homepage</label>
                      <input
                        type="checkbox"
                        checked={isFeatured}
                        onChange={(e) => setIsFeatured(e.target.checked)}
                        className="mt-3.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full btn-accent font-bold h-12 rounded-xl text-white bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 mt-2 cursor-pointer"
              >
                {submitting ? 'Submitting...' : 'Save Review Details'}
              </button>
            </form>
          </div>
        )}
      </Drawer>

      <Modal
        isOpen={!!previewImage}
        onClose={() => setPreviewImage(null)}
        title="Uploaded image"
        size="xl"
      >
        {previewImage && (
          <div className="flex min-h-[50vh] items-center justify-center bg-neutral-50 rounded-xl p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewImage} alt="Uploaded vendor submission" className="max-h-[70vh] max-w-full object-contain" />
          </div>
        )}
      </Modal>
    </div>
  );
}
