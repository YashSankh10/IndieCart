const Vendor = require('../models/Vendor');
const Store = require('../models/Store');
const Product = require('../models/Product');
const Order = require('../models/Order');
const SearchEvent = require('../models/SearchEvent');
const ProductDrop = require('../models/ProductDrop');
const CustomRequest = require('../models/CustomRequest');
const Coupon = require('../models/Coupon');
const Campaign = require('../models/Campaign');
const { CreatorProfile, Collaboration } = require('../models/Collab');
const { GroupPurchase } = require('../models/Extras');
const { asyncHandler } = require('../middleware/errorHandler');
const { slugify, sanitizeText } = require('../utils/helpers');

async function requireVendorContext(req, res) {
  let vendor = await Vendor.findOne({ user: req.user._id });
  if (!vendor) {
    res.status(404).json({ message: 'Vendor profile not found' });
    return null;
  }
  const store = await Store.findOne({ vendor: vendor._id });
  return { vendor, store };
}

exports.getOnboarding = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  res.json(ctx);
});

exports.updateOnboarding = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const { vendor, store } = ctx;
  const {
    businessName, ownerName, phone, category, description, instagramUrl,
    city, state, pincode, dispatchDays, shippingFee, freeShippingAbove,
    accountHolder, upiId, bankLast4, ifsc, docLabel, docRef,
    tagline, makerStory, logo, coverImage, accentColor, onboardingStep, complete,
  } = req.body;

  if (businessName) vendor.businessName = sanitizeText(businessName, 100);
  if (ownerName) vendor.ownerName = sanitizeText(ownerName, 100);
  if (phone) vendor.phone = sanitizeText(phone, 20);
  if (category) vendor.category = sanitizeText(category, 60);
  if (description !== undefined) vendor.description = sanitizeText(description, 1000);
  if (instagramUrl !== undefined) vendor.instagramUrl = sanitizeText(instagramUrl, 250);
  if (city || state || pincode) {
    vendor.location = {
      city: sanitizeText(city ?? vendor.location.city, 60),
      state: sanitizeText(state ?? vendor.location.state, 60),
      pincode: sanitizeText(pincode ?? vendor.location.pincode, 12),
    };
  }
  if (dispatchDays !== undefined || shippingFee !== undefined || freeShippingAbove !== undefined) {
    vendor.shippingInfo = {
      ...vendor.shippingInfo,
      dispatchDays: Number(dispatchDays ?? vendor.shippingInfo.dispatchDays),
      shippingFee: Number(shippingFee ?? vendor.shippingInfo.shippingFee),
      freeShippingAbove: Number(freeShippingAbove ?? vendor.shippingInfo.freeShippingAbove),
    };
  }
  if (accountHolder || upiId || bankLast4 || ifsc) {
    vendor.payoutDetails = {
      accountHolder: sanitizeText(accountHolder ?? vendor.payoutDetails.accountHolder, 100),
      upiId: sanitizeText(upiId ?? vendor.payoutDetails.upiId, 100),
      bankLast4: sanitizeText(bankLast4 ?? vendor.payoutDetails.bankLast4, 4),
      ifsc: sanitizeText(ifsc ?? vendor.payoutDetails.ifsc, 16),
    };
  }
  if (docLabel && docRef) {
    vendor.verificationDocs.push({ label: sanitizeText(docLabel, 80), reference: sanitizeText(docRef, 200) });
  }
  if (onboardingStep) vendor.onboardingStep = Math.min(4, Math.max(1, Number(onboardingStep)));
  if (complete) {
    vendor.onboardingComplete = true;
    vendor.onboardingStep = 4;
    vendor.verificationHistory.push({ status: vendor.verificationStatus, note: 'Completed multi-step onboarding wizard' });
  }
  await vendor.save();

  if (store) {
    if (businessName) store.name = sanitizeText(businessName, 100);
    if (tagline !== undefined) store.tagline = sanitizeText(tagline, 160);
    if (description !== undefined) store.description = sanitizeText(description, 1000);
    if (makerStory !== undefined) store.makerStory = sanitizeText(makerStory, 1500);
    if (category) store.category = sanitizeText(category, 60);
    if (city) store.locationCity = sanitizeText(city, 60);
    if (instagramUrl !== undefined) store.instagramUrl = sanitizeText(instagramUrl, 250);
    if (logo !== undefined) store.logo = sanitizeText(logo, 500);
    if (coverImage !== undefined) store.coverImage = sanitizeText(coverImage, 500);
    if (accentColor) store.accentColor = sanitizeText(accentColor, 20);
    await store.save();
  }

  res.json({ vendor, store });
});

