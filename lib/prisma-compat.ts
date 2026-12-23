import prisma from './prisma';

const prismaAny: any = prisma;

type AnyRecord = Record<string, any>;

function id(value: any) {
  return value?._id ?? value?.id ?? value;
}

function legacyDoc<T extends AnyRecord>(row: T | null): any {
  if (!row) return null;
  return { ...row, _id: row.id };
}

function jsonObject(value: any): AnyRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function vendorDetails(row: AnyRecord) {
  return {
    businessName: row.businessName || '',
    phone: row.phone || '',
    address: row.address || '',
    isVerified: Boolean(row.isVerified),
  };
}

function mapUser(row: AnyRecord | null, includePassword = true): any {
  if (!row) return null;
  const result: AnyRecord = legacyDoc(row);
  result.vendorDetails = vendorDetails(row);
  if (!includePassword) delete result.passwordHash;
  return result;
}

function mapCategory(row: AnyRecord | null): any {
  return row ? legacyDoc(row) : null;
}

function mapBrand(row: AnyRecord | null): any {
  if (!row) return null;
  const result = legacyDoc(row);
  result.categories = (row.categories || []).map((item: any) => {
    const category = item.category || item;
    return category?.id ? legacyDoc(category) : category;
  });
  return result;
}

function mapSchema(row: AnyRecord | null): any {
  if (!row) return null;
  return { ...legacyDoc(row), fields: Array.isArray(row.fields) ? row.fields : [] };
}

function mapTemplate(row: AnyRecord | null): any {
  if (!row) return null;
  return { ...legacyDoc(row), fields: Array.isArray(row.fields) ? row.fields : [] };
}

function mapApproval(row: AnyRecord): any {
  return {
    ...legacyDoc(row),
    updatedBy: row.updatedBy,
    updatedAt: row.updatedAt,
    comment: row.comment || '',
  };
}

function mapVendorProduct(row: AnyRecord | null): any {
  if (!row) return null;
  const result: AnyRecord = {
    ...legacyDoc(row),
    vendorId: row.vendor ? mapUser(row.vendor, false) : row.vendorId,
    categoryId: row.category ? mapCategory(row.category) : row.categoryId,
    brandId: row.brand ? mapBrand(row.brand) : row.brandId,
    dynamicValues: jsonObject(row.dynamicValues),
    images: Array.isArray(row.images) ? row.images : [],
    approvalHistory: (row.approvalHistory || []).map(mapApproval),
  };
  return result;
}

function mapProduct(row: AnyRecord | null): any {
  if (!row) return null;
  return {
    ...legacyDoc(row),
    vendorProductId: row.vendorProductId,
    vendorId: row.vendor ? mapUser(row.vendor, false) : row.vendorId,
    categoryId: row.category ? mapCategory(row.category) : row.categoryId,
    brandId: row.brand ? mapBrand(row.brand) : row.brandId,
    dynamicValues: jsonObject(row.dynamicValues),
    images: Array.isArray(row.images) ? row.images : [],
    seo: { title: row.seoTitle || '', description: row.seoDescription || '' },
  };
}

function mapOrder(row: AnyRecord | null): any {
  if (!row) return null;
  return {
    ...legacyDoc(row),
    buyerInfo: {
      name: row.buyerName,
      email: row.buyerEmail,
      phone: row.buyerPhone,
      address: row.buyerAddress,
    },
    items: (row.items || []).map((item: any) => ({
      ...legacyDoc(item),
      productId: item.product ? mapProduct(item.product) : item.productId,
      price: item.price,
      quantity: item.quantity,
    })),
  };
}

function mapHomepage(row: AnyRecord | null): any {
  if (!row) return null;
  return {
    ...legacyDoc(row),
    heroSlides: Array.isArray(row.heroSlides) ? row.heroSlides : [],
    featuredCategories: (row.featuredCategories || []).map((x: any) => x.id || x),
    featuredProducts: (row.featuredProducts || []).map((x: any) => x.id || x),
    services: Array.isArray(row.services) ? row.services : [],
    faqs: Array.isArray(row.faqs) ? row.faqs : [],
    testimonials: Array.isArray(row.testimonials) ? row.testimonials : [],
    announcement: {
      text: row.announcementText || '',
      isActive: Boolean(row.announcementActive),
      link: row.announcementLink || '',
    },
  };
}

function mapSettings(row: AnyRecord | null): any {
  return row ? legacyDoc(row) : null;
}

