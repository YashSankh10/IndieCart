const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const BrandFollower = require('../models/BrandFollower');
const Product = require('../models/Product');
const Store = require('../models/Store');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const User = require('../models/User');
const Notification = require('../models/Notification');
const CustomRequest = require('../models/CustomRequest');
const { LoyaltyTransaction } = require('../models/Extras');
const { asyncHandler } = require('../middleware/errorHandler');
const { generateOrderNumber, sanitizeText, emitNotification } = require('../utils/helpers');

const TAX_RATE = Number(process.env.TAX_RATE || 0.05);
const COMMISSION_RATE = Number(process.env.PLATFORM_COMMISSION_RATE || 0.08);

async function computeCartPayload(userId) {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    populate: { path: 'store', select: 'name slug accentColor locationCity' },
  });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  const validItems = cart.items.filter((i) => i.product && i.product.status === 'ACTIVE');
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }
  const subtotal = validItems.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  let discount = 0;
  let couponApplied = null;
  if (cart.couponCode) {
    const coupon = await Coupon.findOne({
      code: cart.couponCode.toUpperCase(),
      isActive: true,
      validUntil: { $gte: new Date() },
    });
    if (coupon && subtotal >= coupon.minOrderValue && coupon.usedCount < coupon.usageLimit) {
      if (coupon.discountType === 'PERCENT') {
        discount = Math.round((subtotal * coupon.discountValue) / 100);
        if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
      } else {
        discount = Math.min(coupon.discountValue, subtotal);
      }
      couponApplied = { code: coupon.code, title: coupon.title, discount };
    } else {
      cart.couponCode = '';
      await cart.save();
    }
  }
  const shippingFee = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  const taxable = Math.max(0, subtotal - discount);
  const tax = Math.round(taxable * TAX_RATE);
  const total = taxable + shippingFee + tax;
  return {
    items: validItems,
    couponCode: cart.couponCode,
    couponApplied,
    subtotal,
    discount,
    shippingFee,
    tax,
    total,
    itemCount: validItems.reduce((s, i) => s + i.quantity, 0),
  };
}

exports.getCart = asyncHandler(async (req, res) => {
  res.json(await computeCartPayload(req.user._id));
});

exports.addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, variantLabel = '', customisationNote = '' } = req.body;
  const product = await Product.findById(productId);
  if (!product || product.status !== 'ACTIVE') {
    return res.status(404).json({ message: 'Product unavailable' });
  }
  if (product.isPreLaunch) {
    return res.status(400).json({ message: 'Pre-launch concepts cannot be added to bag yet' });
  }
  if (product.isSoldOut || product.stock < 1) {
    return res.status(400).json({ message: 'This item is currently sold out' });
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  const idx = cart.items.findIndex(
    (i) => i.product.toString() === productId && (i.variantLabel || '') === (variantLabel || '')
  );
  const addQty = Math.max(1, Number(quantity));
  if (idx >= 0) {
    const nextQty = cart.items[idx].quantity + addQty;
    if (nextQty > product.stock) {
      return res.status(400).json({ message: `Only ${product.stock} left in stock` });
    }
    cart.items[idx].quantity = nextQty;
    if (customisationNote) cart.items[idx].customisationNote = sanitizeText(customisationNote, 300);
  } else {
    if (addQty > product.stock) {
      return res.status(400).json({ message: `Only ${product.stock} left in stock` });
    }
    cart.items.push({
      product: product._id,
      variantLabel: sanitizeText(variantLabel, 80),
      quantity: addQty,
      customisationNote: sanitizeText(customisationNote, 300),
    });
  }
  await cart.save();
  await Product.findByIdAndUpdate(product._id, { $inc: { cartAddCount: 1 } });
  res.json(await computeCartPayload(req.user._id));
});

exports.updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });
  const item = cart.items.id(req.params.itemId);
  if (!item) return res.status(404).json({ message: 'Cart item not found' });
  const product = await Product.findById(item.product);
  const qty = Number(quantity);
  if (qty <= 0) {
    cart.items.pull(req.params.itemId);
  } else {
    if (product && qty > product.stock) {
      return res.status(400).json({ message: `Only ${product.stock} left in stock` });
    }
    item.quantity = qty;
  }
  await cart.save();
  res.json(await computeCartPayload(req.user._id));
});

