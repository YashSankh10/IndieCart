const crypto = require('crypto');
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Store = require('../models/Store');
const { LoyaltyTransaction } = require('../models/Extras');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../config/jwt');
const { asyncHandler } = require('../middleware/errorHandler');
const { slugify, sanitizeText } = require('../utils/helpers');

function hashToken(t) {
  return crypto.createHash('sha256').update(t).digest('hex');
}

function publicUser(user, vendor, store) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    city: user.city,
    avatar: user.avatar,
    loyaltyPoints: user.loyaltyPoints,
    addresses: user.addresses || [],
    status: user.status,
    isDemo: user.isDemo,
    vendor: vendor
      ? {
          id: vendor._id,
          businessName: vendor.businessName,
          verificationStatus: vendor.verificationStatus,
          onboardingStep: vendor.onboardingStep,
          onboardingComplete: vendor.onboardingComplete,
        }
      : null,
    store: store
      ? { id: store._id, name: store.name, slug: store.slug, accentColor: store.accentColor }
      : null,
  };
}

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, phone = '', role = 'CUSTOMER', city = 'Mumbai', businessName, category } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  const normalizedRole = role === 'VENDOR' ? 'VENDOR' : 'CUSTOMER';
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    name: sanitizeText(name, 100),
    email: email.toLowerCase().trim(),
    passwordHash,
    phone: sanitizeText(phone, 20),
    role: normalizedRole,
    city: sanitizeText(city, 60),
    loyaltyPoints: normalizedRole === 'CUSTOMER' ? 100 : 0,
  });

  if (normalizedRole === 'CUSTOMER') {
    await LoyaltyTransaction.create({
      user: user._id,
      points: 100,
      type: 'BONUS',
      reason: 'Welcome bonus for joining IndieCart',
    });
  }

  let vendor = null;
  let store = null;
  if (normalizedRole === 'VENDOR') {
    const bName = sanitizeText(businessName || `${name}'s Studio`, 100);
    const cat = sanitizeText(category || 'Handmade Jewellery', 60);
    vendor = await Vendor.create({
      user: user._id,
      businessName: bName,
      ownerName: user.name,
      email: user.email,
      phone: user.phone || '0000000000',
      category: cat,
      location: { city: user.city, state: '', pincode: '' },
      verificationStatus: 'PENDING',
      verificationHistory: [{ status: 'PENDING', note: 'Vendor registered, onboarding pending' }],
      onboardingStep: 1,
      onboardingComplete: false,
    });
    const baseSlug = slugify(bName) || `brand-${Date.now()}`;
    const existingSlug = await Store.findOne({ slug: baseSlug });
    const slug = existingSlug ? `${baseSlug}-${Math.floor(100 + Math.random() * 899)}` : baseSlug;
    store = await Store.create({
      vendor: vendor._id,
      name: bName,
      slug,
      category: cat,
      locationCity: user.city,
      isActive: true,
    });
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  res.status(201).json({
    accessToken,
    refreshToken,
    user: publicUser(user, vendor, store),
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  if (user.status === 'SUSPENDED') {
    return res.status(403).json({ message: 'Your account has been suspended. Contact IndieCart support.' });
  }
  const valid = await user.comparePassword(password);
  if (!valid) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  const vendor = user.role === 'VENDOR' ? await Vendor.findOne({ user: user._id }) : null;
  const store = vendor ? await Store.findOne({ vendor: vendor._id }) : null;

  res.json({
    accessToken,
    refreshToken,
    user: publicUser(user, vendor, store),
  });
});

exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ message: 'Refresh token required' });
  const payload = verifyRefreshToken(refreshToken);
  const user = await User.findById(payload.sub).select('+refreshTokenHash');
  if (!user || user.refreshTokenHash !== hashToken(refreshToken)) {
    return res.status(401).json({ message: 'Invalid refresh token' });
  }
  const accessToken = signAccessToken(user);
  res.json({ accessToken });
});

exports.logout = asyncHandler(async (req, res) => {
  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, { refreshTokenHash: '' });
  }
  res.json({ message: 'Logged out' });
});

exports.me = asyncHandler(async (req, res) => {
  const vendor = req.user.role === 'VENDOR' ? await Vendor.findOne({ user: req.user._id }) : null;
  const store = vendor ? await Store.findOne({ vendor: vendor._id }) : null;
  res.json({ user: publicUser(req.user, vendor, store) });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, city } = req.body;
  if (name) req.user.name = sanitizeText(name, 100);
  if (phone !== undefined) req.user.phone = sanitizeText(phone, 20);
  if (city !== undefined) req.user.city = sanitizeText(city, 60);
  await req.user.save();
  const vendor = req.user.role === 'VENDOR' ? await Vendor.findOne({ user: req.user._id }) : null;
  const store = vendor ? await Store.findOne({ vendor: vendor._id }) : null;
  res.json({ user: publicUser(req.user, vendor, store) });
});

exports.addAddress = asyncHandler(async (req, res) => {
  const { label, recipientName, phone, line1, line2, city, state, pincode, isDefault } = req.body;
  if (!recipientName || !phone || !line1 || !city || !state || !pincode) {
    return res.status(400).json({ message: 'Complete address fields are required' });
  }
  if (isDefault) {
    req.user.addresses.forEach((a) => { a.isDefault = false; });
  }
  req.user.addresses.push({
    label: sanitizeText(label || 'Home', 40),
    recipientName: sanitizeText(recipientName, 100),
    phone: sanitizeText(phone, 20),
    line1: sanitizeText(line1, 200),
    line2: sanitizeText(line2 || '', 200),
    city: sanitizeText(city, 60),
    state: sanitizeText(state, 60),
    pincode: sanitizeText(pincode, 12),
    isDefault: Boolean(isDefault) || req.user.addresses.length === 0,
  });
  await req.user.save();
  res.status(201).json({ addresses: req.user.addresses });
});

exports.deleteAddress = asyncHandler(async (req, res) => {
  req.user.addresses = req.user.addresses.filter((a) => a._id.toString() !== req.params.id);
  await req.user.save();
  res.json({ addresses: req.user.addresses });
});
