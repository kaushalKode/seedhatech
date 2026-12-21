'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/Toast';

export default function NewsletterForm() {
  const { success, error } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const subscribe = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message);
      success(data.message);
      setEmail('');
    } catch (err) {
      error(err instanceof Error ? err.message : 'Failed to subscribe.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={subscribe} className="flex gap-2">
      <input
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="Enter your email address"
        className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500 text-white"
      />
      <button disabled={loading} className="px-5 py-2 bg-white text-neutral-900 hover:bg-neutral-100 rounded-xl text-xs font-bold transition cursor-pointer disabled:opacity-50">
        {loading ? 'Joining...' : 'Subscribe'}
      </button>
    </form>
  );
}
