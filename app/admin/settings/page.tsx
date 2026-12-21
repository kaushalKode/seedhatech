import React from 'react';
import dbConnect from '@/lib/db';
import Settings from '@/models/Settings';
import AdminSettingsForm from '@/components/shared/AdminSettingsForm';

export const revalidate = 0;

export default async function AdminSettingsPage() {
  await dbConnect();

  let settings = await Settings.findOne({});
  if (!settings) {
    settings = await Settings.create({});
  }

  // Serialise database document
  const serialisedSettings = JSON.parse(JSON.stringify(settings));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-black text-neutral-900">System Settings</h2>
        <p className="text-xs text-neutral-400 font-semibold font-mono">Configure platform metadata coordinates and platform fees</p>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-neutral-100 shadow-card">
        <AdminSettingsForm settings={serialisedSettings} />
      </div>
    </div>
  );
}

