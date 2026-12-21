import dbConnect from './db';
import User from '@/models/User';
import Category from '@/models/Category';
import Brand from '@/models/Brand';
import CategorySchema from '@/models/CategorySchema';
import FieldTemplate from '@/models/FieldTemplate';
import VendorProduct from '@/models/VendorProduct';
import Product from '@/models/Product';
import HomepageContent from '@/models/HomepageContent';
import Settings from '@/models/Settings';
import bcrypt from 'bcryptjs';
import prisma from './prisma';

// Pre-defined field templates for PIM
const smartphoneFields = [
  { name: 'ram', label: 'RAM', type: 'dropdown', required: true, options: ['4GB', '6GB', '8GB', '12GB', '16GB'], displayOrder: 1, groupName: 'Performance' },
  { name: 'storage', label: 'Storage', type: 'dropdown', required: true, options: ['64GB', '128GB', '256GB', '512GB', '1TB'], displayOrder: 2, groupName: 'Performance' },
  { name: 'batteryHealth', label: 'Battery Health (%)', type: 'number', required: true, defaultValue: 100, displayOrder: 3, helpText: 'Enter current battery capacity percentage (0-100)', groupName: 'Hardware' },
  { name: 'imei', label: 'IMEI Number', type: 'text', required: true, placeholder: 'Enter 15 digit IMEI', displayOrder: 4, groupName: 'Security' },
  { name: 'screenCondition', label: 'Screen Condition', type: 'dropdown', required: true, options: ['Flawless (No scratches)', 'Good (Light scratches)', 'Fair (Heavy scratches)', 'Cracked / Damaged'], displayOrder: 5, groupName: 'Physical Condition' },
  { name: 'bodyCondition', label: 'Body Condition', type: 'dropdown', required: true, options: ['Like New (Flawless)', 'Good (Minor wear/scratches)', 'Fair (Dents or discoloration)', 'Heavily Damaged'], displayOrder: 6, groupName: 'Physical Condition' },
  { name: 'repairHistory', label: 'Repair History', type: 'textarea', required: false, placeholder: 'List any repairs (e.g. screen replaced)', displayOrder: 7, groupName: 'Maintenance' },
];

