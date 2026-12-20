const DemandRequest = require('../models/DemandRequest');
const ProductDrop = require('../models/ProductDrop');
const Vendor = require('../models/Vendor');
const Store = require('../models/Store');
const { GroupPurchase, CollaborativeCollection } = require('../models/Extras');
const { asyncHandler } = require('../middleware/errorHandler');
const { sanitizeText } = require('../utils/helpers');

// DemandConnect — Reverse Marketplace
exports.getDemandRequests = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;
  const requests = await DemandRequest.find(filter)
    .populate('customer', 'name city')
    .populate('responses.store', 'name slug logo accentColor locationCity')
    .sort({ createdAt: -1 });
  res.json({ requests });
});

exports.createDemandRequest = asyncHandler(async (req, res) => {
  const { title, description, category, budget, locationCity, desiredDeliveryDate, preferences } = req.body;
  if (!title || !description || !category || !budget) {
    return res.status(400).json({ message: 'Title, description, category and budget are required' });
  }
  const request = await DemandRequest.create({
    customer: req.user._id,
    title: sanitizeText(title, 120),
    description: sanitizeText(description, 1000),
    category: sanitizeText(category, 60),
    budget: Number(budget),
    locationCity: sanitizeText(locationCity || req.user.city || 'Pan-India', 60),
    desiredDeliveryDate: desiredDeliveryDate ? new Date(desiredDeliveryDate) : undefined,
    preferences: sanitizeText(preferences || '', 300),
  });
  const populated = await DemandRequest.findById(request._id).populate('customer', 'name city');
  res.status(201).json({ request: populated });
});

exports.respondToDemand = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findOne({ user: req.user._id });
  if (!vendor) return res.status(403).json({ message: 'Vendor account required to quote' });
  const store = await Store.findOne({ vendor: vendor._id });
  const { message, quotePrice, estimatedDays = 5, availability = 'Made to order', customisationNote = '' } = req.body;
  if (!message || !quotePrice) return res.status(400).json({ message: 'Message and quote price are required' });

  const request = await DemandRequest.findById(req.params.id);
  if (!request) return res.status(404).json({ message: 'Demand request not found' });

  request.responses.push({
    vendor: vendor._id,
    store: store._id,
    message: sanitizeText(message, 600),
    quotePrice: Number(quotePrice),
    estimatedDays: Number(estimatedDays),
    availability: sanitizeText(availability, 60),
    customisationNote: sanitizeText(customisationNote, 300),
  });
  await request.save();
  const populated = await DemandRequest.findById(request._id)
    .populate('customer', 'name city')
    .populate('responses.store', 'name slug logo accentColor locationCity');
  res.status(201).json({ request: populated });
});

exports.selectDemandResponse = asyncHandler(async (req, res) => {
  const request = await DemandRequest.findOne({ _id: req.params.id, customer: req.user._id });
  if (!request) return res.status(404).json({ message: 'Request not found or unauthorized' });
  request.responses.forEach((r) => {
    r.status = r._id.toString() === req.params.responseId ? 'SELECTED' : 'DECLINED';
  });
  request.status = 'MATCHED';
  await request.save();
  res.json({ request });
});

// Product Drops
exports.getDrops = asyncHandler(async (req, res) => {
  const drops = await ProductDrop.find()
    .populate('store', 'name slug logo accentColor locationCity')
    .populate('product', 'name slug price')
    .sort({ launchDate: 1 });
  res.json({
    drops: drops.map((d) => ({
      ...d.toObject(),
      interestCount: d.interestedUsers.length,
      isInterested: req.user ? d.interestedUsers.some((u) => u.toString() === req.user._id.toString()) : false,
    })),
  });
});

exports.toggleDropInterest = asyncHandler(async (req, res) => {
  const drop = await ProductDrop.findById(req.params.id);
  if (!drop) return res.status(404).json({ message: 'Drop not found' });
  const exists = drop.interestedUsers.some((u) => u.toString() === req.user._id.toString());
  if (exists) {
    drop.interestedUsers = drop.interestedUsers.filter((u) => u.toString() !== req.user._id.toString());
  } else {
    drop.interestedUsers.push(req.user._id);
  }
  await drop.save();
  res.json({ interested: !exists, interestCount: drop.interestedUsers.length });
});

// Group Buying
exports.getGroupPurchases = asyncHandler(async (req, res) => {
  const groups = await GroupPurchase.find()
    .populate('store', 'name slug accentColor')
    .populate('product', 'name slug price images')
    .sort({ deadline: 1 });
  res.json({
    groups: groups.map((g) => ({
      ...g.toObject(),
      participantCount: g.participants.length,
      remaining: Math.max(0, g.targetQuantity - g.participants.length),
      hasJoined: req.user ? g.participants.some((u) => u.toString() === req.user._id.toString()) : false,
    })),
  });
});

exports.joinGroupPurchase = asyncHandler(async (req, res) => {
  const group = await GroupPurchase.findById(req.params.id);
  if (!group) return res.status(404).json({ message: 'Group offer not found' });
  const exists = group.participants.some((u) => u.toString() === req.user._id.toString());
  if (exists) {
    group.participants = group.participants.filter((u) => u.toString() !== req.user._id.toString());
  } else {
    group.participants.push(req.user._id);
  }
  if (group.participants.length >= group.targetQuantity) group.status = 'UNLOCKED';
  else group.status = 'ACTIVE';
  await group.save();
  res.json({
    hasJoined: !exists,
    participantCount: group.participants.length,
    remaining: Math.max(0, group.targetQuantity - group.participants.length),
    status: group.status,
  });
});

exports.getCollections = asyncHandler(async (req, res) => {
  const collections = await CollaborativeCollection.find()
    .populate('stores', 'name slug logo accentColor tagline')
    .populate({ path: 'products', populate: { path: 'store', select: 'name slug accentColor' } });
  res.json({ collections });
});