exports.removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });
  cart.items.pull(req.params.itemId);
  await cart.save();
  res.json(await computeCartPayload(req.user._id));
});

exports.applyCoupon = asyncHandler(async (req, res) => {
  const code = String(req.body.code || '').toUpperCase().trim();
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  if (!code) {
    cart.couponCode = '';
    await cart.save();
    return res.json(await computeCartPayload(req.user._id));
  }

  const coupon = await Coupon.findOne({ code, isActive: true, validUntil: { $gte: new Date() } });
  if (!coupon) return res.status(404).json({ message: 'Coupon code is invalid or expired' });
  if (coupon.usedCount >= coupon.usageLimit) {
    return res.status(400).json({ message: 'Coupon redemption limit reached' });
  }
  const current = await computeCartPayload(req.user._id);
  if (current.subtotal < coupon.minOrderValue) {
    return res.status(400).json({ message: `Minimum order value of Rs ${coupon.minOrderValue} required for ${code}` });
  }
  cart.couponCode = code;
  await cart.save();
  res.json(await computeCartPayload(req.user._id));
});

exports.getAvailableCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find({ isActive: true, validUntil: { $gte: new Date() } })
    .select('code title discountType discountValue minOrderValue maxDiscount followerExclusive validUntil');
  res.json({ coupons });
});

// Wishlist Collections
exports.getWishlists = asyncHandler(async (req, res) => {
  let lists = await Wishlist.find({ user: req.user._id }).populate({
    path: 'products',
    populate: { path: 'store', select: 'name slug accentColor' },
  });
  if (lists.length === 0) {
    lists = [await Wishlist.create({ user: req.user._id, collectionName: 'Saved Finds', products: [] })];
  }
  const productIds = [...new Set(lists.flatMap((l) => l.products.map((p) => p._id.toString())))];
  res.json({ wishlists: lists, productIds });
});

exports.toggleWishlist = asyncHandler(async (req, res) => {
  const { productId, collectionName = 'Saved Finds' } = req.body;
  let list = await Wishlist.findOne({ user: req.user._id, collectionName: sanitizeText(collectionName, 60) });
  if (!list) {
    list = await Wishlist.create({ user: req.user._id, collectionName: sanitizeText(collectionName, 60), products: [] });
  }
  const exists = list.products.some((p) => p.toString() === productId);
  if (exists) {
    list.products = list.products.filter((p) => p.toString() !== productId);
    await Product.findByIdAndUpdate(productId, { $inc: { wishlistCount: -1 } });
  } else {
    list.products.push(productId);
    await Product.findByIdAndUpdate(productId, { $inc: { wishlistCount: 1 } });
  }
  await list.save();
  const all = await Wishlist.find({ user: req.user._id });
  const productIds = [...new Set(all.flatMap((l) => l.products.map((p) => p.toString())))];
  res.json({ saved: !exists, productIds });
});

exports.createWishlistCollection = asyncHandler(async (req, res) => {
  const name = sanitizeText(req.body.name || '', 60);
  if (!name) return res.status(400).json({ message: 'Collection name is required' });
  const list = await Wishlist.create({ user: req.user._id, collectionName: name, products: [] });
  res.status(201).json({ wishlist: list });
});

// Following Brands
exports.getFollowedBrands = asyncHandler(async (req, res) => {
  const follows = await BrandFollower.find({ user: req.user._id }).populate('store');
  res.json({ follows });
});

exports.toggleFollowBrand = asyncHandler(async (req, res) => {
  const storeId = req.params.storeId;
  const store = await Store.findById(storeId);
  if (!store) return res.status(404).json({ message: 'Brand not found' });
  const existing = await BrandFollower.findOne({ user: req.user._id, store: storeId });
  if (existing) {
    await existing.deleteOne();
    await Store.findByIdAndUpdate(storeId, { $inc: { followerCount: -1 } });
    return res.json({ following: false, followerCount: Math.max(0, store.followerCount - 1) });
  }
  await BrandFollower.create({ user: req.user._id, store: storeId });
  await Store.findByIdAndUpdate(storeId, { $inc: { followerCount: 1 } });
  res.json({ following: true, followerCount: store.followerCount + 1 });
});

