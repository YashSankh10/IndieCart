const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Store = require('../models/Store');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Category = require('../models/Category');
const { PlatformContent } = require('../models/Extras');
const { asyncHandler } = require('../middleware/errorHandler');
const { slugify, sanitizeText } = require('../utils/helpers');

exports.getOverview = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    activeCustomers,
    totalVendors,
    verifiedVendors,
    pendingVendors,
    totalProducts,
    reportedProducts,
    orders,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'CUSTOMER', status: 'ACTIVE' }),
    Vendor.countDocuments(),
    Vendor.countDocuments({ verificationStatus: 'APPROVED' }),
    Vendor.countDocuments({ verificationStatus: 'PENDING' }),
    Product.countDocuments(),
    Product.countDocuments({ reportedCount: { $gt: 0 } }),
    Order.find(),
  ]);

  let gmv = 0;
  let commission = 0;
  const statusBreakdown = {};
  for (const o of orders) {
    if (!['CANCELLED', 'REFUNDED'].includes(o.orderStatus)) {
      gmv += o.total;
      commission += o.platformCommission || Math.round(o.subtotal * 0.08);
    }
    statusBreakdown[o.orderStatus] = (statusBreakdown[o.orderStatus] || 0) + 1;
  }

  const categoryCounts = await Product.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  res.json({
    metrics: {
      totalUsers,
      activeCustomers,
      totalVendors,
      verifiedVendors,
      pendingVendors,
      totalProducts,
      reportedProducts,
      totalOrders: orders.length,
      gmv,
      commission,
    },
    statusBreakdown: Object.entries(statusBreakdown).map(([name, value]) => ({ name, value })),
    categoryCounts: categoryCounts.map((c) => ({ name: c._id, count: c.count })),
  });
});

exports.getVendors = asyncHandler(async (req, res) => {
  const vendors = await Vendor.find().sort({ createdAt: -1 });
  const stores = await Store.find();
  const storeMap = Object.fromEntries(stores.map((s) => [s.vendor.toString(), s]));
  res.json({
    vendors: vendors.map((v) => ({ ...v.toObject(), store: storeMap[v._id.toString()] || null })),
  });
});

exports.updateVendorVerification = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body;
  const valid = ['APPROVED', 'REJECTED', 'INFO_REQUESTED', 'SUSPENDED', 'PENDING'];
  if (!valid.includes(status)) return res.status(400).json({ message: 'Invalid verification status' });
  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) return res.status(404).json({ message: 'Vendor not found' });
  vendor.verificationStatus = status;
  vendor.verificationHistory.push({
    status,
    note: sanitizeText(note || `Admin changed status to ${status}`, 300),
    actedBy: req.user._id,
  });
  await vendor.save();
  await Store.findOneAndUpdate({ vendor: vendor._id }, { isActive: status === 'APPROVED' });
  res.json({ vendor });
});

exports.getProducts = asyncHandler(async (req, res) => {
  const products = await Product.find()
    .populate('store', 'name slug')
    .sort({ reportedCount: -1, createdAt: -1 });
  res.json({ products });
});

exports.moderateProduct = asyncHandler(async (req, res) => {
  const { status, clearReports } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (['ACTIVE', 'SUSPENDED', 'ARCHIVED', 'DRAFT'].includes(status)) product.status = status;
  if (clearReports) {
    product.reportedCount = 0;
    product.reportReasons = [];
  }
  await product.save();
  res.json({ product });
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Product removed' });
});

exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-refreshTokenHash').sort({ createdAt: -1 });
  res.json({ users });
});

exports.updateUserStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['ACTIVE', 'SUSPENDED'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  if (req.params.id === req.user._id.toString()) {
    return res.status(400).json({ message: 'Cannot suspend your own admin account' });
  }
  const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
  res.json({ user });
});

exports.getOrdersAndPayments = asyncHandler(async (req, res) => {
  const [orders, payments] = await Promise.all([
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(50),
    Payment.find().populate('order', 'orderNumber').sort({ createdAt: -1 }).limit(50),
  ]);
  res.json({ orders, payments });
});

exports.getContent = asyncHandler(async (req, res) => {
  let content = await PlatformContent.findOne({ key: 'homepage' });
  if (!content) content = await PlatformContent.create({ key: 'homepage' });
  const [categories, stores] = await Promise.all([Category.find().sort({ displayOrder: 1 }), Store.find({ isActive: true })]);
  res.json({ content, categories, stores });
});

exports.updateContent = asyncHandler(async (req, res) => {
  const content = await PlatformContent.findOneAndUpdate(
    { key: 'homepage' },
    {
      heroHeadline: sanitizeText(req.body.heroHeadline || "GOOD THINGS AREN'T ALWAYS MAINSTREAM.", 140),
      heroSubcopy: sanitizeText(req.body.heroSubcopy || '', 300),
      campaignBannerText: sanitizeText(req.body.campaignBannerText || '', 240),
      campaignBannerAccent: sanitizeText(req.body.campaignBannerAccent || '#E9F45B', 20),
      campaignBannerActive: Boolean(req.body.campaignBannerActive),
    },
    { upsert: true, new: true }
  );
  res.json({ content });
});

exports.toggleStoreFeatured = asyncHandler(async (req, res) => {
  const store = await Store.findById(req.params.id);
  if (!store) return res.status(404).json({ message: 'Store not found' });
  store.isFeatured = !store.isFeatured;
  await store.save();
  res.json({ store });
});

exports.createCategory = asyncHandler(async (req, res) => {
  const { name, accentColor = '#FF4FA3', description = '' } = req.body;
  if (!name) return res.status(400).json({ message: 'Category name is required' });
  const category = await Category.create({
    name: sanitizeText(name, 60),
    slug: slugify(name),
    accentColor: sanitizeText(accentColor, 20),
    description: sanitizeText(description, 240),
  });
  res.status(201).json({ category });
});
