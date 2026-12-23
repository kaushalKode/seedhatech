'use html';
'use client';

import React, { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/Toast';
import DynamicForm from '@/components/pim/DynamicForm';
import ImageUpload from '../ui/ImageUpload';
import { PlusCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

interface VendorSubmitClientProps {
  categories: any[];
}

export default function VendorSubmitClient({ categories }: VendorSubmitClientProps) {
  const { success, error } = useToast();

  // Selections
  const [selectedCatId, setSelectedCatId] = useState('');
  const [schemaFields, setSchemaFields] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  
  // Form coordinates
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [expectedPrice, setExpectedPrice] = useState('');
  const [remarks, setRemarks] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [visitLocation, setVisitLocation] = useState('');
  const [preferredVisitDate, setPreferredVisitDate] = useState('');
  const [preferredVisitTime, setPreferredVisitTime] = useState('');
  
  // Loading flags
  const [loadingSchema, setLoadingSchema] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Load category schema fields and associated brands when category changes
  useEffect(() => {
    if (!selectedCatId) {
      setSchemaFields([]);
      setBrands([]);
      return;
    }

    const loadCategoryConfig = async () => {
      try {
        setLoadingSchema(true);
        
        const configRes = await fetch(`/api/vendor/product-config?categoryId=${selectedCatId}`);
        const configData = await configRes.json();

        if (configData.success) {
          setSchemaFields(configData.schema?.fields || []);
          setBrands(configData.brands || []);
        } else {
          setSchemaFields([]);
          setBrands([]);
          error(configData.message || 'Failed to load category configuration.');
        }
      } catch (err) {
        error('Failed to load category specifications configuration.');
      } finally {
        setLoadingSchema(false);
      }
    };

    loadCategoryConfig();
  }, [selectedCatId]);

  const handleProductSubmit = async (dynamicFormValues: any) => {
    if (!selectedBrandId) {
      error('Please select a brand.');
      return;
    }
    if (!expectedPrice || Number(expectedPrice) <= 0) {
      error('Please enter a valid expected price.');
      return;
    }
    if (images.length === 0) {
      error('Please upload at least one image of the device.');
      return;
    }
    if (!visitLocation.trim() || !preferredVisitDate || !preferredVisitTime) {
      error('Please provide a visit location and your preferred date and time.');
      return;
    }
    if (!window.confirm('Are you sure you want to submit this product for audit?')) {
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        categoryId: selectedCatId,
        brandId: selectedBrandId,
        expectedPrice: Number(expectedPrice),
        remarks,
        images,
        visitLocation: visitLocation.trim(),
        preferredVisitDate,
        preferredVisitTime,
        dynamicValues: dynamicFormValues,
        status: 'submitted'
      };

      const res = await fetch('/api/vendor/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        success('Product submitted successfully! You can start another listing.');
        setSelectedCatId('');
        setSchemaFields([]);
        setBrands([]);
        setSelectedBrandId('');
        setExpectedPrice('');
        setRemarks('');
        setImages([]);
        setVisitLocation('');
        setPreferredVisitDate('');
        setPreferredVisitTime('');
      } else {
        error(data.message || 'Failed to submit product.');
      }
    } catch (err) {
      error('Failed to submit product entry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h2 className="text-xl md:text-2xl font-black text-neutral-900 flex items-center gap-2">
          <PlusCircle className="h-6 w-6 text-primary-600" /> Submit Device Entry
        </h2>
        <p className="text-xs text-neutral-400 font-semibold">Dynamic listing generator powered by PIM category specs schemas</p>
      </div>

      {/* STEP 1: Select Category */}
      <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-card space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-850 border-l-2 border-neutral-900 pl-2">
          1. Select Category
        </h3>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => {
                setSelectedCatId(cat._id);
                setSelectedBrandId('');
                setImages([]);
                setRemarks('');
                setExpectedPrice('');
              }}
              className={cn(
                "p-4 rounded-xl border text-center transition flex flex-col items-center justify-center gap-3 cursor-pointer",
                selectedCatId === cat._id 
                  ? "border-neutral-950 bg-white ring-2 ring-neutral-950/10 shadow-sm font-bold" 
                  : "border-neutral-200 bg-neutral-50/50 hover:bg-neutral-50"
              )}
            >
              <div className="h-12 w-12 rounded-lg bg-white overflow-hidden p-1.5 flex items-center justify-center border border-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cat.image} alt="" className="object-contain max-h-full max-w-full" />
              </div>
              <span className="text-xs font-semibold text-neutral-850 leading-tight">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* STEP 2: General details & PIM specs */}
      {selectedCatId && (
        <div className="space-y-8 animate-in slide-in-from-top-4">
          {loadingSchema ? (
            <div className="text-center py-10 bg-white border border-neutral-100 rounded-2xl text-neutral-400 text-xs">
              Loading category schema definitions...
            </div>
          ) : (
            <div className="space-y-8">
              {/* Manufacturer and Price expectations card */}
              <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-card grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-700">Manufacturer Brand</label>
                  <select
                    value={selectedBrandId}
                    onChange={(e) => setSelectedBrandId(e.target.value)}
                    className="input-field"
                    required
                  >
                    <option value="">Select Manufacturer...</option>
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  {brands.length === 0 && (
                    <p className="text-[10px] text-amber-600 font-semibold mt-1">No brands are associated with this category in PIM settings.</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-700">Expected Pricing (₹)</label>
                  <input
                    type="number"
                    placeholder="Enter expected payout price..."
                    value={expectedPrice}
                    onChange={(e) => setExpectedPrice(e.target.value)}
                    className="input-field font-mono"
                    required
                  />
                </div>
              </div>

              {/* Cover and details images */}
              <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-card space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-850 border-l-2 border-neutral-900 pl-2">
                  2. Upload Device Images & Remarks
                </h3>
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-700">Device Images (Cover first, max 5)</label>
                  <ImageUpload value={images} onChange={setImages} maxImages={5} />
                </div>

                <div className="space-y-1.5 pt-2">
                  <label className="text-[10px] font-bold text-neutral-700">Merchant Auditing Comments / Remarks</label>
                  <textarea
                    rows={3}
                    placeholder="Enter details on scratches, original boxes, accessories, invoice status..."
                    className="input-field h-20 resize-none"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-card space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-850 border-l-2 border-neutral-900 pl-2">
                  3. Preferred Assessment Visit
                </h3>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-neutral-700">Map location or address</label>
                  <input
                    type="text"
                    placeholder="Paste a Google Maps link or enter the device location"
                    value={visitLocation}
                    onChange={(event) => setVisitLocation(event.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-neutral-700">Preferred date</label>
                    <input
                      type="date"
                      value={preferredVisitDate}
                      onChange={(event) => setPreferredVisitDate(event.target.value)}
                      min={new Date().toISOString().slice(0, 10)}
                      className="input-field"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-neutral-700">Preferred time</label>
                    <input
                      type="time"
                      value={preferredVisitTime}
                      onChange={(event) => setPreferredVisitTime(event.target.value)}
                      className="input-field"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic specifications form */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-850 border-l-2 border-neutral-900 pl-2">
                  4. Category Technical Specifications
                </h3>
                
                <DynamicForm
                  fields={schemaFields}
                  onSubmit={handleProductSubmit}
                  defaultValues={{}}
                  submitButtonText="Submit Entry for Audit"
                  isLoading={submitting}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