// Prototype checkout records demo payments locally and never contacts a payment provider.
exports.createOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod = 'PROTOTYPE', redeemPoints = 0 } = req.body;
  if (!['COD', 'PROTOTYPE'].includes(paymentMethod)) {
    return res.status(400).json({ message: 'Choose a supported prototype payment method' });
  }
  if (!shippingAddress || !shippingAddress.recipientName || !shippingAddress.line1 || !shippingAddress.city || !shippingAddress.pincode) {
    return res.status(400).json({ message: 'Complete shipping address is required' });
  }

  const cartData = await computeCartPayload(req.user._id);
  if (!cartData.items.length) {
    return res.status(400).json({ message: 'Your shopping bag is empty' });
  }

  // Safely verify & reserve stock (atomic check especially for one-of-one items)
  const reserved = [];
  for (const item of cartData.items) {
    const prod = await Product.findOneAndUpdate(
      { _id: item.product._id, status: 'ACTIVE', isSoldOut: false, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );
    if (!prod) {
      // Roll back previous reservations
      for (const r of reserved) {
        await Product.findByIdAndUpdate(r.id, { $inc: { stock: r.qty }, $set: { isSoldOut: false } });
      }
      return res.status(409).json({
        message: `"${item.product.name}" is no longer available in the requested quantity (one-of-one or low stock).`,
      });
    }
    if (prod.stock === 0 && prod.isOneOfOne) {
      prod.isSoldOut = true;
      await prod.save();
    }
    reserved.push({ id: prod._id, qty: item.quantity });
  }

  const maxRedeem = Math.min(Number(redeemPoints) || 0, req.user.loyaltyPoints, 250, Math.floor(cartData.total * 0.25));
  const pointsValue = Math.max(0, Math.floor(maxRedeem));
  const finalTotal = Math.max(1, cartData.total - pointsValue);

  const orderItems = cartData.items.map((i) => ({
    product: i.product._id,
    vendor: i.product.vendor,
    store: i.product.store._id || i.product.store,
    name: i.product.name,
    image: i.product.images[0] || '',
    variantLabel: i.variantLabel || '',
    customisationNote: i.customisationNote || '',
    price: i.product.price,
    quantity: i.quantity,
    fulfilmentType: i.product.fulfilmentType,
    itemStatus: 'NEW',
  }));

  const orderNumber = generateOrderNumber();
  const isCod = paymentMethod === 'COD';
  const order = await Order.create({
    orderNumber,
    user: req.user._id,
    items: orderItems,
    shippingAddress: {
      recipientName: sanitizeText(shippingAddress.recipientName, 100),
      phone: sanitizeText(shippingAddress.phone || req.user.phone || '', 20),
      line1: sanitizeText(shippingAddress.line1, 200),
      line2: sanitizeText(shippingAddress.line2 || '', 200),
      city: sanitizeText(shippingAddress.city, 60),
      state: sanitizeText(shippingAddress.state || '', 60),
      pincode: sanitizeText(shippingAddress.pincode, 12),
    },
    subtotal: cartData.subtotal,
    discount: cartData.discount,
    couponCode: cartData.couponCode || '',
    shippingFee: cartData.shippingFee,
    tax: cartData.tax,
    loyaltyPointsUsed: pointsValue,
    total: finalTotal,
    platformCommission: Math.round(cartData.subtotal * COMMISSION_RATE),
    paymentMethod,
    paymentStatus: isCod ? 'PENDING' : 'PAID',
    orderStatus: 'CONFIRMED',
    timeline: [
      {
        status: 'CONFIRMED',
        note: isCod
          ? 'Cash on delivery order confirmed.'
          : 'Prototype payment simulated successfully. No real payment was taken.',
      },
    ],
  });

  if (cartData.couponCode) {
    await Coupon.findOneAndUpdate({ code: cartData.couponCode }, { $inc: { usedCount: 1 } });
  }

  await Payment.create({
    order: order._id,
    user: req.user._id,
    provider: isCod ? 'COD' : 'MOCK',
    mode: isCod ? 'COD' : 'PROTOTYPE',
    amount: finalTotal,
    status: isCod ? 'PENDING' : 'PAID',
  });

  if (pointsValue > 0) {
    await User.findByIdAndUpdate(req.user._id, { $inc: { loyaltyPoints: -pointsValue } });
    await LoyaltyTransaction.create({
      user: req.user._id,
      points: -pointsValue,
      type: 'REDEEMED',
      reason: `Redeemed on order ${orderNumber}`,
      order: order._id,
    });
  }

  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], couponCode: '' });
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, { $inc: { purchaseCount: item.quantity } });
  }
  const earn = Math.max(10, Math.round(finalTotal * 0.05));
  await User.findByIdAndUpdate(req.user._id, { $inc: { loyaltyPoints: earn } });
  await LoyaltyTransaction.create({
    user: req.user._id,
    points: earn,
    type: 'EARNED',
    reason: `Order ${orderNumber} placed${isCod ? ' (COD)' : ' (prototype payment)'}`,
    order: order._id,
  });

  const notif = await Notification.create({
    user: req.user._id,
    type: 'ORDER',
    title: `Order ${orderNumber} confirmed`,
    message: isCod
      ? 'Independent makers have received your COD order.'
      : 'Independent makers have received your prototype order. No real payment was taken.',
    link: '/account',
  });
  emitNotification(req.app.get('io'), req.user._id, notif);

  res.status(201).json({ order, paymentMode: isCod ? 'COD' : 'PROTOTYPE' });
});