exports.getDashboardOverview = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const { vendor, store } = ctx;
  const days = Math.min(365, Math.max(1, Number(req.query.days || 30)));
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const [products, allOrders] = await Promise.all([
    Product.find({ vendor: vendor._id }),
    Order.find({ 'items.vendor': vendor._id, createdAt: { $gte: since } }).populate('user', 'name city email'),
  ]);

  let totalRevenue = 0;
  let totalOrders = 0;
  let pendingOrders = 0;
  const customerCounts = {};
  const revenueByDate = {};
  const productSales = {};

  for (const order of allOrders) {
    const vItems = order.items.filter((i) => i.vendor.toString() === vendor._id.toString());
    if (!vItems.length) continue;
    totalOrders += 1;
    const isCancelled = order.orderStatus === 'CANCELLED' || order.orderStatus === 'REFUNDED';
    if (!isCancelled) {
      const orderRev = vItems.reduce((s, i) => s + i.price * i.quantity, 0);
      totalRevenue += orderRev;
      const key = order.createdAt.toISOString().slice(0, 10);
      revenueByDate[key] = revenueByDate[key] || { date: key, revenue: 0, orders: 0 };
      revenueByDate[key].revenue += orderRev;
      revenueByDate[key].orders += 1;

      const cid = order.user?._id?.toString() || 'anon';
      customerCounts[cid] = (customerCounts[cid] || 0) + 1;

      for (const item of vItems) {
        const pid = item.product.toString();
        productSales[pid] = productSales[pid] || { name: item.name, revenue: 0, units: 0, image: item.image };
        productSales[pid].revenue += item.price * item.quantity;
        productSales[pid].units += item.quantity;
      }
    }
    if (['NEW', 'CONFIRMED', 'PROCESSING', 'PENDING_PAYMENT'].includes(order.orderStatus)) {
      pendingOrders += 1;
    }
  }

  const productViews = products.reduce((s, p) => s + (p.viewsCount || 0), 0);
  const lowStockProducts = products.filter((p) => !p.isPreLaunch && p.stock <= 5 && p.status === 'ACTIVE');
  const uniqueCustomers = Object.keys(customerCounts).length;
  const repeatCustomers = Object.values(customerCounts).filter((c) => c > 1).length;
  const conversionRate = productViews > 0 ? Number(((totalOrders / productViews) * 100).toFixed(2)) : 0;
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  const chartData = Object.values(revenueByDate).sort((a, b) => a.date.localeCompare(b.date));
  const topProducts = Object.values(productSales).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  const hasDemoData = products.some((p) => p.isDemo) || allOrders.some((o) => o.isDemo);

  res.json({
    hasDemoData,
    vendor,
    store,
    metrics: {
      totalRevenue,
      totalOrders,
      productsListed: products.length,
      storeVisits: store?.visitCount || 0,
      productViews,
      conversionRate,
      avgOrderValue,
      uniqueCustomers,
      repeatCustomers,
      repeatRate: uniqueCustomers > 0 ? Math.round((repeatCustomers / uniqueCustomers) * 100) : 0,
      pendingOrders,
      lowStockCount: lowStockProducts.length,
    },
    chartData,
    topProducts,
    lowStockProducts,
    recentOrders: allOrders.slice(0, 6).map((o) => ({
      _id: o._id,
      orderNumber: o.orderNumber,
      customerName: o.user?.name || 'Customer',
      total: o.items.filter((i) => i.vendor.toString() === vendor._id.toString()).reduce((s, i) => s + i.price * i.quantity, 0),
      status: o.orderStatus,
      paymentStatus: o.paymentStatus,
      createdAt: o.createdAt,
      isDemo: o.isDemo,
    })),
  });
});

// Product CRUD
exports.getVendorProducts = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const { q, status } = req.query;
  const filter = { vendor: ctx.vendor._id };
  if (status && status !== 'All') filter.status = status;
  if (q && q.trim()) {
    filter.name = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }
  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json({ products });
});

