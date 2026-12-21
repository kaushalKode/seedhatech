'use html';
'use client';

import React, { useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import { Save } from 'lucide-react';

interface AdminSettingsFormProps {
  settings: any;
}

export default function AdminSettingsForm({ settings: initialSettings }: AdminSettingsFormProps) {
  const { success, error } = useToast();
  const [formData, setFormData] = useState({
    siteName: initialSettings.siteName || '',
    contactEmail: initialSettings.contactEmail || '',
    contactPhone: initialSettings.contactPhone || '',
    whatsappNumber: initialSettings.whatsappNumber || '',
    businessAddress: initialSettings.businessAddress || '',
    platformFeePercent: initialSettings.platformFeePercent || 0,
    maintenanceMode: Boolean(initialSettings.maintenanceMode)
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (data.success) {
        success(data.message);
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Failed to save settings configurations.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-neutral-700 block">Marketplace Name</label>
          <input
            type="text"
            className="input-field"
            value={formData.siteName}
            onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-neutral-700 block">Platform Commission Fee (%)</label>
          <input
            type="number"
            className="input-field font-mono"
            value={formData.platformFeePercent}
            onChange={(e) => setFormData({ ...formData, platformFeePercent: Number(e.target.value) })}
            required
          />
        </div>
      </div>

      <label className="flex items-center gap-3 text-xs font-semibold text-neutral-700 cursor-pointer">
        <input
          type="checkbox"
          checked={formData.maintenanceMode}
          onChange={(event) => setFormData({ ...formData, maintenanceMode: event.target.checked })}
        />
        Put the public storefront into maintenance mode
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-neutral-700 block">Contact Email Coordinate</label>
          <input
            type="email"
            className="input-field"
            value={formData.contactEmail}
            onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-neutral-700 block">Support Call Number</label>
          <input
            type="text"
            className="input-field"
            value={formData.contactPhone}
            onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-neutral-700 block">WhatsApp Click Direct Number</label>
          <input
            type="text"
            className="input-field"
            value={formData.whatsappNumber}
            onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-[10px] font-bold text-neutral-700 block">Registered Business Address</label>
        <textarea
          rows={3}
          className="input-field h-20 resize-none"
          value={formData.businessAddress}
          onChange={(e) => setFormData({ ...formData, businessAddress: e.target.value })}
          required
        />
      </div>

      <button
        type="submit"
        disabled={saving}
        className="btn-accent px-6 py-2.5 text-xs font-bold gap-1 bg-neutral-900 text-white cursor-pointer hover:bg-neutral-800 disabled:opacity-50"
      >
        <Save className="h-4.5 w-4.5" /> {saving ? 'Saving...' : 'Update Settings'}
      </button>
    </form>
  );
}
