import React from 'react';
import Link from 'next/link';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Brand from '@/models/Brand';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import { Search, ChevronRight, SlidersHorizontal, ArrowUpDown, X, Tag } from 'lucide-react';
import SearchBarWrapper from '@/components/shared/SearchBarWrapper';

export const revalidate = 0;

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    brand?: string;
    condition?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  await dbConnect();
  
  const params = await searchParams;
  const search = params.search || '';
  const category = params.category || '';
  const brand = params.brand || '';
  const condition = params.condition || '';
  const minPrice = params.minPrice || '';
  const maxPrice = params.maxPrice || '';
  const sort = params.sort || 'newest';

  // 1. Build catalog filter query
  const query: any = { status: 'active' };

  if (category) {
    const catObj = await Category.findOne({ slug: category });
    if (catObj) {
      query.categoryId = catObj._id;
    }
  }

  if (brand) {
    const brandObj = await Brand.findOne({ slug: brand });
    if (brandObj) {
      query.brandId = brandObj._id;
    }
  }

  if (condition) {
    query.condition = condition;
  }

  if (minPrice || maxPrice) {
    query.sellingPrice = {};
    if (minPrice) query.sellingPrice.$gte = Number(minPrice);
    if (maxPrice) query.sellingPrice.$lte = Number(maxPrice);
  }

  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }

  // 2. Build Sort query
  let sortOption: any = { createdAt: -1 };
  if (sort === 'price_asc') {
    sortOption = { sellingPrice: 1 };
  } else if (sort === 'price_desc') {
    sortOption = { sellingPrice: -1 };
  }

  // Fetch data
  const products = await Product.find(query)
    .populate('categoryId', 'name slug')
    .populate('brandId', 'name slug')
    .sort(sortOption);

  const categories = await Category.find({ isActive: true }).sort({ displayOrder: 1 });
  const brands = await Brand.find({ isActive: true }).sort({ name: 1 });

  // Helpers to build filter links dynamically
  const buildFilterLink = (key: string, value: string | null) => {
    const nextParams = { ...params };
    if (value === null || value === '') {
      delete (nextParams as any)[key];
    } else {
      (nextParams as any)[key] = value;
    }
    
    const queryString = Object.entries(nextParams)
      .map(([k, v]) => `${k}=${encodeURIComponent(v as string)}`)
      .join('&');
      
    return `/products${queryString ? `?${queryString}` : ''}`;
  };

  // Conditions list
  const conditions = [
    { label: 'Like New', value: 'like_new' },
    { label: 'Good', value: 'good' },
    { label: 'Fair', value: 'fair' }
  ];

  return (
    <div className="min-h-screen bg-neutral-50/50 pb-20 md:pb-12">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-6 pt-24 md:pt-28">
        {/* Breadcrumb & Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-2">
              <Link href="/" className="hover:text-neutral-900">Home</Link>
              <ChevronRight className="h-3 w-3" />
              <span className="text-neutral-600">Browse Catalog</span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-neutral-900">Inspected devices</h2>
            <p className="text-xs text-neutral-500 font-semibold">{products.length} clear, verified listings available</p>
          </div>
          
          <div className="w-full md:max-w-xs">
            <SearchBarWrapper />
          </div>
        </div>

        {/* Selected Filters Badges */}
        {(category || brand || condition || minPrice || maxPrice || search) && (
          <div className="flex flex-wrap gap-2 items-center mb-6 py-3 border-y border-neutral-100 bg-white px-4 rounded-xl">
            <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider mr-2">Active Filters:</span>
            {search && (
              <Link href={buildFilterLink('search', null)} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 text-neutral-800 text-xs font-semibold rounded-lg hover:bg-neutral-200">
                Search: "{search}" <X className="h-3.5 w-3.5 opacity-60" />
              </Link>
            )}
            {category && (
              <Link href={buildFilterLink('category', null)} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 text-neutral-800 text-xs font-semibold rounded-lg hover:bg-neutral-200">
                Cat: {category} <X className="h-3.5 w-3.5 opacity-60" />
              </Link>
            )}
            {brand && (
              <Link href={buildFilterLink('brand', null)} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 text-neutral-800 text-xs font-semibold rounded-lg hover:bg-neutral-200">
                Brand: {brand} <X className="h-3.5 w-3.5 opacity-60" />
              </Link>
            )}
            {condition && (
              <Link href={buildFilterLink('condition', null)} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 text-neutral-800 text-xs font-semibold rounded-lg hover:bg-neutral-200">
                Cond: {condition.replace('_', ' ')} <X className="h-3.5 w-3.5 opacity-60" />
              </Link>
            )}
            {(minPrice || maxPrice) && (
              <Link href={buildFilterLink('minPrice', null).replace(/maxPrice=[^&]*/, '')} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 text-neutral-800 text-xs font-semibold rounded-lg hover:bg-neutral-200">
                Price: ${minPrice || '0'} - ${maxPrice || '∞'} <X className="h-3.5 w-3.5 opacity-60" />
              </Link>
            )}
            <Link href="/products" className="text-xs text-rose-600 font-bold hover:underline ml-auto">Clear All</Link>
          </div>
        )}

        {/* Catalog Main Frame */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Desktop Filter Sidebar */}
          <aside className="block space-y-6">
            {/* Category Filter */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 border-l-2 border-neutral-900 pl-2">Categories</h3>
              <div className="space-y-1.5 flex flex-col">
                <Link
                  href={buildFilterLink('category', null)}
                  className={`text-xs font-semibold px-2 py-1.5 rounded-lg transition-colors ${!category ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800'}`}
                >
                  All Categories
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat._id.toString()}
                    href={buildFilterLink('category', cat.slug)}
                    className={`text-xs font-semibold px-2 py-1.5 rounded-lg transition-colors ${category === cat.slug ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800'}`}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Brand Filter */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 border-l-2 border-neutral-900 pl-2">Brands</h3>
              <div className="space-y-1.5 flex flex-col">
                <Link
                  href={buildFilterLink('brand', null)}
                  className={`text-xs font-semibold px-2 py-1.5 rounded-lg transition-colors ${!brand ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800'}`}
                >
                  All Brands
                </Link>
                {brands.map((b) => (
                  <Link
                    key={b._id.toString()}
                    href={buildFilterLink('brand', b.slug)}
                    className={`text-xs font-semibold px-2 py-1.5 rounded-lg transition-colors ${brand === b.slug ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800'}`}
                  >
                    {b.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Condition Filter */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 border-l-2 border-neutral-900 pl-2">Condition</h3>
              <div className="space-y-1.5 flex flex-col">
                <Link
                  href={buildFilterLink('condition', null)}
                  className={`text-xs font-semibold px-2 py-1.5 rounded-lg transition-colors ${!condition ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800'}`}
                >
                  Any Condition
                </Link>
                {conditions.map((cond) => (
                  <Link
                    key={cond.value}
                    href={buildFilterLink('condition', cond.value)}
                    className={`text-xs font-semibold px-2 py-1.5 rounded-lg transition-colors ${condition === cond.value ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800'}`}
                  >
                    {cond.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Sort Filter */}
            <form action="/products" className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 border-l-2 border-neutral-900 pl-2">Price Range</h3>
              <div className="grid grid-cols-2 gap-2">
                <input name="minPrice" type="number" min="0" defaultValue={minPrice} placeholder="Min" className="input-field text-xs" />
                <input name="maxPrice" type="number" min="0" defaultValue={maxPrice} placeholder="Max" className="input-field text-xs" />
              </div>
              <input type="hidden" name="search" value={search} />
              <input type="hidden" name="category" value={category} />
              <input type="hidden" name="brand" value={brand} />
              <input type="hidden" name="condition" value={condition} />
              <input type="hidden" name="sort" value={sort} />
              <button type="submit" className="w-full btn-secondary py-2 text-xs font-bold">Apply price</button>
            </form>

            {/* Sort Filter */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 border-l-2 border-neutral-900 pl-2">Sort Results</h3>
              <div className="space-y-1.5 flex flex-col">
                <Link
                  href={buildFilterLink('sort', 'newest')}
                  className={`text-xs font-semibold px-2 py-1.5 rounded-lg transition-colors ${sort === 'newest' ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800'}`}
                >
                  Newest Listings
                </Link>
                <Link
                  href={buildFilterLink('sort', 'price_asc')}
                  className={`text-xs font-semibold px-2 py-1.5 rounded-lg transition-colors ${sort === 'price_asc' ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800'}`}
                >
                  Price: Low to High
                </Link>
                <Link
                  href={buildFilterLink('sort', 'price_desc')}
                  className={`text-xs font-semibold px-2 py-1.5 rounded-lg transition-colors ${sort === 'price_desc' ? 'bg-neutral-900 text-white' : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800'}`}
                >
                  Price: High to Low
                </Link>
              </div>
            </div>
          </aside>

          {/* Product Grid Area */}
          <main className="lg:col-span-3 space-y-6">
            
            {/* Products grid */}
            {products.length === 0 ? (
              <div className="bg-white border border-neutral-100 rounded-3xl py-20 px-6 text-center space-y-4">
                <div className="inline-flex h-12 w-12 rounded-full bg-neutral-100 text-neutral-400 items-center justify-center">
                  <Search className="h-6 w-6" />
                </div>
                <h3 className="font-extrabold text-neutral-950 text-sm">No Listings Found</h3>
                <p className="text-xs text-neutral-400 font-semibold max-w-xs mx-auto">We couldn't find any products matching your current filters. Try refining your selections or clear all active filters.</p>
                <Link href="/products" className="btn-primary py-2.5 max-w-[150px] mx-auto text-xs font-semibold justify-center">
                  Clear Filters
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {products.map((prod) => (
                  <Link
                    key={prod._id.toString()}
                    href={`/products/${prod.slug}`}
                    className="bg-white rounded-2xl border border-neutral-100 hover:border-neutral-200 overflow-hidden shadow-card hover:shadow-hover transition-all duration-300 group flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-square relative overflow-hidden bg-neutral-50 p-6 flex items-center justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={prod.images?.[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=200&auto=format&fit=crop'} 
                          alt={prod.name} 
                          className="object-contain max-h-full max-w-full group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-3 left-3 bg-neutral-900 text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider">
                          {prod.condition.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="p-4 space-y-1.5">
                        <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">{prod.brandId?.name}</span>
                        <h4 className="text-xs font-bold text-neutral-900 group-hover:text-primary-600 line-clamp-1">{prod.name}</h4>
                        <p className="text-[10px] text-neutral-400 font-medium">{prod.warranty || 'No Warranty'}</p>
                      </div>
                    </div>
                    <div className="p-4 pt-0 flex items-center justify-between border-t border-neutral-50 mt-3">
                      <span className="text-sm font-extrabold text-neutral-900 font-mono">₹{prod.sellingPrice}</span>
                      <span className="text-[10px] font-semibold text-neutral-400 group-hover:text-neutral-900 flex items-center gap-0.5">
                        View <ChevronRight className="h-3 w-3" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

