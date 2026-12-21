import React from 'react';
import Link from 'next/link';
import dbConnect from '@/lib/db';
import Category from '@/models/Category';
import Product from '@/models/Product';
import HomepageContent from '@/models/HomepageContent';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import { Search, ChevronRight, CheckCircle, ShieldCheck, UserCheck, Truck, CreditCard, Headphones, Plus, HelpCircle, Star, ArrowUpRight } from 'lucide-react';
import NewsletterForm from '@/components/shared/NewsletterForm';
import HeroCarousel from '@/components/shared/HeroCarousel';

// Disable caching for dev/MVP to ensure updates are real-time
export const revalidate = 0;

export default async function HomePage() {
  await dbConnect();

  // Fetch Homepage Content CMS
  let cms = await HomepageContent.findOne({});
  if (!cms) {
    // If not seeded yet, fallback to dummy data
    cms = {
      heroSlides: [
        {
          title: 'Smart tech, checked properly.',
          subtitle: 'Inspected smartphones, gaming consoles and cameras across Delhi NCR and North India.',
          ctaText: 'Explore Devices',
          ctaLink: '/products',
          image: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?q=80&w=1200&auto=format&fit=crop'
        }
      ],
      featuredCategories: [],
      featuredProducts: [],
      services: [
        { title: 'Quality Checked Devices', description: 'Every device undergoes a comprehensive 40-point technical checklist.', iconName: 'CheckCircle' },
        { title: 'Store Warranty Included', description: 'Rest easy with a complementary 3 to 12 months seller warranty.', iconName: 'ShieldCheck' },
        { title: 'Verified Trusted Vendors', description: 'We partner only with registered business entities with verified trading licenses.', iconName: 'UserCheck' }
      ],
      faqs: [],
      testimonials: []
    } as any;
  }

  // Fetch Categories
  const categories = await Category.find(
    cms.featuredCategories?.length
      ? { _id: { $in: cms.featuredCategories }, isActive: true }
      : { isActive: true }
  ).sort({ displayOrder: 1, name: 1 }).limit(10);

  // Fetch Featured Products
  const featuredProducts = await Product.find(
    cms.featuredProducts?.length
      ? { _id: { $in: cms.featuredProducts }, status: 'active' }
      : { isFeatured: true, status: 'active' }
  )
    .populate('categoryId', 'name')
    .populate('brandId', 'name')
    .limit(4);

  // Fetch Latest Products
  const latestProducts = await Product.find({ status: 'active' })
    .populate('categoryId', 'name')
    .populate('brandId', 'name')
    .sort({ createdAt: -1 })
    .limit(8);

  // Map icon names from DB to Lucide icons
  const iconMap: Record<string, any> = {
    CheckCircle,
    ShieldCheck,
    UserCheck,
    Truck,
    CreditCard,
    Headphones
  };

  return (
    <div className="min-h-screen bg-neutral-50/50 pb-20 md:pb-0">
      {/* Announcement Banner */}
      {cms.announcement?.isActive && (
        <div className="bg-neutral-950 text-white py-2.5 px-4 text-center text-xs font-semibold select-none flex items-center justify-center gap-1.5 z-50 relative">
          <span>{cms.announcement.text}</span>
          {cms.announcement.link && (
            <Link href={cms.announcement.link} className="underline hover:text-neutral-200 inline-flex items-center gap-0.5">
              Learn More <ArrowUpRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      )}

      {/* Navigation Header */}
      <Navbar hasAnnouncement={Boolean(cms.announcement?.isActive)} />

      <HeroCarousel slides={cms.heroSlides || []} />

      {/* Category Slider Section */}
      <section className="py-12 bg-white border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-neutral-900">Shop the right category</h3>
              <p className="text-xs text-neutral-500 font-medium">Inspected devices, sorted by how you use them.</p>
            </div>
            <Link href="/products" className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-0.5">
              View All <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Horizontal scroll slider */}
          <div className="flex gap-6 overflow-x-auto no-scrollbar pb-2 snap-x">
            {categories.map((cat) => (
              <Link
                key={cat._id.toString()}
                href={`/products?category=${cat.slug}`}
                className="flex-shrink-0 snap-start group text-center w-24 space-y-3 cursor-pointer"
              >
                <div className="h-20 w-20 mx-auto rounded overflow-hidden border border-neutral-200 bg-white flex items-center justify-center p-2 group-hover:border-neutral-900 transition duration-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cat.image || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=150&auto=format&fit=crop'} alt={cat.name} className="object-contain max-h-full max-w-full" />
                </div>
                <p className="text-xs font-bold text-neutral-800 group-hover:text-primary-600 truncate max-w-full px-1">
                  {cat.name}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Grid */}
      {featuredProducts.length > 0 && (
        <section className="py-16 max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-neutral-900">Studio tray picks</h3>
              <p className="text-xs text-neutral-500 font-medium font-mono">Clear condition grades. Flat upfront pricing.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((prod) => (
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
                    {prod.condition && (
                      <span className="absolute top-4 left-4 bg-neutral-900 text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-lg tracking-wider">
                        {prod.condition.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                  <div className="p-5 space-y-2">
                    <span className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider">{prod.brandId?.name}</span>
                    <h4 className="text-sm font-bold text-neutral-900 group-hover:text-primary-600 line-clamp-1">{prod.name}</h4>
                    <p className="text-xs text-neutral-400 font-medium">{prod.warranty || 'No Warranty'}</p>
                  </div>
                </div>
                <div className="p-5 pt-0 flex items-center justify-between border-t border-neutral-50 mt-4">
                  <span className="text-base font-extrabold text-neutral-900 font-mono">₹{prod.sellingPrice}</span>
                  <span className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-0.5">
                    Details <ChevronRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Latest Products Section */}
      <section className="py-16 bg-white border-y border-neutral-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-neutral-900">Just inspected</h3>
              <p className="text-xs text-neutral-500 font-medium">Fresh inventory from verified sellers across North India.</p>
            </div>
            <Link href="/products" className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 inline-flex items-center gap-0.5">
              Browse Catalog <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {latestProducts.map((prod) => (
              <Link
                key={prod._id.toString()}
                href={`/products/${prod.slug}`}
                className="bg-neutral-50/50 rounded-2xl border border-neutral-100/70 hover:bg-white hover:border-neutral-200 overflow-hidden hover:shadow-card transition-all duration-300 group flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-square relative overflow-hidden p-6 flex items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={prod.images?.[0] || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=200&auto=format&fit=crop'} 
                      alt={prod.name} 
                      className="object-contain max-h-full max-w-full group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-4 left-4 bg-primary-600/10 text-primary-700 text-[9px] font-bold uppercase px-2 py-0.5 rounded-lg">
                      {prod.condition.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <span className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">{prod.brandId?.name}</span>
                    <h4 className="text-xs font-bold text-neutral-900 group-hover:text-primary-600 line-clamp-1">{prod.name}</h4>
                    <p className="text-[10px] text-neutral-400 font-medium">{prod.warranty || 'No Warranty'}</p>
                  </div>
                </div>
                <div className="p-4 pt-0 flex items-center justify-between border-t border-neutral-100/30 mt-3">
                  <span className="text-sm font-extrabold text-neutral-900 font-mono">₹{prod.sellingPrice}</span>
                  <span className="text-[10px] font-semibold text-neutral-400 group-hover:text-neutral-900">View</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-lg mx-auto mb-16 space-y-3">
          <h3 className="text-2xl font-bold tracking-tight text-neutral-900">Know what you’re buying.</h3>
          <p className="text-sm text-neutral-500 font-medium">Every SeedhaTech device comes with a clear check, grade, and price.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {cms.services?.map((serv: any, index: number) => {
            const Icon = iconMap[serv.iconName] || CheckCircle;
            return (
              <div key={index} className="bg-white p-8 rounded-2xl border border-neutral-100 shadow-card hover:shadow-hover transition duration-300 space-y-4">
                <div className="h-10 w-10 rounded-xl bg-neutral-950 text-white flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-neutral-900">{serv.title}</h4>
                <p className="text-xs text-neutral-400 font-medium leading-relaxed">{serv.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      {cms.testimonials && cms.testimonials.length > 0 && (
        <section className="py-20 bg-neutral-100/30 border-y border-neutral-100">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-lg mx-auto mb-16 space-y-3">
              <h3 className="text-2xl font-bold text-neutral-900">What Our Buyers Say</h3>
              <p className="text-sm text-neutral-400 font-medium">Tested devices, happy developers, and transparent payouts.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {cms.testimonials.map((test: any, index: number) => (
                <div key={index} className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-card flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex gap-0.5">
                      {Array.from({ length: test.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs italic text-neutral-500 font-medium leading-relaxed">"{test.comment}"</p>
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <div className="h-8 w-8 rounded-full overflow-hidden bg-neutral-100 flex-shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={test.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=50'} alt={test.name} className="object-cover h-full w-full" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-neutral-900">{test.name}</h5>
                      <span className="text-[10px] text-neutral-400 font-medium">{test.role}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {cms.faqs && cms.faqs.length > 0 && (
        <section className="py-20 max-w-3xl mx-auto px-6">
          <div className="text-center mb-16 space-y-3">
            <h3 className="text-2xl font-bold text-neutral-900">Frequently Asked Questions</h3>
            <p className="text-sm text-neutral-400 font-medium font-mono">Answers to our most common operations & warranty processes</p>
          </div>

          <div className="space-y-6">
            {cms.faqs.map((faq: any, index: number) => (
              <div key={index} className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-card space-y-2.5">
                <h4 className="text-xs font-extrabold text-neutral-900 flex items-center gap-2">
                  <HelpCircle className="h-4.5 w-4.5 text-neutral-400 flex-shrink-0" />
                  {faq.question}
                </h4>
                <p className="text-xs text-neutral-500 font-medium leading-relaxed pl-6">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="py-16 bg-neutral-950 text-white border-t border-neutral-800 text-center px-6">
        <div className="max-w-md mx-auto space-y-6">
          <h3 className="text-xl md:text-2xl font-extrabold">Get the next smart drop.</h3>
          <p className="text-xs text-neutral-400 font-medium">Newly inspected devices with fair, upfront prices.</p>
          <NewsletterForm />
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-950 text-neutral-400 text-xs py-10 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/seedhatech-horizontal-lockup.png" alt="SeedhaTech" className="w-52 h-14 object-contain object-left" />
            <p className="text-[10px] text-neutral-500 mt-1 max-w-xs">Inspected pre-owned tech across Delhi NCR and North India. Seedhi Deal. Smart Tech.</p>
          </div>
          <div className="flex gap-6 font-semibold">
            <Link href="/products" className="hover:text-primary-500">Browse</Link>
            <Link href="/about" className="hover:text-primary-500">Our story</Link>
            <Link href="/contact" className="hover:text-primary-500">Support</Link>
            <Link href="/vendor" className="hover:text-primary-500">Sell / trade-in</Link>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Navigation Bottom */}
      <BottomNav />
    </div>
  );
}
