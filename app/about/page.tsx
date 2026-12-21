import React from 'react';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import { Target, Eye } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-neutral-50/50 pb-20 md:pb-0">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 pt-28 pb-16 space-y-16">
        {/* Hero Section */}
        <section className="text-center max-w-2xl mx-auto space-y-6">
          <span className="text-[10px] text-primary-600 font-extrabold uppercase tracking-widest">Our Mission</span>
          <h1 className="text-3xl md:text-5xl font-black text-neutral-900 tracking-tight leading-tight">
            Extending the Life of Technology.
          </h1>
          <p className="text-xs md:text-sm text-neutral-500 font-medium leading-relaxed">
            SeedhaTech is built around a simple idea: good tech should stay in use. We inspect pre-owned devices, show the checks, and price them clearly so North India can buy smart without second-hand-market guesswork.
          </p>
        </section>

        {/* Core Values / Vision */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
          <div className="bg-white p-8 rounded-2xl border border-neutral-100 shadow-card space-y-4">
            <div className="h-10 w-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
              <Target className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-neutral-900">Our Mission Statement</h3>
            <p className="text-xs text-neutral-500 font-medium leading-relaxed">
              To build the world's most transparent used electronics marketplace, leveraging automated dynamic verification systems (PIM) to eliminate friction and restore trust between device buyers and merchants.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-neutral-100 shadow-card space-y-4">
            <div className="h-10 w-10 rounded-xl bg-neutral-900 text-white flex items-center justify-center">
              <Eye className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-neutral-900">Our Vision</h3>
            <p className="text-xs text-neutral-500 font-medium leading-relaxed">
              We envision a circular tech economy where carbon footprints are halved by extending hardware lifetimes. We strive to become the global core infrastructure powering consumer-to-business electronic trading.
            </p>
          </div>
        </section>

        {/* Editorial Story */}
        <section className="bg-white p-8 md:p-12 rounded-3xl border border-neutral-100 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-lg font-black text-neutral-900">Company Story</h3>
            <p className="text-xs text-neutral-500 font-medium leading-relaxed">
              SeedhaTech started in Delhi NCR with a simple frustration: buying a used smartphone shouldn’t mean meeting strangers in parking lots or guessing battery health from blurred photos.
            </p>
            <p className="text-xs text-neutral-500 font-medium leading-relaxed">
              We built a structured inspection workflow for battery, ports, cameras, controls, and condition. The result is a clean studio-tray buying experience online, with the report and price visible before you decide.
            </p>
          </div>
          <div className="lg:col-span-5 rounded-2xl overflow-hidden aspect-video bg-neutral-100 border border-neutral-200/50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?q=80&w=400" 
              alt="Team discussing electronics lifecycle" 
              className="object-cover w-full h-full"
            />
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