class LegacyQuery<T> implements PromiseLike<T> {
  private sortSpec: AnyRecord | null = null;
  private limitValue: number | null = null;
  private excluded: string[] = [];
  constructor(private loader: () => Promise<T>, private many = false) {}
  populate(_path: string | AnyRecord, _select?: string | AnyRecord) { return this; }
  sort(spec: AnyRecord) { this.sortSpec = spec; return this; }
  limit(value: number) { this.limitValue = value; return this; }
  select(spec: string | AnyRecord) {
    if (typeof spec !== 'string') return this;
    this.excluded = spec.split(/\s+/).filter((x) => x.startsWith('-')).map((x) => x.slice(1));
    return this;
  }
  async exec(): Promise<T> {
    const value: any = await this.loader();
    if (!this.many) return this.strip(value) as T;
    let rows = Array.isArray(value) ? [...value] : [];
    if (this.sortSpec) {
      const entries = Object.entries(this.sortSpec);
      rows.sort((a, b) => {
        for (const [key, direction] of entries) {
          const av = a?.[key]; const bv = b?.[key];
          if (av === bv) continue;
          return (av > bv ? 1 : -1) * Number(direction);
        }
        return 0;
      });
    }
    if (this.limitValue !== null) rows = rows.slice(0, this.limitValue);
    return rows.map((row) => this.strip(row)) as T;
  }
  private strip(value: any): any {
    if (!value || !this.excluded.length) return value;
    const copy = { ...value };
    for (const field of this.excluded) delete copy[field];
    return copy;
  }
  then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null) {
    return this.exec().then(onfulfilled, onrejected);
  }
}

function queryMany(loader: () => Promise<any[]>): LegacyQuery<any[]> {
  return new LegacyQuery(loader, true);
}

function queryOne(loader: () => Promise<any | null>): LegacyQuery<any | null> {
  return new LegacyQuery(loader, false);
}

const userInclude = {};
const categoryInclude = {};
const brandRelationInclude = { categories: { include: { category: true } } };
const brandInclude = { include: brandRelationInclude };
const submissionInclude = {
  vendor: true,
  category: true,
  brand: brandInclude,
  approvalHistory: true,
};
const productInclude = { vendor: true, category: true, brand: brandInclude };
// The order view needs the product snapshot fields only. Keep this include
// independent from the richer product relations used by catalog/admin queries.
const orderInclude = { items: { include: { product: true } } };

const userWhere = (filter: AnyRecord = {}) => ({
  ...(filter._id || filter.id ? { id: id(filter._id || filter.id) } : {}),
  ...(filter.email ? { email: filter.email } : {}),
  ...(filter.role ? { role: filter.role } : {}),
});

const idWhere = (filter: AnyRecord = {}) => {
  const value = filter._id || filter.id;
  if (value?.$in) return { id: { in: value.$in.map((item: any) => id(item)) } };
  if (value?.$ne) return { id: { not: id(value.$ne) } };
  return value ? { id: id(value) } : {};
};

const categoryWhere = (filter: AnyRecord = {}) => ({
  ...idWhere(filter),
  ...(filter.slug ? { slug: filter.slug } : {}),
  ...(filter.isActive !== undefined ? { isActive: filter.isActive } : {}),
});

const brandWhere = (filter: AnyRecord = {}) => ({
  ...idWhere(filter),
  ...(filter.slug ? { slug: filter.slug } : {}),
  ...(filter.isActive !== undefined ? { isActive: filter.isActive } : {}),
  ...(filter.categories ? { categories: { some: { categoryId: id(filter.categories) } } } : {}),
});

const submissionWhere = (filter: AnyRecord = {}) => ({
  ...(filter._id || filter.id ? { id: id(filter._id || filter.id) } : {}),
  ...(filter.vendorId ? { vendorId: id(filter.vendorId) } : {}),
  ...(filter.categoryId ? { categoryId: id(filter.categoryId) } : {}),
  ...(filter.brandId ? { brandId: id(filter.brandId) } : {}),
  ...(typeof filter.status === 'string' ? { status: filter.status } : {}),
  ...(filter.status?.$ne ? { status: { not: filter.status.$ne } } : {}),
});

