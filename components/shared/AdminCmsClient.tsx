'use html';
'use client';

import React, { useEffect, useState } from 'react';
import { useToast } from '@/components/ui/Toast';
import ImageUpload from '@/components/ui/ImageUpload';
import { Save, Plus, Trash2, Layers, Megaphone, HelpCircle, Star, Sparkles } from 'lucide-react';
import { cn } from '@/utils/cn';

interface AdminCmsClientProps {
  content: any;
}

export default function AdminCmsClient({ content: initialContent }: AdminCmsClientProps) {
  const { success, error } = useToast();
  const [content, setContent] = useState(initialContent);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'hero' | 'announcement' | 'faqs' | 'testimonials' | 'services' | 'featured'>('announcement');
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/categories').then((response) => response.json()),
      fetch('/api/admin/products').then((response) => response.json())
    ]).then(([categoryData, productData]) => {
      if (categoryData.success) setCategories(categoryData.categories || []);
      if (productData.success) setProducts(productData.products || []);
    }).catch(() => error('Could not load homepage selection data.'));
  }, [error]);

  // Helpers to update fields
  const handleAnnouncementChange = (key: string, val: any) => {
    setContent({
      ...content,
      announcement: {
        ...content.announcement,
        [key]: val
      }
    });
  };

  const handleHeroChange = (idx: number, key: string, val: any) => {
    const slides = [...content.heroSlides];
    slides[idx] = { ...slides[idx], [key]: val };
    setContent({ ...content, heroSlides: slides });
  };

  const handleAddHero = () => setContent({
    ...content,
    heroSlides: [...(content.heroSlides || []), { title: 'New marketplace campaign', subtitle: '', ctaText: 'Explore Devices', ctaLink: '/products', image: '' }]
  });

  const handleRemoveHero = (idx: number) => setContent({
    ...content,
    heroSlides: (content.heroSlides || []).filter((_: any, index: number) => index !== idx)
  });

  const handleAddService = () => setContent({
    ...content,
    services: [...(content.services || []), { title: 'New service', description: 'Describe this marketplace service', iconName: 'Truck' }]
  });

  const handleServiceChange = (idx: number, key: string, val: any) => {
    const services = [...(content.services || [])];
    services[idx] = { ...services[idx], [key]: val };
    setContent({ ...content, services });
  };

  const handleRemoveService = (idx: number) => setContent({
    ...content,
    services: (content.services || []).filter((_: any, index: number) => index !== idx)
  });

  const toggleFeatured = (key: 'featuredCategories' | 'featuredProducts', id: string) => {
    const current = content[key] || [];
    setContent({ ...content, [key]: current.includes(id) ? current.filter((item: string) => item !== id) : [...current, id] });
  };

  const handleAddFaq = () => {
    setContent({
      ...content,
      faqs: [...content.faqs, { question: 'New Question', answer: 'New Answer' }]
    });
  };

  const handleFaqChange = (idx: number, key: string, val: any) => {
    const list = [...content.faqs];
    list[idx] = { ...list[idx], [key]: val };
    setContent({ ...content, faqs: list });
  };

  const handleRemoveFaq = (idx: number) => {
    setContent({
      ...content,
      faqs: content.faqs.filter((_: any, i: number) => i !== idx)
    });
  };

  const handleAddTestimonial = () => {
    setContent({
      ...content,
      testimonials: [...content.testimonials, { name: 'Customer Name', role: 'Buyer', comment: 'Review comment details', rating: 5 }]
    });
  };

  const handleTestimonialChange = (idx: number, key: string, val: any) => {
    const list = [...content.testimonials];
    list[idx] = { ...list[idx], [key]: val };
    setContent({ ...content, testimonials: list });
  };

  const handleRemoveTestimonial = (idx: number) => {
    setContent({
      ...content,
      testimonials: content.testimonials.filter((_: any, i: number) => i !== idx)
    });
  };

  const handleSaveCms = async () => {
    try {
      setSubmitting(true);
      const res = await fetch('/api/admin/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content)
      });
      const data = await res.json();
      if (data.success) {
        success('Homepage CMS content saved successfully!');
      } else {
        error(data.message);
      }
    } catch (err) {
      error('Failed to submit CMS changes.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-neutral-900 flex items-center gap-2">
            <Layers className="h-6 w-6 text-primary-600" /> Homepage CMS Manager
          </h2>
          <p className="text-xs text-neutral-400 font-semibold">Edit frontend landing pages banners, promotional offers and testimonials instantly</p>
        </div>

        {/* Action button */}
        <button
          onClick={handleSaveCms}
          disabled={submitting}
          className="btn-accent px-5 py-2.5 text-xs font-bold gap-1 bg-neutral-900 text-white cursor-pointer hover:bg-neutral-800 disabled:opacity-50 self-start"
        >
          <Save className="h-4.5 w-4.5" /> {submitting ? 'Saving...' : 'Save CMS Configurations'}
        </button>
      </div>

      {/* Tabs Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Tab side navigations */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-neutral-100 shadow-card space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-800 border-l-2 border-neutral-900 pl-2">Select Section</h3>
          <div className="space-y-1.5 flex flex-col">
            <button
              onClick={() => setActiveTab('announcement')}
              className={cn("text-xs font-semibold px-3 py-2.5 rounded-xl cursor-pointer text-left transition flex items-center gap-2", activeTab === 'announcement' ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800")}
            >
              <Megaphone className="h-4 w-4" /> Announcement Banner
            </button>
            <button
              onClick={() => setActiveTab('services')}
              className={cn("text-xs font-semibold px-3 py-2.5 rounded-xl cursor-pointer text-left transition flex items-center gap-2", activeTab === 'services' ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800")}
            >
              <Layers className="h-4 w-4" /> Services
            </button>
            <button
              onClick={() => setActiveTab('featured')}
              className={cn("text-xs font-semibold px-3 py-2.5 rounded-xl cursor-pointer text-left transition flex items-center gap-2", activeTab === 'featured' ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800")}
            >
              <Star className="h-4 w-4" /> Featured selections
            </button>
            <button
              onClick={() => setActiveTab('hero')}
              className={cn("text-xs font-semibold px-3 py-2.5 rounded-xl cursor-pointer text-left transition flex items-center gap-2", activeTab === 'hero' ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800")}
            >
              <Sparkles className="h-4 w-4" /> Hero Slide Banner
            </button>
            <button
              onClick={() => setActiveTab('faqs')}
              className={cn("text-xs font-semibold px-3 py-2.5 rounded-xl cursor-pointer text-left transition flex items-center gap-2", activeTab === 'faqs' ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800")}
            >
              <HelpCircle className="h-4 w-4" /> FAQs Section
            </button>
            <button
              onClick={() => setActiveTab('testimonials')}
              className={cn("text-xs font-semibold px-3 py-2.5 rounded-xl cursor-pointer text-left transition flex items-center gap-2", activeTab === 'testimonials' ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-50 hover:text-neutral-800")}
            >
              <Star className="h-4 w-4" /> Customer Reviews
            </button>
          </div>
        </div>

        {/* Tab Main viewport panel */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-neutral-100 shadow-card">
          
          {/* TAB: ANNOUNCEMENT */}
          {activeTab === 'announcement' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-neutral-900 border-b pb-3 mb-2 flex items-center gap-1.5"><Megaphone className="h-4.5 w-4.5 text-neutral-400" /> Announcement Config</h3>
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-700 block">Banner Text Content</label>
                <input
                  type="text"
                  value={content.announcement?.text || ''}
                  onChange={(e) => handleAnnouncementChange('text', e.target.value)}
                  className="input-field"
                  placeholder="e.g. Back to College Sale: Get additional 5% off!"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-700">Promotion URL Redirect Link</label>
                  <input
                    type="text"
                    value={content.announcement?.link || ''}
                    onChange={(e) => handleAnnouncementChange('link', e.target.value)}
                    className="input-field"
                    placeholder="e.g. /products?category=laptops"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-700 block">Banner Visible Status</label>
                  <button
                    type="button"
                    onClick={() => handleAnnouncementChange('isActive', !content.announcement?.isActive)}
                    className={cn(
                      "mt-1.5 relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500/20",
                      content.announcement?.isActive ? "bg-neutral-900" : "bg-neutral-200"
                    )}
                  >
                    <span className={cn("pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out", content.announcement?.isActive ? "translate-x-5" : "translate-x-0")} />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB: HERO SLIDES */}
          {activeTab === 'hero' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-3 mb-2">
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-1.5"><Sparkles className="h-4.5 w-4.5 text-neutral-400" /> Hero Graphic Banner Slides</h3>
                <button onClick={handleAddHero} className="btn-secondary px-3 py-1.5 text-[10px] font-bold gap-1 cursor-pointer"><Plus className="h-3.5 w-3.5" /> Add slide</button>
              </div>
              
              {content.heroSlides?.map((slide: any, idx: number) => (
                <div key={idx} className="p-5 border border-neutral-100 rounded-2xl bg-neutral-50/50 space-y-4">
                  <div className="flex items-center justify-between"><h4 className="text-xs font-bold text-neutral-800">Slide #{idx + 1}</h4><button onClick={() => handleRemoveHero(idx)} className="p-1.5 text-neutral-400 hover:text-rose-600 cursor-pointer"><Trash2 className="h-4 w-4" /></button></div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-700">Slide Main Header Title</label>
                      <input
                        type="text"
                        value={slide.title}
                        onChange={(e) => handleHeroChange(idx, 'title', e.target.value)}
                        className="input-field"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-700">Slide Sub-description</label>
                      <input
                        type="text"
                        value={slide.subtitle}
                        onChange={(e) => handleHeroChange(idx, 'subtitle', e.target.value)}
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-700">CTA Text button</label>
                      <input
                        type="text"
                        value={slide.ctaText}
                        onChange={(e) => handleHeroChange(idx, 'ctaText', e.target.value)}
                        className="input-field"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-700">CTA Link path</label>
                      <input
                        type="text"
                        value={slide.ctaLink}
                        onChange={(e) => handleHeroChange(idx, 'ctaLink', e.target.value)}
                        className="input-field"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-700 block">Cover image</label>
                      <ImageUpload
                        value={slide.image ? [slide.image] : []}
                        onChange={(images) => handleHeroChange(idx, 'image', images[0] || '')}
                        maxImages={1}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-3 mb-2"><h3 className="text-sm font-bold text-neutral-900">Homepage services</h3><button onClick={handleAddService} className="btn-secondary px-3 py-1.5 text-[10px] font-bold gap-1 cursor-pointer"><Plus className="h-3.5 w-3.5" /> Add service</button></div>
              {(content.services || []).map((service: any, idx: number) => (
                <div key={idx} className="p-4 border border-neutral-100 rounded-2xl bg-neutral-50/50 flex gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1">
                    <input className="input-field" value={service.title} onChange={(e) => handleServiceChange(idx, 'title', e.target.value)} placeholder="Service title" />
                    <input className="input-field" value={service.description} onChange={(e) => handleServiceChange(idx, 'description', e.target.value)} placeholder="Service description" />
                    <input className="input-field" value={service.iconName} onChange={(e) => handleServiceChange(idx, 'iconName', e.target.value)} placeholder="Lucide icon name" />
                  </div>
                  <button onClick={() => handleRemoveService(idx)} className="p-1.5 text-neutral-400 hover:text-rose-600 cursor-pointer"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'featured' && (
            <div className="space-y-6">
              <h3 className="text-sm font-bold text-neutral-900 border-b pb-3">Homepage featured selections</h3>
              <p className="text-xs text-neutral-400">Select the categories and live products shown in the homepage featured sections. Leaving a list empty falls back to the normal active/featured rules.</p>
              <div><h4 className="text-xs font-bold mb-3">Categories</h4><div className="grid grid-cols-2 gap-2">{categories.map((category) => <label key={category._id} className="flex gap-2 items-center text-xs"><input type="checkbox" checked={(content.featuredCategories || []).includes(category._id)} onChange={() => toggleFeatured('featuredCategories', category._id)} />{category.name}</label>)}</div></div>
              <div><h4 className="text-xs font-bold mb-3">Products</h4><div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">{products.filter((product) => product.status === 'active').map((product) => <label key={product._id} className="flex gap-2 items-center text-xs"><input type="checkbox" checked={(content.featuredProducts || []).includes(product._id)} onChange={() => toggleFeatured('featuredProducts', product._id)} />{product.name}</label>)}</div></div>
            </div>
          )}

          {/* TAB: FAQS */}
          {activeTab === 'faqs' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-3 mb-2">
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-1.5"><HelpCircle className="h-4.5 w-4.5 text-neutral-400" /> Frequently Asked Questions</h3>
                <button
                  onClick={handleAddFaq}
                  className="btn-secondary px-3 py-1.5 text-[10px] font-bold gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Q&A
                </button>
              </div>

              <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                {content.faqs?.map((faq: any, idx: number) => (
                  <div key={idx} className="p-4 border border-neutral-100 rounded-2xl bg-neutral-50/50 flex gap-4 items-start">
                    <div className="flex-1 space-y-3">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-neutral-500 uppercase">Question #{idx + 1}</label>
                        <input
                          type="text"
                          value={faq.question}
                          onChange={(e) => handleFaqChange(idx, 'question', e.target.value)}
                          className="input-field py-1.5 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-neutral-500 uppercase">Answer Details</label>
                        <textarea
                          rows={2}
                          value={faq.answer}
                          onChange={(e) => handleFaqChange(idx, 'answer', e.target.value)}
                          className="input-field h-16 py-1.5 text-xs resize-none"
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveFaq(idx)}
                      className="p-1.5 mt-4 hover:bg-rose-50 text-neutral-400 hover:text-rose-600 rounded-lg cursor-pointer flex-shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: TESTIMONIALS */}
          {activeTab === 'testimonials' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-3 mb-2">
                <h3 className="text-sm font-bold text-neutral-900 flex items-center gap-1.5"><Star className="h-4.5 w-4.5 text-neutral-400" /> Buyer Testimonials</h3>
                <button
                  onClick={handleAddTestimonial}
                  className="btn-secondary px-3 py-1.5 text-[10px] font-bold gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Review
                </button>
              </div>

              <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                {content.testimonials?.map((t: any, idx: number) => (
                  <div key={idx} className="p-4 border border-neutral-100 rounded-2xl bg-neutral-50/50 flex gap-4 items-start">
                    <div className="flex-1 space-y-3">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-neutral-500 uppercase">Customer Name</label>
                          <input
                            type="text"
                            value={t.name}
                            onChange={(e) => handleTestimonialChange(idx, 'name', e.target.value)}
                            className="input-field py-1.5 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-neutral-500 uppercase">Designation / Role</label>
                          <input
                            type="text"
                            value={t.role}
                            onChange={(e) => handleTestimonialChange(idx, 'role', e.target.value)}
                            className="input-field py-1.5 text-xs"
                          />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2 space-y-1">
                          <label className="text-[9px] font-bold text-neutral-500 uppercase">Review Quote</label>
                          <input
                            type="text"
                            value={t.comment}
                            onChange={(e) => handleTestimonialChange(idx, 'comment', e.target.value)}
                            className="input-field py-1.5 text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-neutral-500 uppercase">Rating Star (1-5)</label>
                          <input
                            type="number"
                            min={1}
                            max={5}
                            value={t.rating}
                            onChange={(e) => handleTestimonialChange(idx, 'rating', Number(e.target.value))}
                            className="input-field py-1.5 text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveTestimonial(idx)}
                      className="p-1.5 mt-4 hover:bg-rose-50 text-neutral-400 hover:text-rose-600 rounded-lg cursor-pointer flex-shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
