'use html';
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export default function SearchBarWrapper() {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/products?search=${encodeURIComponent(query.trim())}`);
    } else {
      router.push('/products');
    }
  };

  return (
    <form onSubmit={handleSearchSubmit} className="flex items-center bg-white border border-neutral-700 rounded px-3 py-2 focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:border-primary-500 transition duration-200">
      <Search className="h-4.5 w-4.5 text-neutral-400 mr-2 flex-shrink-0" />
      <input
        type="text"
        placeholder="Search iPhone, MacBook, PS5..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full text-xs text-neutral-800 bg-transparent focus:outline-none placeholder-neutral-400"
      />
      <button
        type="submit"
        className="ml-2 px-4 py-1.5 bg-primary-600 hover:bg-primary-700 text-neutral-950 rounded text-[10px] font-bold transition cursor-pointer"
      >
        Search
      </button>
    </form>
  );
}