const laptopFields = [
  { name: 'processor', label: 'Processor', type: 'dropdown', required: true, options: ['Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'AMD Ryzen 5', 'AMD Ryzen 7', 'Apple M1', 'Apple M2', 'Apple M3'], displayOrder: 1, groupName: 'Performance' },
  { name: 'ram', label: 'RAM', type: 'dropdown', required: true, options: ['8GB', '16GB', '24GB', '32GB', '64GB'], displayOrder: 2, groupName: 'Performance' },
  { name: 'storage', label: 'Storage', type: 'dropdown', required: true, options: ['256GB SSD', '512GB SSD', '1TB SSD', '2TB SSD'], displayOrder: 3, groupName: 'Performance' },
  { name: 'gpu', label: 'Graphics Card (GPU)', type: 'text', required: true, placeholder: 'e.g. RTX 4060, Integrated Intel Xe', displayOrder: 4, groupName: 'Performance' },
  { name: 'displaySize', label: 'Display Size', type: 'dropdown', required: true, options: ['13.3"', '14"', '15.6"', '16"', '17"'], displayOrder: 5, groupName: 'Display' },
  { name: 'batteryCycles', label: 'Battery Cycle Count', type: 'number', required: true, displayOrder: 6, groupName: 'Hardware' }
];

const tabletFields = [
  { name: 'storage', label: 'Storage', type: 'dropdown', required: true, options: ['64GB', '128GB', '256GB', '512GB', '1TB'], displayOrder: 1, groupName: 'Specs' },
  { name: 'connectivity', label: 'Connectivity', type: 'radio', required: true, options: ['Wi-Fi Only', 'Wi-Fi + Cellular'], displayOrder: 2, groupName: 'Specs' },
  { name: 'screenSize', label: 'Screen Size', type: 'text', required: true, placeholder: 'e.g. 10.9", 11", 12.9"', displayOrder: 3, groupName: 'Display' },
  { name: 'batteryHealth', label: 'Battery Health (%)', type: 'number', required: false, displayOrder: 4, groupName: 'Hardware' }
];

const consoleFields = [
  { name: 'storageCapacity', label: 'Storage Capacity', type: 'dropdown', required: true, options: ['500GB', '825GB', '1TB', '2TB'], displayOrder: 1, groupName: 'Specs' },
  { name: 'controllersCount', label: 'Controllers Included', type: 'number', required: true, defaultValue: 1, displayOrder: 2, groupName: 'Bundle' },
  { name: 'firmwareVersion', label: 'Firmware Version', type: 'text', required: false, placeholder: 'e.g. System Software 24.01', displayOrder: 3, groupName: 'Specs' },
  { name: 'gamesIncluded', label: 'Games Included (if any)', type: 'textarea', required: false, placeholder: 'List game names included in bundle', displayOrder: 4, groupName: 'Bundle' }
];

export async function seedDatabase() {
  await dbConnect();

  // 1. Clear Database
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.vendorProduct.deleteMany();
  await User.deleteMany({});
  await Category.deleteMany({});
  await Brand.deleteMany({});
  await CategorySchema.deleteMany({});
  await FieldTemplate.deleteMany({});
  await HomepageContent.deleteMany({});
  await Settings.deleteMany({});

  console.log('Database cleared.');

  // 2. Create Users
  const salt = await bcrypt.genSalt(10);
  const adminPasswordHash = await bcrypt.hash('admin123', salt);
  const vendorPasswordHash = await bcrypt.hash('vendor123', salt);

  const admin = await User.create({
    name: 'Platform Admin',
    email: 'admin@marketplace.com',
    passwordHash: adminPasswordHash,
    role: 'admin'
  });

  const vendor = await User.create({
    name: 'Mukesh Electronics',
    email: 'vendor@marketplace.com',
    passwordHash: vendorPasswordHash,
    role: 'vendor',
    vendorDetails: {
      businessName: 'Mukesh Electronics Pvt Ltd',
      phone: '+91 98765 43210',
      address: 'Shop 42, Nehru Place, New Delhi, India',
      isVerified: true
    }
  });

  console.log('Default accounts created.');

  // 3. Create Categories
  const catSmartphones = await Category.create({ name: 'Smartphones', slug: 'smartphones', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=300&auto=format&fit=crop', displayOrder: 1 });
  const catLaptops = await Category.create({ name: 'Laptops', slug: 'laptops', image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=300&auto=format&fit=crop', displayOrder: 2 });
  const catTablets = await Category.create({ name: 'Tablets', slug: 'tablets', image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?q=80&w=300&auto=format&fit=crop', displayOrder: 3 });
  const catConsoles = await Category.create({ name: 'Gaming Consoles', slug: 'gaming-consoles', image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?q=80&w=300&auto=format&fit=crop', displayOrder: 4 });
  const catWatches = await Category.create({ name: 'Smart Watches', slug: 'smart-watches', image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=300&auto=format&fit=crop', displayOrder: 5 });

  console.log('Categories created.');

  // 4. Create Brands (with category mapping)
  const brandApple = await Brand.create({
    name: 'Apple',
    slug: 'apple',
    categories: [catSmartphones._id, catLaptops._id, catTablets._id, catWatches._id],
    image: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?q=80&w=150&auto=format&fit=crop'
  });

  const brandSamsung = await Brand.create({
    name: 'Samsung',
    slug: 'samsung',
    categories: [catSmartphones._id, catTablets._id, catWatches._id],
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=150&auto=format&fit=crop'
  });

  const brandDell = await Brand.create({
    name: 'Dell',
    slug: 'dell',
    categories: [catLaptops._id],
    image: 'https://images.unsplash.com/photo-158872657578-7efd1f1555ed?q=80&w=150&auto=format&fit=crop'
  });

  const brandSony = await Brand.create({
    name: 'Sony',
    slug: 'sony',
    categories: [catConsoles._id],
    image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=150&auto=format&fit=crop'
  });

  const brandOnePlus = await Brand.create({
    name: 'OnePlus',
    slug: 'oneplus',
    categories: [catSmartphones._id],
    image: 'https://images.unsplash.com/photo-1616348436168-de43ad0db179?q=80&w=150&auto=format&fit=crop'
  });

  console.log('Brands and mapping created.');

  // 5. Create Field Templates
  const tempPhone = await FieldTemplate.create({ name: 'Smartphone Template', description: 'Default dynamic fields for cellular mobile devices', fields: smartphoneFields });
  const tempLaptop = await FieldTemplate.create({ name: 'Laptop Template', description: 'Default dynamic fields for personal computing laptops', fields: laptopFields });
  const tempTablet = await FieldTemplate.create({ name: 'Tablet Template', description: 'Default dynamic fields for touch tablets', fields: tabletFields });
  const tempConsole = await FieldTemplate.create({ name: 'Gaming Console Template', description: 'Default dynamic fields for gaming systems', fields: consoleFields });

  console.log('Field templates created.');

  // 6. Create Category Schemas using Templates
  const schemaSmartphones = await CategorySchema.create({ categoryId: catSmartphones._id, fields: tempPhone.fields });
  const schemaLaptops = await CategorySchema.create({ categoryId: catLaptops._id, fields: tempLaptop.fields });
  const schemaTablets = await CategorySchema.create({ categoryId: catTablets._id, fields: tempTablet.fields });
  const schemaConsoles = await CategorySchema.create({ categoryId: catConsoles._id, fields: tempConsole.fields });

  // For smart watches, let's create a custom field schema manually to test non-templated schema creation
  const schemaWatches = await CategorySchema.create({
    categoryId: catWatches._id,
    fields: [
      { name: 'dialSize', label: 'Dial Size (mm)', type: 'dropdown', required: true, options: ['38mm', '40mm', '41mm', '42mm', '44mm', '45mm', '49mm'], displayOrder: 1, groupName: 'Physical Specs' },
      { name: 'connectivityWatch', label: 'Connectivity Type', type: 'dropdown', required: true, options: ['GPS Only', 'GPS + Cellular'], displayOrder: 2, groupName: 'Hardware' },
      { name: 'batteryHealthWatch', label: 'Battery Health (%)', type: 'number', required: true, displayOrder: 3, groupName: 'Hardware' }
    ]
  });

  console.log('Category Schemas generated.');

  // 7. Create Sample VendorProducts & approved Products

  // Sub 1: iPhone 15 Pro Max (Approved and Live)
  const vProduct1 = await VendorProduct.create({
    vendorId: vendor._id,
    categoryId: catSmartphones._id,
    brandId: brandApple._id,
    status: 'approved',
    expectedPrice: 950,
    dynamicValues: {
      ram: '8GB',
      storage: '256GB',
      batteryHealth: 92,
      imei: '358912440987123',
      screenCondition: 'Flawless (No scratches)',
      bodyCondition: 'Like New (Flawless)',
      repairHistory: 'None. Always used with case.'
    },
    images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=600&auto=format&fit=crop'],
    remarks: 'Original box and charging cable included.',
    approvalHistory: [
      { status: 'submitted', updatedBy: vendor._id, updatedAt: new Date(Date.now() - 3600000 * 24 * 3) },
      { status: 'under_review', updatedBy: admin._id, updatedAt: new Date(Date.now() - 3600000 * 24 * 2), comment: 'Verifying IMEI number.' },
      { status: 'approved', updatedBy: admin._id, updatedAt: new Date(Date.now() - 3600000 * 24 * 1), comment: 'IMEI verified. Item condition matches images.' }
    ]
  });

  const product1 = await Product.create({
    vendorProductId: vProduct1._id,
    vendorId: vendor._id,
    categoryId: catSmartphones._id,
    brandId: brandApple._id,
    name: 'Apple iPhone 15 Pro (256GB) - Space Black',
    slug: 'apple-iphone-15-pro-256gb-space-black',
    expectedPrice: 950,
    sellingPrice: 1049, // Markup for platform
    dynamicValues: vProduct1.dynamicValues,
    images: vProduct1.images,
    status: 'active',
    isFeatured: true,
    inventory: 1,
    warranty: '6 Months Warranty',
    condition: 'like_new',
    seo: {
      title: 'Buy Apple iPhone 15 Pro 256GB Space Black (Used/Like New)',
      description: 'Excellent condition pre-owned Apple iPhone 15 Pro 256GB. Fully tested, quality checked by experts, with 6 months store warranty.'
    }
  });

  // Sub 2: MacBook Pro 16 M2 (Approved and Live)
  const vProduct2 = await VendorProduct.create({
    vendorId: vendor._id,
    categoryId: catLaptops._id,
    brandId: brandApple._id,
    status: 'approved',
    expectedPrice: 1400,
    dynamicValues: {
      processor: 'Apple M2',
      ram: '16GB',
      storage: '512GB SSD',
      gpu: '19-core GPU',
      displaySize: '16"',
      batteryCycles: 84
    },
    images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=600&auto=format&fit=crop'],
    remarks: 'MacBook is in fantastic condition. Comes with Apple 140W fast charger.',
    approvalHistory: [
      { status: 'submitted', updatedBy: vendor._id, updatedAt: new Date(Date.now() - 3600000 * 24 * 2) },
      { status: 'approved', updatedBy: admin._id, updatedAt: new Date(Date.now() - 3600000 * 24 * 1), comment: 'Approved for listing.' }
    ]
  });

  const product2 = await Product.create({
    vendorProductId: vProduct2._id,
    vendorId: vendor._id,
    categoryId: catLaptops._id,
    brandId: brandApple._id,
    name: 'Apple MacBook Pro 16" (M2 Pro, 16GB RAM, 512GB SSD)',
    slug: 'apple-macbook-pro-16-m2-pro-16gb-ram-512gb-ssd',
    expectedPrice: 1400,
    sellingPrice: 1499,
    dynamicValues: vProduct2.dynamicValues,
    images: vProduct2.images,
    status: 'active',
    isFeatured: true,
    inventory: 1,
    warranty: '90 Days Store Warranty',
    condition: 'good',
    seo: {
      title: 'Refurbished MacBook Pro 16-inch M2 Pro 16GB RAM 512GB SSD',
      description: 'Excellent condition pre-owned MacBook Pro 16-inch M2 Pro. Tested, validated battery cycles, includes original charging accessories.'
    }
  });

  // Sub 3: Sony PlayStation 5 (Approved and Live)
  const vProduct3 = await VendorProduct.create({
    vendorId: vendor._id,
    categoryId: catConsoles._id,
    brandId: brandSony._id,
    status: 'approved',
    expectedPrice: 320,
    dynamicValues: {
      storageCapacity: '825GB',
      controllersCount: 2,
      firmwareVersion: 'v24.02-09.20.00',
      gamesIncluded: 'Marvel Spider-Man 2 (Disc), EA Sports FC 24 (Disc)'
    },
    images: ['https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=600&auto=format&fit=crop'],
    remarks: 'DualSense controller is like new, second controller has tiny scratch but works fine.',
    approvalHistory: [
      { status: 'submitted', updatedBy: vendor._id, updatedAt: new Date(Date.now() - 3600000 * 12) },
      { status: 'approved', updatedBy: admin._id, updatedAt: new Date(Date.now() - 3600000 * 6), comment: 'Console verified. Discs checked and working.' }
    ]
  });

  const product3 = await Product.create({
    vendorProductId: vProduct3._id,
    vendorId: vendor._id,
    categoryId: catConsoles._id,
    brandId: brandSony._id,
    name: 'Sony PlayStation 5 Console Bundle (825GB, 2 Controllers, 2 Games)',
    slug: 'sony-playstation-5-console-bundle-825gb-2-controllers-2-games',
    expectedPrice: 320,
    sellingPrice: 379,
    dynamicValues: vProduct3.dynamicValues,
    images: vProduct3.images,
    status: 'active',
    isFeatured: false,
    inventory: 1,
    warranty: '6 Months Vendor Warranty',
    condition: 'good',
    seo: {
      title: 'Sony PS5 Console Bundle pre-owned with 2 Controllers & Games',
      description: 'Buy a reliable pre-owned PlayStation 5 Console including 2 controllers and 2 physical games. Checked and formatted.'
    }
  });

  // Sub 4: Galaxy S24 Ultra (Submitted, waiting approval)
  const vProduct4 = await VendorProduct.create({
    vendorId: vendor._id,
    categoryId: catSmartphones._id,
    brandId: brandSamsung._id,
    status: 'submitted',
    expectedPrice: 800,
    dynamicValues: {
      ram: '12GB',
      storage: '256GB',
      batteryHealth: 98,
      imei: '357999881112223',
      screenCondition: 'Flawless (No scratches)',
      bodyCondition: 'Like New (Flawless)',
      repairHistory: 'None'
    },
    images: ['https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=600&auto=format&fit=crop'],
    remarks: 'Purchased 3 months ago. Box, bill and stylus included.',
    approvalHistory: [
      { status: 'submitted', updatedBy: vendor._id, updatedAt: new Date() }
    ]
  });

  // Sub 5: Dell XPS 15 (Needs Changes)
  const vProduct5 = await VendorProduct.create({
    vendorId: vendor._id,
    categoryId: catLaptops._id,
    brandId: brandDell._id,
    status: 'needs_changes',
    expectedPrice: 900,
    dynamicValues: {
      processor: 'Intel Core i7',
      ram: '16GB',
      storage: '512GB SSD',
      gpu: 'GTX 1650 Ti',
      displaySize: '15.6"',
      batteryCycles: 382
    },
    images: ['https://images.unsplash.com/photo-1593642632823-8f785ba67e45?q=80&w=600&auto=format&fit=crop'],
    remarks: 'Battery health is around 70% due to high cycle count. Tiny scratch on cover.',
    approvalHistory: [
      { status: 'submitted', updatedBy: vendor._id, updatedAt: new Date(Date.now() - 3600000 * 48) },
      { status: 'needs_changes', updatedBy: admin._id, updatedAt: new Date(Date.now() - 3600000 * 24), comment: 'Please upload a close-up picture of the scratch on the cover, and verify the expected price since the battery cycle count is high.' }
    ]
  });

  console.log('Sample vendor submissions and products seeded.');

  // 8. Create HomepageContent CMS Data
  await HomepageContent.create({
    heroSlides: [
      {
        title: 'Smart tech, checked properly.',
        subtitle: 'Inspected smartphones, gaming consoles and cameras across Delhi NCR and North India.',
        ctaText: 'Shop inspected devices',
        ctaLink: '/products',
        image: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?q=80&w=1200&auto=format&fit=crop'
      },
      {
        title: 'Upgrade Responsibly',
        subtitle: 'Sell your unused gadgets to verified vendors instantly or buy verified products.',
        ctaText: 'Sell Your Device',
        ctaLink: '/vendor',
        image: 'https://images.unsplash.com/photo-1555664424-778a1e5e1b48?q=80&w=1200&auto=format&fit=crop'
      }
    ],
    featuredCategories: [catSmartphones._id, catLaptops._id, catTablets._id, catConsoles._id],
    featuredProducts: [product1._id, product2._id],
    services: [
      { title: 'Quality Checked Devices', description: 'Every device undergoes a comprehensive 40-point technical checklist before shipping.', iconName: 'CheckCircle' },
      { title: 'Store Warranty Included', description: 'Rest easy with a complementary 3 to 12 months seller warranty on all devices.', iconName: 'ShieldCheck' },
      { title: 'Verified Trusted Vendors', description: 'We partner only with registered business entities that possess verified trading licenses.', iconName: 'UserCheck' },
      { title: 'Doorstep Pickup & Delivery', description: 'Get safe packaging and home delivery or selling pickup right at your convenience.', iconName: 'Truck' },
      { title: 'Secure Encrypted Payments', description: 'Your transactions are encrypted and secured with modern safety safeguards.', iconName: 'CreditCard' },
      { title: 'Professional Help Support', description: 'Get live expert human help for matching your electronics needs.', iconName: 'Headphones' }
    ],
    faqs: [
      { question: 'What does "Quality Checked" mean?', answer: 'Each item listed goes through a full diagnosis including battery checks, display check, camera tests, button feedback, Bluetooth/Wi-Fi connection testing, and security checks against stolen device logs.' },
      { question: 'How long does shipping take?', answer: 'Orders are processed by vendors within 24 hours. Depending on your location, shipping takes 2 to 5 business days.' },
      { question: 'What is the return/exchange policy?', answer: 'We offer a 7-day hassle-free replacement policy if the product delivered does not match the specifications or condition rating listed in the description.' },
      { question: 'Can I negotiate the selling price?', answer: 'Prices are fixed and pre-negotiated with vendors to offer the best possible value directly to buyers, avoiding annoying negotiation threads.' }
    ],
    testimonials: [
      { name: 'Arjun Sharma', role: 'Software Engineer', comment: 'Bought a Macbook Pro 16". The battery cycles were exactly 84 as advertised and the device looked brand new. Extremely pleased with this purchase!', rating: 5, avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=100&auto=format&fit=crop' },
      { name: 'Sarah Miller', role: 'Digital Creator', comment: 'I submitted my iPad for sale. The verification process was transparent and I received my payment within 2 days of delivery. Highly professional marketplace!', rating: 5, avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop' },
      { name: 'Rahul Dev', role: 'Casual Gamer', comment: 'The PS5 grade and controller check matched the report. Straightforward buying experience.', rating: 4, avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop' }
    ],
    announcement: {
      text: '⚡ Back to College Sale: Get additional 5% off on all pre-owned Laptops! Code: STUDY5',
      isActive: true
    }
  });

  console.log('Homepage CMS seeded.');

  // 9. Create Settings
  await Settings.create({});

  console.log('Settings initialized.');
  console.log('Database Seeding finished successfully!');
}
