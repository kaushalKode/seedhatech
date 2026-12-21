'use html';
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { User, Lock, Mail, Phone, MapPin, Building, ArrowLeft } from 'lucide-react';
import { cn } from '@/utils/cn';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  businessName: z.string().min(2, 'Business Name is required'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  address: z.string().min(5, 'Please enter business address details')
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register: signup } = useAuth();
  const { success, error } = useToast();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema)
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      setSubmitting(true);
      const res = await signup(data);

      if (res.success) {
        success('Vendor profile created! Welcome to SeedhaTech.');
        router.push('/vendor');
        router.refresh();
      } else {
        error(res.message || 'Registration failed.');
      }
    } catch (err) {
      error('An error occurred during account creation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50/50 flex flex-col justify-between py-12 px-6">
      <div className="max-w-7xl mx-auto w-full">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-neutral-400 hover:text-neutral-900 transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Storefront
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center py-8">
        <div className="bg-white w-full max-w-xl rounded-3xl border border-neutral-100 shadow-lg p-8 space-y-8">
          
          {/* Header Title */}
          <div className="text-center space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/white-background-full-named-vertical-logo.png" alt="SeedhaTech" className="h-20 w-28 object-contain mx-auto" />
            <h2 className="text-xl font-black text-neutral-950">Join as a Device Merchant</h2>
            <p className="text-xs text-neutral-400 font-semibold">List and sell pre-owned devices directly to verified buyers</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800 border-l-2 border-neutral-900 pl-2 mb-2">Merchant Details</h4>
            
            {/* Split layout for business items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-700 block">Contact Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
                  <input 
                    type="text" 
                    placeholder="e.g. Mukesh Chand"
                    className={cn("input-field pl-10", errors.name && "border-rose-300")}
                    {...register('name')}
                  />
                </div>
                {errors.name && <p className="text-xs text-rose-500 mt-0.5">{errors.name.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-700 block">Business Name</label>
                <div className="relative">
                  <Building className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
                  <input 
                    type="text" 
                    placeholder="e.g. Mukesh Electronics"
                    className={cn("input-field pl-10", errors.businessName && "border-rose-300")}
                    {...register('businessName')}
                  />
                </div>
                {errors.businessName && <p className="text-xs text-rose-500 mt-0.5">{errors.businessName.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-700 block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
                  <input 
                    type="email" 
                    placeholder="e.g. merchant@company.com"
                    className={cn("input-field pl-10", errors.email && "border-rose-300")}
                    {...register('email')}
                  />
                </div>
                {errors.email && <p className="text-xs text-rose-500 mt-0.5">{errors.email.message}</p>}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-700 block">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
                  <input 
                    type="tel" 
                    placeholder="e.g. +91 9876543210"
                    className={cn("input-field pl-10", errors.phone && "border-rose-300")}
                    {...register('phone')}
                  />
                </div>
                {errors.phone && <p className="text-xs text-rose-500 mt-0.5">{errors.phone.message}</p>}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700 block">Storefront Address</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
                <input 
                  type="text" 
                  placeholder="Street details, Nehru Place, New Delhi..."
                  className={cn("input-field pl-10", errors.address && "border-rose-300")}
                  {...register('address')}
                />
              </div>
              {errors.address && <p className="text-xs text-rose-500 mt-0.5">{errors.address.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700 block">Security Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
                <input 
                  type="password" 
                  placeholder="Create a strong password (6+ chars)"
                  className={cn("input-field pl-10", errors.password && "border-rose-300")}
                  {...register('password')}
                />
              </div>
              {errors.password && <p className="text-xs text-rose-500 mt-0.5">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-accent font-bold h-12 rounded-xl text-white bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 mt-4 cursor-pointer"
            >
              {submitting ? 'Creating account...' : 'Submit Merchant Registration'}
            </button>
          </form>

          <div className="text-center pt-2 text-xs">
            <span className="text-neutral-400 font-semibold">Already registered? </span>
            <Link href="/auth/login" className="text-primary-600 font-bold hover:underline">
              Merchant Login
            </Link>
          </div>

        </div>
      </div>

      <div />
    </div>
  );
}