function productWhere(filter: AnyRecord = {}) {
  const where: AnyRecord = {
    ...(filter._id || filter.id ? { id: id(filter._id || filter.id) } : {}),
    ...(filter.slug ? { slug: filter.slug } : {}),
    ...(filter.status ? { status: filter.status } : {}),
    ...(filter.categoryId ? { categoryId: id(filter.categoryId) } : {}),
    ...(filter.brandId ? { brandId: id(filter.brandId) } : {}),
    ...(filter.vendorId ? { vendorId: id(filter.vendorId) } : {}),
    ...(filter.condition ? { condition: filter.condition } : {}),
    ...(filter.isFeatured !== undefined ? { isFeatured: filter.isFeatured } : {}),
  };
  if (filter.sellingPrice) {
    where.sellingPrice = {
      ...(filter.sellingPrice.$gte !== undefined ? { gte: Number(filter.sellingPrice.$gte) } : {}),
      ...(filter.sellingPrice.$lte !== undefined ? { lte: Number(filter.sellingPrice.$lte) } : {}),
    };
  }
  if (filter.$text?.$search) where.name = { contains: String(filter.$text.$search) };
  if (filter._id?.$ne) where.id = { not: id(filter._id.$ne) };
  if (filter._id?.$in) where.id = { in: filter._id.$in.map((value: any) => id(value)) };
  return where;
}

function createUserData(data: AnyRecord) {
  const details = data.vendorDetails || {};
  return {
    name: data.name,
    email: String(data.email).toLowerCase(),
    passwordHash: data.passwordHash,
    role: data.role || 'vendor',
    businessName: details.businessName || '',
    phone: details.phone || '',
    address: details.address || '',
    isVerified: Boolean(details.isVerified),
  };
}

async function createSubmission(data: AnyRecord) {
  const submission = await prismaAny.vendorProduct.create({
    data: {
      vendorId: id(data.vendorId), categoryId: id(data.categoryId), brandId: id(data.brandId),
      status: data.status || 'draft', expectedPrice: Number(data.expectedPrice),
      dynamicValues: data.dynamicValues || {}, images: data.images || [], remarks: data.remarks || '',
      visitLocation: data.visitLocation || '',
      preferredVisitDate: data.preferredVisitDate || '',
      preferredVisitTime: data.preferredVisitTime || '',
      approvalHistory: data.approvalHistory ? { create: data.approvalHistory.map((entry: any) => ({
        status: entry.status, updatedBy: id(entry.updatedBy), updatedAt: entry.updatedAt || new Date(), comment: entry.comment || '',
      })) } : undefined,
    }, include: submissionInclude,
  });
  return mapVendorProduct(submission);
}

export const User = {
  find(filter: AnyRecord = {}) { return queryMany(async () => (await prismaAny.user.findMany({ where: userWhere(filter), include: userInclude })).map((r: any) => mapUser(r))); },
  findOne(filter: AnyRecord = {}) { return queryOne(async () => mapUser(await prismaAny.user.findFirst({ where: userWhere(filter), include: userInclude }))); },
  findById(value: any) { return queryOne(async () => mapUser(await prismaAny.user.findUnique({ where: { id: id(value) }, include: userInclude }))); },
  create(data: AnyRecord) { return prismaAny.user.create({ data: createUserData(data) }).then((r: any) => mapUser(r)); },
  countDocuments(filter: AnyRecord = {}) { return prismaAny.user.count({ where: userWhere(filter) }); },
  deleteMany(filter: AnyRecord = {}) { return prismaAny.user.deleteMany({ where: userWhere(filter) }); },
};

export const Category = {
  find(filter: AnyRecord = {}) { return queryMany(async () => (await prismaAny.category.findMany({ where: categoryWhere(filter) })).map(mapCategory)); },
  findOne(filter: AnyRecord = {}) { return queryOne(async () => mapCategory(await prismaAny.category.findFirst({ where: categoryWhere(filter) }))); },
  findById(value: any) { return queryOne(async () => mapCategory(await prismaAny.category.findUnique({ where: { id: id(value) } }))); },
  create(data: AnyRecord) { return prismaAny.category.create({ data: { name: data.name, slug: data.slug, image: data.image || '', displayOrder: data.displayOrder !== undefined ? Number(data.displayOrder) : 0, isActive: data.isActive !== undefined ? Boolean(data.isActive) : true } }).then(mapCategory); },
  findByIdAndUpdate(value: any, data: AnyRecord, _options?: AnyRecord) { return prismaAny.category.update({ where: { id: id(value) }, data }).then(mapCategory).catch((error: any) => { if (error?.code === 'P2025') return null; throw error; }); },
  findByIdAndDelete(value: any) { return prismaAny.category.delete({ where: { id: id(value) } }).then(mapCategory).catch(() => null); },
  deleteMany(filter: AnyRecord = {}) { return prismaAny.category.deleteMany({ where: categoryWhere(filter) }); },
};