exports.createProduct = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const {
    name, description, price, originalPrice, images, category, aesthetics, tags,
    stock, isHandmade, isCustomised, isVintage, isLimitedEdition, isOneOfOne,
    fulfilmentType, estimatedDispatchDays, customisationPrompt, variants, collectionName, isPreLaunch,
  } = req.body;
  if (!name || !description || !price || !category) {
    return res.status(400).json({ message: 'Name, description, price and category are required' });
  }
  const baseSlug = slugify(name) || `product-${Date.now()}`;
  const slug = `${baseSlug}-${Math.floor(1000 + Math.random() * 8999)}`;
  const imgList = Array.isArray(images) && images.length > 0
    ? images.filter(Boolean)
    : ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80'];

  const product = await Product.create({
    vendor: ctx.vendor._id,
    store: ctx.store._id,
    name: sanitizeText(name, 140),
    slug,
    description: sanitizeText(description, 2000),
    price: Number(price),
    originalPrice: Number(originalPrice || 0),
    images: imgList,
    category: sanitizeText(category, 60),
    aesthetics: Array.isArray(aesthetics) ? aesthetics : [],
    tags: Array.isArray(tags) ? tags : [],
    collectionName: sanitizeText(collectionName || '', 80),
    variants: Array.isArray(variants) ? variants : [],
    stock: isOneOfOne ? 1 : Math.max(0, Number(stock ?? 10)),
    isHandmade: Boolean(isHandmade),
    isCustomised: Boolean(isCustomised),
    isVintage: Boolean(isVintage),
    isLimitedEdition: Boolean(isLimitedEdition),
    isOneOfOne: Boolean(isOneOfOne),
    fulfilmentType: fulfilmentType === 'MADE_TO_ORDER' ? 'MADE_TO_ORDER' : 'READY_TO_SHIP',
    estimatedDispatchDays: Number(estimatedDispatchDays || 3),
    customisationPrompt: sanitizeText(customisationPrompt || '', 240),
    locationCity: ctx.store.locationCity,
    isFreshFind: true,
    isPreLaunch: Boolean(isPreLaunch),
  });
  res.status(201).json({ product });
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const product = await Product.findOne({ _id: req.params.id, vendor: ctx.vendor._id });
  if (!product) return res.status(404).json({ message: 'Product not found or access denied' });
  const allowed = [
    'name', 'description', 'price', 'originalPrice', 'images', 'category', 'aesthetics', 'tags',
    'stock', 'isHandmade', 'isCustomised', 'isVintage', 'isLimitedEdition', 'isOneOfOne',
    'fulfilmentType', 'estimatedDispatchDays', 'customisationPrompt', 'variants', 'collectionName', 'status', 'isPreLaunch',
  ];
  for (const key of allowed) {
    if (req.body[key] !== undefined) product[key] = req.body[key];
  }
  if (product.stock > 0) product.isSoldOut = false;
  await product.save();
  res.json({ product });
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const deleted = await Product.findOneAndDelete({ _id: req.params.id, vendor: ctx.vendor._id });
  if (!deleted) return res.status(404).json({ message: 'Product not found or access denied' });
  res.json({ message: 'Product deleted' });
});

exports.bulkUpdateProductStatus = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const { ids = [], status } = req.body;
  if (!['ACTIVE', 'DRAFT', 'ARCHIVED'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  await Product.updateMany({ _id: { $in: ids }, vendor: ctx.vendor._id }, { status });
  res.json({ message: `Updated ${ids.length} products to ${status}` });
});

// Orders
exports.getVendorOrders = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const orders = await Order.find({ 'items.vendor': ctx.vendor._id })
    .populate('user', 'name email phone city')
    .sort({ createdAt: -1 });
  const mapped = orders.map((o) => ({
    _id: o._id,
    orderNumber: o.orderNumber,
    customer: o.user,
    shippingAddress: o.shippingAddress,
    vendorItems: o.items.filter((i) => i.vendor.toString() === ctx.vendor._id.toString()),
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    orderStatus: o.orderStatus,
    timeline: o.timeline,
    createdAt: o.createdAt,
    isDemo: o.isDemo,
  }));
  res.json({ orders: mapped });
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const { status, trackingNumber = '', courierName = '', note = '' } = req.body;
  const valid = ['NEW', 'CONFIRMED', 'PROCESSING', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];
  if (!valid.includes(status)) return res.status(400).json({ message: 'Invalid order status' });

  const order = await Order.findOne({ _id: req.params.id, 'items.vendor': ctx.vendor._id });
  if (!order) return res.status(404).json({ message: 'Order not found or access denied' });

  order.items.forEach((item) => {
    if (item.vendor.toString() === ctx.vendor._id.toString()) {
      item.itemStatus = status;
      if (trackingNumber) item.trackingNumber = sanitizeText(trackingNumber, 80);
      if (courierName) item.courierName = sanitizeText(courierName, 80);
    }
  });
  order.orderStatus = status;
  if (status === 'REFUNDED') order.paymentStatus = 'REFUNDED';
  order.timeline.push({
    status,
    note: sanitizeText(note || `Updated by ${ctx.vendor.businessName}${trackingNumber ? ` (Tracking: ${trackingNumber})` : ''}`, 240),
  });
  await order.save();
  res.json({ order });
});

