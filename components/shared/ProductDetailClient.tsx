'use html';
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/components/ui/Toast';
import Drawer from '@/components/ui/Drawer';
import { ShieldCheck, Truck, Clock, MessageCircle, Info, ChevronRight, UserCheck, Star, ChevronLeft, MapPin, PhoneCall } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ProductDetailClientProps {
  product: any;
  schemaFields: any[];
  relatedProducts: any[];
  supportContact: {
    phone: string;
    whatsapp: string;
  };
}

const enquirySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  address: z.string().min(5, 'Please enter your shipping address')
});

type EnquiryFormData = z.infer<typeof enquirySchema>;

export default function ProductDetailClient({
  product,
  schemaFields,
  relatedProducts,
  supportContact
}: ProductDetailClientProps) {
  const [activeImage, setActiveImage] = useState(product.images?.[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=300&auto=format&fit=crop');
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const { success, error } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<EnquiryFormData>({
    resolver: zodResolver(enquirySchema)
  });

  const onEnquirySubmit = async (formData: EnquiryFormData) => {
    try {
      setSubmitting(true);
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerInfo: formData,
          productId: product._id,
          quantity
        })
      });
      const data = await res.json();

      if (data.success) {
        success('Enquiry submitted! The vendor will contact you within 24 hours.');
        reset();
        setIsEnquiryOpen(false);
      } else {
        error(data.message || 'Failed to submit enquiry.');
      }
    } catch (err) {
      error('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Group dynamic values by field schema groupName
  const groupedSpecs: Record<string, { label: string; value: any; type?: string }[]> = {};

  schemaFields.forEach((field) => {
    const rawVal = product.dynamicValues?.[field.name];
    if (rawVal !== undefined && rawVal !== null && rawVal !== '' && (!Array.isArray(rawVal) || rawVal.length > 0)) {
      const gName = field.groupName || 'Specifications';
      if (!groupedSpecs[gName]) {
        groupedSpecs[gName] = [];
      }
      
      let displayValue = rawVal;
      if (field.type === 'image') {
        displayValue = Array.isArray(rawVal) ? rawVal : [rawVal];
      } else if (typeof rawVal === 'boolean') {
        displayValue = rawVal ? 'Yes' : 'No';
      } else if (Array.isArray(rawVal)) {
        displayValue = rawVal.join(', ');
      }

      groupedSpecs[gName].push({
        label: field.label,
        value: displayValue,
        type: field.type
      });
    }
  });

  // Backup in case PIM schema configuration is empty
  if (Object.keys(groupedSpecs).length === 0 && product.dynamicValues) {
    groupedSpecs['Hardware Details'] = Object.entries(product.dynamicValues).map(([key, val]) => ({
      label: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'),
      value: typeof val === 'boolean' ? (val ? 'Yes' : 'No') : String(val)
    }));
  }

  // Pre-formatted WhatsApp link
  const whatsappUrl = `https://wa.me/${supportContact.whatsapp.replace(/[^0-9]/g, '')}?text=Hi%20SeedhaTech%20Support,%20I'm%20interested%20in%20buying%20the%20${encodeURIComponent(product.name)}%20(Ref:%20${product._id})`;

  return (
    <div className="space-y-12">
      {/* Detail grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Gallery Frame (lg:col-span-7) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-square w-full rounded-3xl overflow-hidden bg-white border border-neutral-100 p-8 flex items-center justify-center shadow-premium relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={activeImage} 
              alt={product.name} 
              className="object-contain max-h-full max-w-full"
            />
            <span className="absolute top-6 left-6 bg-neutral-900 text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-lg tracking-wider shadow-sm">
              {product.condition.replace('_', ' ')}
            </span>
          </div>

          {/* Thumbnails list */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-4 overflow-x-auto no-scrollbar py-2">
              {product.images.map((img: string, idx: number) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={cn(
                    "h-20 w-20 rounded-2xl overflow-hidden border bg-white p-2 flex items-center justify-center flex-shrink-0 cursor-pointer transition-all",
                    activeImage === img ? "border-neutral-900 ring-2 ring-neutral-900/10" : "border-neutral-200 opacity-60 hover:opacity-100"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="object-contain max-h-full max-w-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Information Column (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <span className="text-[10px] text-neutral-400 font-extrabold uppercase tracking-wider">{product.brandId?.name}</span>
            <h1 className="text-xl md:text-2xl font-black text-neutral-900 leading-tight">{product.name}</h1>
            <div className="flex items-center gap-3 pt-2">
              <span className="text-2xl font-black text-neutral-900 font-mono">₹{product.sellingPrice}</span>
              {product.sellingPrice < product.expectedPrice * 1.2 && (
                <span className="text-xs text-neutral-400 line-through font-semibold font-mono">₹{Math.round(product.sellingPrice * 1.15)}</span>
              )}
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
                Verified Seller Price
              </span>
            </div>
          </div>

          <hr className="border-neutral-100" />

          {/* Trust assurances info block */}
          <div className="space-y-4 bg-white p-5 rounded-2xl border border-neutral-100 shadow-sm">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-neutral-900">Warranty Assured</h4>
                <p className="text-[11px] text-neutral-400 font-semibold">{product.warranty || 'No Warranty provided'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Truck className="h-5 w-5 text-neutral-800 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-neutral-900">Home Delivery Available</h4>
                <p className="text-[11px] text-neutral-400 font-semibold">Packed safely and delivered directly to your doorstep in 2-4 days.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-neutral-800 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-xs font-bold text-neutral-900">7-Days Replacement policy</h4>
                <p className="text-[11px] text-neutral-400 font-semibold">Receive a replacement if the device specs mismatch verification rating.</p>
              </div>
            </div>
          </div>

          {/* Core actions buttons */}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => setIsEnquiryOpen(true)}
              className="w-full btn-accent font-bold h-12 rounded-xl text-white shadow-md bg-neutral-900 hover:bg-neutral-800 cursor-pointer"
            >
              Order & Request Enquiry
            </button>
            <Link
              href={whatsappUrl}
              target="_blank"
              className="w-full btn-secondary font-bold h-12 rounded-xl flex items-center justify-center gap-2 border border-neutral-200 text-neutral-800"
            >
              <MessageCircle className="h-4.5 w-4.5 text-emerald-500 fill-emerald-500" />
              Enquire on WhatsApp
            </Link>
          </div>

          {/* Vendor Card details */}
          {product.vendorId && (
            <div className="bg-neutral-100/40 p-5 rounded-2xl border border-neutral-100 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 bg-neutral-900 text-white rounded-lg flex items-center justify-center font-bold text-xs uppercase">
                  {product.vendorId.name.slice(0, 2)}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-neutral-900 leading-tight">
                    {product.vendorId.vendorDetails?.businessName || product.vendorId.name}
                  </h4>
                  <span className="text-[10px] text-neutral-400 font-semibold flex items-center gap-0.5">
                    <UserCheck className="h-3 w-3 text-emerald-500" /> Verified Device Merchant
                  </span>
                </div>
              </div>
              
              <div className="text-[10px] text-neutral-400 font-semibold space-y-1.5 pt-1.5 border-t border-neutral-100">
                <p className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-neutral-400 flex-shrink-0" />
                  {product.vendorId.vendorDetails?.address || 'Cupertino, CA'}
                </p>
                <p className="flex items-center gap-1.5">
                  <PhoneCall className="h-3.5 w-3.5 text-neutral-400 flex-shrink-0" />
                  {product.vendorId.vendorDetails?.phone || '+1 (555) 012-3298'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Specifications Sections (Dynamic specs grouped by category schema labels) */}
      <div className="space-y-6 pt-6 border-t border-neutral-100">
        <div>
          <h3 className="text-base font-bold text-neutral-900">Device Specifications</h3>
          <p className="text-xs text-neutral-400 font-medium">Inspected hardware and software specifications for this model</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(groupedSpecs).map(([groupName, specs]) => (
            <div key={groupName} className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-3.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800 border-l-2 border-neutral-900 pl-2">
                {groupName}
              </h4>
              <div className="divide-y divide-neutral-50">
                {specs.map((spec, i) => (
                  <div key={i} className="flex justify-between gap-4 py-2 text-xs">
                    <span className="text-neutral-400 font-medium">{spec.label}</span>
                    {spec.type === 'image' ? (
                      <div className="flex flex-wrap justify-end gap-2">
                        {(spec.value as string[]).map((image, imageIndex) => (
                          <a
                            key={`${imageIndex}-${image}`}
                            href={image}
                            target="_blank"
                            rel="noreferrer"
                            className="h-16 w-16 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={image} alt={`${spec.label} ${imageIndex + 1}`} className="h-full w-full object-cover" />
                          </a>
                        ))}
                      </div>
                    ) : (
                      <span className="text-neutral-800 font-semibold text-right">{spec.value}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts && relatedProducts.length > 0 && (
        <div className="space-y-6 pt-12 border-t border-neutral-100">
          <div>
            <h3 className="text-base font-bold text-neutral-900">Similar Devices</h3>
            <p className="text-xs text-neutral-400 font-medium">Other listed gadgets in the same category</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((prod) => (
              <Link
                key={prod._id.toString()}
                href={`/products/${prod.slug}`}
                className="bg-white rounded-2xl border border-neutral-100 hover:border-neutral-200 overflow-hidden shadow-card hover:shadow-hover transition duration-300 flex flex-col justify-between"
              >
                <div className="aspect-square relative overflow-hidden bg-neutral-50 p-6 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={prod.images?.[0]} alt={prod.name} className="object-contain max-h-full max-w-full" />
                </div>
                <div className="p-4 space-y-1">
                  <h4 className="text-xs font-bold text-neutral-900 truncate">{prod.name}</h4>
                  <p className="text-[10px] text-neutral-400 font-medium font-mono">₹{prod.sellingPrice}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Enquiry Form Drawer */}
      <Drawer
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        title="Secure Purchase Enquiry"
        size="sm"
      >
        <div className="space-y-6">
          <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 flex items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-white overflow-hidden p-1.5 flex items-center justify-center flex-shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.images?.[0]} alt="" className="object-contain max-h-full max-w-full" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-neutral-900 leading-tight line-clamp-1">{product.name}</h4>
              <p className="text-xs font-extrabold text-neutral-900 mt-1 font-mono">₹{product.sellingPrice}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onEnquirySubmit)} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700">Quantity</label>
              <input
                type="number"
                min={1}
                max={Math.max(1, Number(product.inventory) || 1)}
                value={quantity}
                onChange={(event) => setQuantity(Math.max(1, Math.min(Number(product.inventory) || 1, Number(event.target.value) || 1)))}
                className="input-field"
              />
              <p className="text-[10px] text-neutral-400">Available inventory: {product.inventory ?? 1}</p>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700">Full Name</label>
              <input 
                type="text" 
                placeholder="e.g. John Doe"
                className={cn("input-field", errors.name && "border-rose-300")}
                {...register('name')}
              />
              {errors.name && <p className="text-xs text-rose-500 mt-0.5">{errors.name.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700">Email Address</label>
              <input 
                type="email" 
                placeholder="e.g. john@example.com"
                className={cn("input-field", errors.email && "border-rose-300")}
                {...register('email')}
              />
              {errors.email && <p className="text-xs text-rose-500 mt-0.5">{errors.email.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700">Contact Number</label>
              <input 
                type="tel" 
                placeholder="e.g. +91 98765 43210"
                className={cn("input-field", errors.phone && "border-rose-300")}
                {...register('phone')}
              />
              {errors.phone && <p className="text-xs text-rose-500 mt-0.5">{errors.phone.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700">Delivery Address</label>
              <textarea 
                rows={3}
                placeholder="Enter complete shipping details..."
                className={cn("input-field h-20 resize-none", errors.address && "border-rose-300")}
                {...register('address')}
              />
              {errors.address && <p className="text-xs text-rose-500 mt-0.5">{errors.address.message}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-accent font-bold h-12 rounded-xl text-white bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 mt-2"
            >
              {submitting ? 'Submitting...' : 'Confirm Checkout Order'}
            </button>
          </form>
        </div>
      </Drawer>
    </div>
  );
}