export const Brand = {
  find(filter: AnyRecord = {}) { return queryMany(async () => (await prismaAny.brand.findMany({ where: brandWhere(filter), include: brandRelationInclude })).map(mapBrand)); },
  findOne(filter: AnyRecord = {}) { return queryOne(async () => mapBrand(await prismaAny.brand.findFirst({ where: brandWhere(filter), include: brandRelationInclude }))); },
  findById(value: any) { return queryOne(async () => mapBrand(await prismaAny.brand.findUnique({ where: { id: id(value) }, include: brandRelationInclude }))); },
  create(data: AnyRecord) { return prismaAny.brand.create({ data: { name: data.name, slug: data.slug, image: data.image || '', isActive: data.isActive !== undefined ? Boolean(data.isActive) : true, categories: { create: (data.categories || []).map((categoryId: any) => ({ category: { connect: { id: id(categoryId) } } })) } }, include: brandRelationInclude }).then(mapBrand); },
  findByIdAndUpdate(value: any, data: AnyRecord, _options?: AnyRecord) { return prismaAny.$transaction(async (tx: any) => { if (data.categories) await tx.brandCategory.deleteMany({ where: { brandId: id(value) } }); return tx.brand.update({ where: { id: id(value) }, data: { name: data.name, slug: data.slug, image: data.image || '', isActive: data.isActive !== undefined ? Boolean(data.isActive) : true, ...(data.categories ? { categories: { create: data.categories.map((categoryId: any) => ({ category: { connect: { id: id(categoryId) } } })) } } : {}) }, include: brandRelationInclude }); }).then(mapBrand).catch((error: any) => { if (error?.code === 'P2025') return null; throw error; }); },
  findByIdAndDelete(value: any) { return prismaAny.brand.delete({ where: { id: id(value) } }).then(mapBrand).catch(() => null); },
  deleteMany(filter: AnyRecord = {}) { return prismaAny.brand.deleteMany({ where: brandWhere(filter) }); },
};

export const CategorySchema = {
  findOne(filter: AnyRecord = {}) { return queryOne(async () => mapSchema(await prismaAny.categorySchema.findFirst({ where: { ...(filter.categoryId ? { categoryId: id(filter.categoryId) } : {}) } }))); },
  create(data: AnyRecord) { return prismaAny.categorySchema.create({ data: { categoryId: id(data.categoryId), fields: data.fields || [] } }).then(mapSchema); },
  findOneAndUpdate(filter: AnyRecord, data: AnyRecord, _options?: AnyRecord) { return prismaAny.categorySchema.upsert({ where: { categoryId: id(filter.categoryId || data.categoryId) }, create: { categoryId: id(data.categoryId), fields: data.fields || [] }, update: { fields: data.fields || [] } }).then(mapSchema); },
  deleteMany(_filter?: AnyRecord) { return prismaAny.categorySchema.deleteMany(); },
};

export const FieldTemplate = {
  find(filter: AnyRecord = {}) { return queryMany(async () => (await prismaAny.fieldTemplate.findMany({ where: {}, orderBy: { name: 'asc' } })).map(mapTemplate)); },
  findOne(filter: AnyRecord = {}) { return queryOne(async () => mapTemplate(await prismaAny.fieldTemplate.findFirst({ where: filter.name ? { name: filter.name } : {} }))); },
  create(data: AnyRecord) { return prismaAny.fieldTemplate.create({ data: { name: data.name, description: data.description || '', fields: data.fields || [] } }).then(mapTemplate); },
  findByIdAndDelete(value: any) { return prismaAny.fieldTemplate.delete({ where: { id: id(value) } }).then(mapTemplate).catch(() => null); },
  deleteMany(_filter?: AnyRecord) { return prismaAny.fieldTemplate.deleteMany(); },
};