// Product Performance Intelligence & Rule-based Growth Insights
exports.getIntelligence = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const products = await Product.find({ vendor: ctx.vendor._id, isPreLaunch: false }).sort({ viewsCount: -1 });

  const performance = products.map((p) => {
    const conv = p.viewsCount > 0 ? Number(((p.purchaseCount / p.viewsCount) * 100).toFixed(2)) : 0;
    return {
      _id: p._id,
      name: p.name,
      category: p.category,
      price: p.price,
      stock: p.stock,
      viewsCount: p.viewsCount,
      wishlistCount: p.wishlistCount,
      cartAddCount: p.cartAddCount,
      purchaseCount: p.purchaseCount,
      revenue: p.price * p.purchaseCount,
      conversionRate: conv,
      isAttentionLowConvert: p.viewsCount >= 100 && conv < 2,
    };
  });

  const insights = [];
  for (const p of performance) {
    if (p.isAttentionLowConvert) {
      insights.push({
        type: 'LOW_CONVERSION',
        severity: 'warning',
        title: `"${p.name}" draws attention without converting`,
        detail: `Received ${p.viewsCount} views and ${p.wishlistCount} wishlist saves, with ${p.purchaseCount} purchases (${p.conversionRate}%). Consider sharper photos, a limited coupon, or clearer delivery timelines.`,
        productId: p._id,
      });
    }
    if (p.stock > 0 && p.stock <= 5) {
      insights.push({
        type: 'LOW_STOCK',
        severity: 'alert',
        title: `"${p.name}" is running low on stock`,
        detail: `Only ${p.stock} unit${p.stock === 1 ? '' : 's'} remaining. Plan a restock batch or announce a final-pieces alert to followers.`,
        productId: p._id,
      });
    }
  }
  const topWishlist = [...performance].sort((a, b) => b.wishlistCount - a.wishlistCount)[0];
  if (topWishlist && topWishlist.wishlistCount > 20) {
    insights.push({
      type: 'MOMENTUM',
      severity: 'positive',
      title: `High wishlist interest in ${topWishlist.category}`,
      detail: `"${topWishlist.name}" leads your studio with ${topWishlist.wishlistCount} saves. Launching a matching colourway or follower-exclusive code could accelerate orders.`,
    });
  }

  res.json({
    modeLabel: 'Rule-based insights derived from real store events (no external AI model configured).',
    performance,
    insights,
  });
});

// Local Demand Radar (aggregated anonymous SearchEvents)
exports.getDemandRadar = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;

  const aggregated = await SearchEvent.aggregate([
    {
      $group: {
        _id: { query: '$query', category: '$category' },
        searchCount: { $sum: 1 },
        avgResults: { $avg: '$resultCount' },
        cities: { $addToSet: '$city' },
      },
    },
    { $sort: { searchCount: -1 } },
    { $limit: 16 },
  ]);

  const opportunities = aggregated.map((row) => {
    const gapScore = Math.max(10, Math.min(100, Math.round(row.searchCount * 6 - row.avgResults * 12)));
    return {
      query: row._id.query,
      category: row._id.category || 'General Discovery',
      searchCount: row.searchCount,
      avgListingMatches: Math.round(row.avgResults),
      topCities: row.cities.filter(Boolean).slice(0, 3),
      unmetGapScore: gapScore,
      isUnmetDemand: row.avgResults <= 2 && row.searchCount >= 5,
    };
  });

  res.json({
    privacyNote: 'Showing aggregated, anonymised search demand only. Individual customer histories are never exposed.',
    opportunities,
  });
});

// Product Drops
exports.getVendorDrops = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const drops = await ProductDrop.find({ vendor: ctx.vendor._id }).sort({ launchDate: -1 });
  res.json({ drops });
});

exports.createVendorDrop = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const { title, description, previewImage, priceEstimate, limitedQuantity, launchDate } = req.body;
  if (!title || !launchDate) return res.status(400).json({ message: 'Title and launch date are required' });
  const drop = await ProductDrop.create({
    vendor: ctx.vendor._id,
    store: ctx.store._id,
    title: sanitizeText(title, 120),
    description: sanitizeText(description || '', 600),
    previewImage: previewImage || ctx.store.coverImage || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80',
    priceEstimate: Number(priceEstimate || 0),
    limitedQuantity: Number(limitedQuantity || 15),
    launchDate: new Date(launchDate),
    status: new Date(launchDate) <= new Date() ? 'LIVE' : 'UPCOMING',
  });
  res.status(201).json({ drop });
});

