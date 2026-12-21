'use html';
'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { Lock, Mail, ArrowLeft } from 'lucide-react';
import { cn } from '@/utils/cn';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters')
});

type LoginFormData = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const { login, user } = useAuth();
  const { success, error } = useToast();
  const [submitting, setSubmitting] = useState(false);

  // If already logged in, redirect away
  useEffect(() => {
    if (user) {
      router.push(user.role === 'admin' ? '/admin' : user.role === 'staff' ? '/staff' : '/vendor');
    }
  }, [user, router]);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setSubmitting(true);
      const res = await login(data.email, data.password);
      
      if (res.success) {
        success(`Welcome back to SeedhaTech, ${data.email.split('@')[0]}!`);
        router.push(res.role === 'admin' ? '/admin' : res.role === 'staff' ? '/staff' : '/vendor');
        router.refresh();
      } else {
        error(res.message || 'Invalid credentials.');
      }
    } catch (err) {
      error('An error occurred during authentication.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-white text-neutral-950 grid lg:grid-cols-[1fr_1fr]">
      <section className="hidden lg:flex bg-neutral-950 text-white px-12 xl:px-20 py-12 flex-col justify-between border-r-4 border-primary-500">
        <Link href="/" aria-label="SeedhaTech home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/seedhatech-horizontal-lockup.png" alt="SeedhaTech — Seedhi Deal. Smart Tech." className="w-64 h-auto object-contain object-left" />
        </Link>
        <div className="max-w-lg space-y-6">
          <span className="inline-flex border border-neutral-700 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-primary-500">Seedhi Deal. Smart Tech.</span>
          <h1 className="text-5xl xl:text-6xl font-bold leading-[0.98]">Good tech.<br />Checked properly.</h1>
          <p className="text-sm leading-relaxed text-neutral-300">Sign in to shop inspected devices, manage listings, or take care of your assigned SeedhaTech work.</p>
          <div className="grid grid-cols-3 gap-2 pt-3 font-mono text-[10px] uppercase tracking-wide text-neutral-400">
            <span className="border border-neutral-800 p-3">Clear grades</span><span className="border border-neutral-800 p-3">Hardware checks</span><span className="border border-neutral-800 p-3">Upfront prices</span>
          </div>
        </div>
        <p className="text-[10px] uppercase tracking-widest text-neutral-500">SeedhaTech · Delhi NCR & North India</p>
      </section>

      <section className="min-h-screen flex flex-col px-5 sm:px-8 py-6 sm:py-10">
        <div className="w-full max-w-lg mx-auto flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-neutral-500 hover:text-neutral-950 transition-colors"><ArrowLeft className="h-4 w-4" /> Storefront</Link>
          <span className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">Account access</span>
        </div>

        <div className="flex-1 flex items-center justify-center py-8">
        <div className="bg-white w-full max-w-md border border-neutral-200 p-6 sm:p-9 space-y-7">
          <div className="text-left space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/seedhatech-horizontal-lockup.png" alt="SeedhaTech" className="lg:hidden w-56 h-14 object-contain object-left" />
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-neutral-500">Welcome back</p>
            <h2 className="text-3xl font-bold text-neutral-950">Sign in to SeedhaTech</h2>
            <p className="text-sm text-neutral-500">Sign in with your email. SeedhaTech will open your workspace.</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700 block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
                <input 
                  type="email" 
                  placeholder="e.g. name@seedhatech.in"
                  className={cn("input-field pl-10", errors.email && "border-rose-300")}
                  {...register('email')}
                />
              </div>
              {errors.email && <p className="text-xs text-rose-500 mt-0.5">{errors.email.message}</p>}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-700 block">Security Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  className={cn("input-field pl-10", errors.password && "border-rose-300")}
                  {...register('password')}
                />
              </div>
              {errors.password && <p className="text-xs text-rose-500 mt-0.5">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full btn-accent font-bold h-12 disabled:opacity-50 mt-2"
            >
              {submitting ? 'Signing In...' : 'Sign in'}
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 pt-2 text-sm">
              <span className="text-neutral-600">New merchant?</span>
              <Link href="/auth/register" className="rounded-sm px-1 py-1 font-semibold text-[#111111] underline decoration-1 underline-offset-4 transition-colors hover:bg-[#C6FF00] focus-visible:bg-[#C6FF00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]">
                Create Vendor Account
              </Link>
          </div>

        </div>
        </div>
        <footer className="w-full max-w-lg mx-auto border-t border-neutral-200 pt-4 text-[10px] font-mono uppercase tracking-wide text-neutral-400 flex justify-between"><span>SeedhaTech</span><span>Seedhi Deal. Smart Tech.</span></footer>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center text-xs font-mono uppercase tracking-widest text-neutral-500">SeedhaTech · Loading sign in</div>}>
      <LoginForm />
    </Suspense>
  );
}
