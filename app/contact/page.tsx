'use html';
'use client';

import React, { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import { Mail, Phone, MapPin, MessageSquare, Send, CheckCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useToast } from '@/components/ui/Toast';

export default function ContactPage() {
  const { success, error } = useToast();
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message);
      success(data.message);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      error(err instanceof Error ? err.message : 'Failed to send your message.');
    } finally {
      setLoading(false);
    }
  };

  const contactInfo = [
    { title: 'Service area', content: 'Delhi NCR and North India', icon: MapPin },
    { title: 'Customer support', content: '+91 11 4000 2024', icon: Phone },
    { title: 'WhatsApp direct', content: '+91 98 1000 2024', icon: MessageSquare },
    { title: 'Email support', content: 'hello@seedhatech.in', icon: Mail }
  ];

  return (
    <div className="min-h-screen bg-neutral-50/50 pb-20 md:pb-0">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 pt-28 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Contact Info Column (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <span className="text-[10px] text-primary-600 font-extrabold uppercase tracking-widest">Support</span>
            <h1 className="text-3xl font-black text-neutral-900 tracking-tight leading-tight mt-2">Talk to SeedhaTech.</h1>
            <p className="text-xs text-neutral-500 font-semibold mt-2">Questions about a grade, port check, pickup, or order? We keep the answer straight.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
            {contactInfo.map((info, idx) => {
              const Icon = info.icon;
              return (
                <div key={idx} className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card flex gap-4">
                  <div className="h-9 w-9 bg-neutral-900 text-white rounded-lg flex items-center justify-center flex-shrink-0">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">{info.title}</h3>
                    <p className="text-xs font-bold text-neutral-950 mt-1">{info.content}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Form Column (lg:col-span-7) */}
        <div className="lg:col-span-7 bg-white p-8 rounded-3xl border border-neutral-100 shadow-card space-y-6">
          <div>
            <h3 className="text-base font-bold text-neutral-900">Send an Enquiry</h3>
            <p className="text-xs text-neutral-400 font-medium">Complete the form below to message our support coordinators directly.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-700">Full Name</label>
                <input 
                  type="text" 
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Sarah Connor"
                  className="input-field"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-700">Email Address</label>
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. sarah@cyberdyne.com"
                  className="input-field"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-700">Subject</label>
              <input 
                type="text" 
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="e.g. Bulk order enquiry"
                className="input-field"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-neutral-700">Message Content</label>
              <textarea 
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Type your message here..."
                className="input-field h-28 resize-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-accent font-bold h-12 rounded-xl text-white bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              {loading ? 'Sending...' : (
                <>
                  <Send className="h-4 w-4" /> Send Message
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