export const VendorProduct = {
  find(filter: AnyRecord = {}) { return queryMany(async () => (await prismaAny.vendorProduct.findMany({ where: submissionWhere(filter), include: submissionInclude })).map(mapVendorProduct)); },
  findOne(filter: AnyRecord = {}) { return queryOne(async () => mapVendorProduct(await prismaAny.vendorProduct.findFirst({ where: submissionWhere(filter), include: submissionInclude }))); },
  findById(value: any) { return queryOne(async () => mapVendorProduct(await prismaAny.vendorProduct.findUnique({ where: { id: id(value) }, include: submissionInclude }))); },
  create(data: AnyRecord) { return createSubmission(data); },
  countDocuments(filter: AnyRecord = {}) { return prismaAny.vendorProduct.count({ where: submissionWhere(filter) }); },
  deleteMany(_filter?: AnyRecord) { return prismaAny.vendorProduct.deleteMany(); },
};

export const Product = {
  find(filter: AnyRecord = {}) { return queryMany(async () => (await prismaAny.product.findMany({ where: productWhere(filter), include: productInclude })).map(mapProduct)); },
  findOne(filter: AnyRecord = {}) { return queryOne(async () => mapProduct(await prismaAny.product.findFirst({ where: productWhere(filter), include: productInclude }))); },
  findById(value: any) { return queryOne(async () => mapProduct(await prismaAny.product.findUnique({ where: { id: id(value) }, include: productInclude }))); },
  create(data: AnyRecord) { return prismaAny.product.create({ data: { vendorProductId: id(data.vendorProductId), vendorId: id(data.vendorId), categoryId: id(data.categoryId), brandId: id(data.brandId), name: data.name, slug: data.slug, sellingPrice: Number(data.sellingPrice), expectedPrice: Number(data.expectedPrice), dynamicValues: data.dynamicValues || {}, images: data.images || [], status: data.status || 'active', isFeatured: Boolean(data.isFeatured), inventory: data.inventory !== undefined ? Number(data.inventory) : 1, warranty: data.warranty || '', condition: data.condition, seoTitle: data.seo?.title || '', seoDescription: data.seo?.description || '' }, include: productInclude }).then(mapProduct); },
  findOneAndUpdate(filter: AnyRecord, data: AnyRecord, _options?: AnyRecord) { return prismaAny.product.upsert({ where: { vendorProductId: id(filter.vendorProductId) }, create: { vendorProductId: id(data.vendorProductId), vendorId: id(data.vendorId), categoryId: id(data.categoryId), brandId: id(data.brandId), name: data.name, slug: data.slug, sellingPrice: Number(data.sellingPrice), expectedPrice: Number(data.expectedPrice), dynamicValues: data.dynamicValues || {}, images: data.images || [], status: data.status || 'active', isFeatured: Boolean(data.isFeatured), inventory: data.inventory !== undefined ? Number(data.inventory) : 1, warranty: data.warranty || '', condition: data.condition, seoTitle: data.seo?.title || '', seoDescription: data.seo?.description || '' }, update: { ...(['name','slug','sellingPrice','expectedPrice','dynamicValues','images','status','isFeatured','inventory','warranty','condition'].reduce((acc: any, key) => { if (data[key] !== undefined) acc[key] = key === 'sellingPrice' || key === 'expectedPrice' || key === 'inventory' ? Number(data[key]) : data[key]; return acc; }, {})), ...(data.seo ? { seoTitle: data.seo.title || '', seoDescription: data.seo.description || '' } : {}) }, include: productInclude }).then(mapProduct); },
  findByIdAndUpdate(value: any, data: AnyRecord, _options?: AnyRecord) {
    const { seo, ...plainData } = data;
    return prismaAny.product.update({
      where: { id: id(value) },
      data: { ...plainData, ...(seo ? { seoTitle: seo.title || '', seoDescription: seo.description || '' } : {}) },
      include: productInclude
    }).then(mapProduct).catch(() => null);
  },
  findOneAndDelete(filter: AnyRecord) { return prismaAny.product.delete({ where: { vendorProductId: id(filter.vendorProductId) } }).then(mapProduct).catch(() => null); },
  findByIdAndDelete(value: any) { return prismaAny.product.delete({ where: { id: id(value) } }).then(mapProduct).catch(() => null); },
  countDocuments(filter: AnyRecord = {}) { return prismaAny.product.count({ where: productWhere(filter) }); },
  deleteMany(_filter?: AnyRecord) { return prismaAny.product.deleteMany(); },
};