exports.getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate('items.store', 'name slug accentColor')
    .sort({ createdAt: -1 });
  res.json({ orders });
});

exports.getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30);
  res.json({ notifications, unreadCount: notifications.filter((n) => !n.isRead).length });
});

exports.markNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: 'All notifications marked read' });
});

exports.getLoyalty = asyncHandler(async (req, res) => {
  const transactions = await LoyaltyTransaction.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(40);
  res.json({ balance: req.user.loyaltyPoints, transactions });
});

// Custom Order Requests submitted by customers
exports.createCustomRequest = asyncHandler(async (req, res) => {
  const { storeId, title, description, budget, desiredDeliveryDate, requirements = '', referenceImage = '' } = req.body;
  const store = await Store.findById(storeId);
  if (!store) return res.status(404).json({ message: 'Brand storefront not found' });
  if (!title || !description || !budget) {
    return res.status(400).json({ message: 'Title, description and budget are required' });
  }
  const request = await CustomRequest.create({
    customer: req.user._id,
    vendor: store.vendor,
    store: store._id,
    title: sanitizeText(title, 120),
    description: sanitizeText(description, 1000),
    budget: Number(budget),
    desiredDeliveryDate: desiredDeliveryDate ? new Date(desiredDeliveryDate) : undefined,
    requirements: sanitizeText(requirements, 500),
    referenceImage: sanitizeText(referenceImage, 500),
    messages: [{ senderRole: 'CUSTOMER', text: sanitizeText(description, 500) }],
  });
  res.status(201).json({ request });
});

exports.getMyCustomRequests = asyncHandler(async (req, res) => {
  const requests = await CustomRequest.find({ customer: req.user._id })
    .populate('store', 'name slug logo accentColor')
    .sort({ createdAt: -1 });
  res.json({ requests });
});

exports.acceptCustomQuote = asyncHandler(async (req, res) => {
  const doc = await CustomRequest.findOne({ _id: req.params.id, customer: req.user._id });
  if (!doc) return res.status(404).json({ message: 'Request not found' });
  if (doc.status !== 'QUOTED') {
    return res.status(400).json({ message: 'No active quotation to accept' });
  }
  doc.status = 'ACCEPTED';
  doc.messages.push({ senderRole: 'CUSTOMER', text: `Accepted quotation of Rs ${doc.quoteAmount}.` });
  await doc.save();
  res.json({ request: doc });
});
