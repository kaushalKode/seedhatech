import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Brand from '@/models/Brand';

export async function GET(request: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(request.url);

    // Read queries
    const search = searchParams.get('search');
    const category = searchParams.get('category'); // Slug or ID
    const brand = searchParams.get('brand'); // Slug or ID
    const condition = searchParams.get('condition'); // 'like_new' | 'good' | 'fair'
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const sort = searchParams.get('sort'); // 'newest' | 'price_asc' | 'price_desc'
    const featured = searchParams.get('featured'); // 'true'

    const query: any = { status: 'active' };

    // 1. Category filter
    if (category) {
      // Find category by slug first
      const catObj = await Category.findOne({ slug: category });
      if (catObj) {
        query.categoryId = catObj._id;
      } else if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.categoryId = category;
      }
    }

    // 2. Brand filter
    if (brand) {
      const brandObj = await Brand.findOne({ slug: brand });
      if (brandObj) {
        query.brandId = brandObj._id;
      } else if (brand.match(/^[0-9a-fA-F]{24}$/)) {
        query.brandId = brand;
      }
    }

    // 3. Condition filter
    if (condition) {
      query.condition = condition;
    }

    // 4. Featured filter
    if (featured === 'true') {
      query.isFeatured = true;
    }

    // 5. Price range filter
    if (minPrice || maxPrice) {
      query.sellingPrice = {};
      if (minPrice) query.sellingPrice.$gte = Number(minPrice);
      if (maxPrice) query.sellingPrice.$lte = Number(maxPrice);
    }

    // 6. Text search filter
    if (search) {
      query.$text = { $search: search };
    }

    // Build sort option
    let sortOption: any = { createdAt: -1 }; // default newest
    if (sort === 'price_asc') {
      sortOption = { sellingPrice: 1 };
    } else if (sort === 'price_desc') {
      sortOption = { sellingPrice: -1 };
    }

    const products = await Product.find(query)
      .populate('categoryId', 'name slug image')
      .populate('brandId', 'name slug image')
      .populate({
        path: 'vendorId',
        select: 'name vendorDetails' // only expose safe vendor details, no password/email
      })
      .sort(sortOption);

    return NextResponse.json({ success: true, count: products.length, products });
  } catch (error: any) {
    console.error('Fetch public products list error:', error);
    return NextResponse.json({ success: false, message: 'Failed to fetch products.' }, { status: 500 });
  }
}