export const Order = {
  find(filter: AnyRecord = {}) { return queryMany(async () => (await prismaAny.order.findMany({ include: orderInclude })).map(mapOrder)); },
  findById(value: any) { return queryOne(async () => mapOrder(await prismaAny.order.findUnique({ where: { id: id(value) }, include: orderInclude }))); },
  create(data: AnyRecord) { return prismaAny.order.create({ data: { buyerName: data.buyerInfo.name, buyerEmail: data.buyerInfo.email, buyerPhone: data.buyerInfo.phone, buyerAddress: data.buyerInfo.address, totalAmount: Number(data.totalAmount), status: data.status || 'pending', items: { create: (data.items || []).map((item: any) => ({ productId: id(item.productId), price: Number(item.price), quantity: Number(item.quantity || 1) })) } }, include: orderInclude }).then(mapOrder); },
  findByIdAndUpdate(value: any, data: AnyRecord, _options?: AnyRecord) { return prismaAny.order.update({ where: { id: id(value) }, data, include: orderInclude }).then(mapOrder).catch(() => null); },
  countDocuments(_filter?: AnyRecord) { return prismaAny.order.count(); },
};

export const HomepageContent = {
  findOne(_filter?: AnyRecord) { return queryOne(async () => mapHomepage(await prismaAny.homepageContent.findFirst({ include: { featuredCategories: true, featuredProducts: true } }))); },
  create(data: AnyRecord) { return prismaAny.homepageContent.create({ data: { heroSlides: data.heroSlides || [], services: data.services || [], faqs: data.faqs || [], testimonials: data.testimonials || [], announcementText: data.announcement?.text || '', announcementActive: Boolean(data.announcement?.isActive), announcementLink: data.announcement?.link || '', featuredCategories: data.featuredCategories?.length ? { connect: data.featuredCategories.map((x: any) => ({ id: id(x) })) } : undefined, featuredProducts: data.featuredProducts?.length ? { connect: data.featuredProducts.map((x: any) => ({ id: id(x) })) } : undefined }, include: { featuredCategories: true, featuredProducts: true } }).then(mapHomepage); },
  findOneAndUpdate(_filter: AnyRecord, data: AnyRecord, _options?: AnyRecord) { return prismaAny.homepageContent.findFirst().then(async (existing: any) => { const payload: AnyRecord = { heroSlides: data.heroSlides || [], services: data.services || [], faqs: data.faqs || [], testimonials: data.testimonials || [], announcementText: data.announcement?.text || '', announcementActive: Boolean(data.announcement?.isActive), announcementLink: data.announcement?.link || '' }; if (data.featuredCategories) payload.featuredCategories = { set: data.featuredCategories.map((x: any) => ({ id: id(x) })) }; if (data.featuredProducts) payload.featuredProducts = { set: data.featuredProducts.map((x: any) => ({ id: id(x) })) }; const row = existing ? await prismaAny.homepageContent.update({ where: { id: existing.id }, data: payload, include: { featuredCategories: true, featuredProducts: true } }) : await prismaAny.homepageContent.create({ data: payload, include: { featuredCategories: true, featuredProducts: true } }); return mapHomepage(row); }); },
  deleteMany(_filter?: AnyRecord) { return prismaAny.homepageContent.deleteMany(); },
};

export const Settings = {
  findOne(_filter?: AnyRecord) { return queryOne(async () => mapSettings(await prismaAny.settings.findFirst())); },
  create(data: AnyRecord = {}) { return prismaAny.settings.create({ data }).then(mapSettings); },
  findOneAndUpdate(_filter: AnyRecord, data: AnyRecord, _options?: AnyRecord) { return prismaAny.settings.findFirst().then(async (existing: any) => mapSettings(existing ? await prismaAny.settings.update({ where: { id: existing.id }, data }) : await prismaAny.settings.create({ data }))); },
  deleteMany(_filter?: AnyRecord) { return prismaAny.settings.deleteMany(); },
};

export async function updateUser(idValue: string, data: AnyRecord) {
  return mapUser(await prismaAny.user.update({ where: { id: idValue }, data }));
}

export async function updateVendorProduct(idValue: string, data: AnyRecord, history?: AnyRecord) {
  await prismaAny.vendorProduct.update({ where: { id: idValue }, data });
  if (history) await prismaAny.approvalLog.create({ data: { vendorProductId: idValue, status: history.status, updatedBy: id(history.updatedBy), comment: history.comment || '' } });
  return mapVendorProduct(await prismaAny.vendorProduct.findUnique({ where: { id: idValue }, include: submissionInclude }));
}