// Custom Order Inbox
exports.getVendorCustomRequests = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const requests = await CustomRequest.find({ vendor: ctx.vendor._id })
    .populate('customer', 'name city email')
    .sort({ createdAt: -1 });
  res.json({ requests });
});

exports.respondCustomRequest = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const { status, quoteAmount, productionDays, advanceRequired, message } = req.body;
  const doc = await CustomRequest.findOne({ _id: req.params.id, vendor: ctx.vendor._id });
  if (!doc) return res.status(404).json({ message: 'Custom request not found' });
  if (status) doc.status = status;
  if (quoteAmount !== undefined) doc.quoteAmount = Number(quoteAmount);
  if (productionDays !== undefined) doc.productionDays = Number(productionDays);
  if (advanceRequired !== undefined) doc.advanceRequired = Number(advanceRequired);
  if (message) doc.messages.push({ senderRole: 'VENDOR', text: sanitizeText(message, 600) });
  await doc.save();
  res.json({ request: doc });
});

// Marketing Campaigns & Coupons
exports.getVendorMarketing = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const [campaigns, coupons] = await Promise.all([
    Campaign.find({ vendor: ctx.vendor._id }).sort({ createdAt: -1 }),
    Coupon.find({ vendor: ctx.vendor._id }).sort({ createdAt: -1 }),
  ]);
  res.json({ campaigns, coupons });
});

exports.createCampaign = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const { title, type, description, couponCode, endDate } = req.body;
  const campaign = await Campaign.create({
    vendor: ctx.vendor._id,
    store: ctx.store._id,
    title: sanitizeText(title, 100),
    type: type || 'LIMITED_TIME',
    description: sanitizeText(description || '', 400),
    couponCode: (couponCode || '').toUpperCase().trim(),
    endDate: new Date(endDate || Date.now() + 14 * 86400000),
  });
  res.status(201).json({ campaign });
});

exports.createVendorCoupon = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const { code, title, discountType, discountValue, minOrderValue, usageLimit, followerExclusive, validUntil } = req.body;
  const coupon = await Coupon.create({
    vendor: ctx.vendor._id,
    code: String(code || '').toUpperCase().trim(),
    title: sanitizeText(title || `${ctx.vendor.businessName} offer`, 100),
    discountType: discountType === 'FLAT' ? 'FLAT' : 'PERCENT',
    discountValue: Number(discountValue || 10),
    minOrderValue: Number(minOrderValue || 0),
    usageLimit: Number(usageLimit || 100),
    followerExclusive: Boolean(followerExclusive),
    validUntil: new Date(validUntil || Date.now() + 30 * 86400000),
  });
  res.status(201).json({ coupon });
});

// Collab Studio
exports.getCollabStudio = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const [creators, collaborations] = await Promise.all([
    CreatorProfile.find().sort({ followers: -1 }),
    Collaboration.find({ vendor: ctx.vendor._id }).populate('creator'),
  ]);
  res.json({ creators, collaborations });
});

exports.createCollaboration = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const { title, description, deliverables, budget, creatorId, referralCode } = req.body;
  const collab = await Collaboration.create({
    vendor: ctx.vendor._id,
    store: ctx.store._id,
    creator: creatorId || null,
    title: sanitizeText(title, 120),
    description: sanitizeText(description, 600),
    deliverables: sanitizeText(deliverables || '1 Reel + 2 Stories', 200),
    budget: Number(budget || 3000),
    referralCode: String(referralCode || `${ctx.store.slug.slice(0, 5).toUpperCase()}10`).toUpperCase(),
  });
  res.status(201).json({ collaboration: collab });
});

exports.createGroupPurchase = asyncHandler(async (req, res) => {
  const ctx = await requireVendorContext(req, res);
  if (!ctx) return;
  const { productId, title, discountPercent, targetQuantity, deadline } = req.body;
  const gp = await GroupPurchase.create({
    vendor: ctx.vendor._id,
    store: ctx.store._id,
    product: productId,
    title: sanitizeText(title, 120),
    discountPercent: Number(discountPercent || 15),
    targetQuantity: Number(targetQuantity || 5),
    deadline: new Date(deadline || Date.now() + 7 * 86400000),
  });
  res.status(201).json({ groupPurchase: gp });
});
