const Product = require('../models/Product');
const Store = require('../models/Store');
const Category = require('../models/Category');
const Review = require('../models/Review');
const SearchEvent = require('../models/SearchEvent');
const BrandFollower = require('../models/BrandFollower');
const User = require('../models/User');
const { CollaborativeCollection, PlatformContent, LoyaltyTransaction } = require('../models/Extras');
const ProductDrop = require('../models/ProductDrop');
const { asyncHandler } = require('../middleware/errorHandler');
const { sanitizeText } = require('../utils/helpers');

const populateStore = {
  path: 'store',
  select: 'name slug logo accentColor category locationCity followerCount instagramUrl ratingAvg isFeatured',
};

exports.getDiscoveryHome = asyncHandler(async (req, res) => {
  const [
    categories,
    trending,
    freshFinds,
    justDropped,
    madeByHand,
    under500,
    oneOfOne,
    preLaunch,
    featuredStores,
    hiddenGems,
    collections,
    upcomingDrops,
    content,
  ] = await Promise.all([
    Category.find().sort({ displayOrder: 1 }),
    Product.find({ status: 'ACTIVE', isTrending: true, isPreLaunch: false }).populate(populateStore).limit(8),
    Product.find({ status: 'ACTIVE', isFreshFind: true, isPreLaunch: false }).populate(populateStore).sort({ createdAt: -1 }).limit(8),
    Product.find({ status: 'ACTIVE', isJustDropped: true, isPreLaunch: false }).populate(populateStore).sort({ createdAt: -1 }).limit(8),
    Product.find({ status: 'ACTIVE', isHandmade: true, isPreLaunch: false }).populate(populateStore).limit(8),
    Product.find({ status: 'ACTIVE', price: { $lte: 500 }, isPreLaunch: false }).populate(populateStore).limit(8),
    Product.find({ status: 'ACTIVE', isOneOfOne: true, isSoldOut: false }).populate(populateStore).limit(6),
    Product.find({ status: 'ACTIVE', isPreLaunch: true }).populate(populateStore).limit(4),
    Store.find({ isActive: true, isFeatured: true }).limit(6),
    Store.find({ isActive: true, isHiddenGem: true }).limit(6),
    CollaborativeCollection.find({ isFeatured: true })
      .populate('stores', 'name slug logo accentColor')
      .populate({ path: 'products', populate: populateStore })
      .limit(4),
    ProductDrop.find({ status: { $in: ['UPCOMING', 'LIVE'] } })
      .populate('store', 'name slug logo accentColor')
      .sort({ launchDate: 1 })
      .limit(4),
    PlatformContent.findOne({ key: 'homepage' }),
  ]);

  res.json({
    content,
    categories,
    trending,
    freshFinds,
    justDropped,
    madeByHand,
    under500,
    oneOfOne,
    preLaunch,
    featuredStores,
    hiddenGems,
    collections,
    upcomingDrops,
  });
});

exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ displayOrder: 1 });
  res.json({ categories });
});

exports.searchProducts = asyncHandler(async (req, res) => {
  const {
    q = '',
    category,
    aesthetic,
    minPrice,
    maxPrice,
    minRating,
    handmade,
    customised,
    vintage,
    limited,
    oneOfOne,
    fulfilment,
    city,
    sort = 'relevance',
    includePreLaunch,
    page = 1,
    limit = 24,
  } = req.query;

  const filter = { status: 'ACTIVE' };
  if (includePreLaunch !== 'true') filter.isPreLaunch = false;

  if (q.trim()) {
    const safe = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(safe, 'i');
    const matchingStores = await Store.find({ name: regex }).select('_id');
    const storeIds = matchingStores.map((s) => s._id);
    filter.$or = [
      { name: regex },
      { description: regex },
      { category: regex },
      { tags: regex },
      { aesthetics: regex },
      ...(storeIds.length ? [{ store: { $in: storeIds } }] : []),
    ];
  }

  if (category && category !== 'All') filter.category = category;
  if (aesthetic && aesthetic !== 'All') filter.aesthetics = aesthetic;
  if (city && city !== 'All') filter.locationCity = new RegExp(`^${city}$`, 'i');
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (minRating) filter.ratingAvg = { $gte: Number(minRating) };
  if (handmade === 'true') filter.isHandmade = true;
  if (customised === 'true') filter.isCustomised = true;
  if (vintage === 'true') filter.isVintage = true;
  if (limited === 'true') filter.isLimitedEdition = true;
  if (oneOfOne === 'true') filter.isOneOfOne = true;
  if (fulfilment === 'READY_TO_SHIP' || fulfilment === 'MADE_TO_ORDER') {
    filter.fulfilmentType = fulfilment;
  }

  let sortSpec = { isTrending: -1, viewsCount: -1 };
  if (sort === 'trending') sortSpec = { wishlistCount: -1, viewsCount: -1 };
  else if (sort === 'newest') sortSpec = { createdAt: -1 };
  else if (sort === 'price_asc') sortSpec = { price: 1 };
  else if (sort === 'price_desc') sortSpec = { price: -1 };
  else if (sort === 'popularity') sortSpec = { purchaseCount: -1, viewsCount: -1 };

  const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter).populate(populateStore).sort(sortSpec).skip(skip).limit(Number(limit)),
    Product.countDocuments(filter),
  ]);

  if (q.trim().length >= 2) {
    await SearchEvent.create({
      query: sanitizeText(q, 80).toLowerCase(),
      category: category && category !== 'All' ? category : '',
      city: city && city !== 'All' ? city : 'Pan-India',
      resultCount: total,
      userRole: req.user?.role || 'ANON',
    }).catch(() => {});
  }

  res.json({ products, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
});

exports.getSearchSuggestions = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  if (!q) {
    const popular = await SearchEvent.aggregate([
      { $group: { _id: '$query', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]);
    return res.json({ queries: popular.map((p) => p._id), products: [], stores: [] });
  }
  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(safe, 'i');
  const [products, stores] = await Promise.all([
    Product.find({ status: 'ACTIVE', name: regex }).select('name slug price images category').limit(5),
    Store.find({ isActive: true, name: regex }).select('name slug logo category locationCity').limit(4),
  ]);
  res.json({ queries: [], products, stores });
});

exports.getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, status: 'ACTIVE' })
    .populate({
      path: 'store',
      select: 'name slug tagline makerStory logo coverImage accentColor category locationCity instagramUrl followerCount ratingAvg ratingCount',
    });
  if (!product) return res.status(404).json({ message: 'Product not found' });

  await Product.findByIdAndUpdate(product._id, { $inc: { viewsCount: 1 } });

  let recentlyViewed = [];
  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, { $pull: { recentlyViewed: product._id } });
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $push: { recentlyViewed: { $each: [product._id], $position: 0, $slice: 8 } } },
      { new: true }
    ).populate({ path: 'recentlyViewed', populate: populateStore });
    recentlyViewed = (updated?.recentlyViewed || [])
      .filter((p) => p._id.toString() !== product._id.toString())
      .slice(0, 4);
  }

  const [reviews, similar, moreFromBrand] = await Promise.all([
    Review.find({ product: product._id }).populate('user', 'name city').sort({ createdAt: -1 }),
    Product.find({
      status: 'ACTIVE',
      category: product.category,
      _id: { $ne: product._id },
      isPreLaunch: false,
    }).populate(populateStore).limit(4),
    Product.find({
      status: 'ACTIVE',
      store: product.store._id,
      _id: { $ne: product._id },
    }).populate(populateStore).limit(4),
  ]);

  res.json({ product, reviews, similar, moreFromBrand, recentlyViewed });
});

exports.votePreLaunch = asyncHandler(async (req, res) => {
  const { action = 'interest' } = req.body;
  const incField = action === 'vote' ? { preLaunchVotes: 1 } : { preLaunchInterestCount: 1 };
  const product = await Product.findByIdAndUpdate(req.params.id, { $inc: incField }, { new: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({
    preLaunchInterestCount: product.preLaunchInterestCount,
    preLaunchVotes: product.preLaunchVotes,
  });
});

exports.createReview = asyncHandler(async (req, res) => {
  const { rating, title = '', comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (!rating || !comment) {
    return res.status(400).json({ message: 'Rating and comment are required' });
  }
  const existing = await Review.findOne({ product: product._id, user: req.user._id });
  if (existing) {
    return res.status(409).json({ message: 'You have already reviewed this product' });
  }
  const review = await Review.create({
    product: product._id,
    store: product.store,
    user: req.user._id,
    rating: Math.min(5, Math.max(1, Number(rating))),
    title: sanitizeText(title, 100),
    comment: sanitizeText(comment, 1000),
    isVerifiedPurchase: true,
  });
  const agg = await Review.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (agg[0]) {
    product.ratingAvg = Number(agg[0].avg.toFixed(1));
    product.ratingCount = agg[0].count;
    await product.save();
  }
  await User.findByIdAndUpdate(req.user._id, { $inc: { loyaltyPoints: 35 } });
  await LoyaltyTransaction.create({
    user: req.user._id,
    points: 35,
    type: 'EARNED',
    reason: `Reviewed ${product.name}`,
  });
  const populated = await Review.findById(review._id).populate('user', 'name city');
  res.status(201).json({ review: populated, pointsEarned: 35 });
});

exports.reportProduct = asyncHandler(async (req, res) => {
  const { reason = 'Listing issue reported by user' } = req.body;
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    { $inc: { reportedCount: 1 }, $push: { reportReasons: sanitizeText(reason, 240) } },
    { new: true }
  );
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Report submitted for moderation review' });
});

exports.getStores = asyncHandler(async (req, res) => {
  const { category, city, aesthetic, q } = req.query;
  const filter = { isActive: true };
  if (category && category !== 'All') filter.category = category;
  if (city && city !== 'All') filter.locationCity = new RegExp(`^${city}$`, 'i');
  if (aesthetic && aesthetic !== 'All') filter.aesthetics = aesthetic;
  if (q && q.trim()) {
    const safe = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [{ name: new RegExp(safe, 'i') }, { tagline: new RegExp(safe, 'i') }, { category: new RegExp(safe, 'i') }];
  }
  const stores = await Store.find(filter).sort({ isFeatured: -1, followerCount: -1 });
  res.json({ stores });
});

exports.getStoreBySlug = asyncHandler(async (req, res) => {
  const store = await Store.findOne({ slug: req.params.slug, isActive: true });
  if (!store) return res.status(404).json({ message: 'Brand storefront not found' });

  await Store.findByIdAndUpdate(store._id, { $inc: { visitCount: 1 } });

  const [products, reviews, drops] = await Promise.all([
    Product.find({ store: store._id, status: 'ACTIVE' }).populate(populateStore).sort({ createdAt: -1 }),
    Review.find({ store: store._id }).populate('user', 'name city').populate('product', 'name slug').sort({ createdAt: -1 }).limit(12),
    ProductDrop.find({ store: store._id, status: { $in: ['UPCOMING', 'LIVE'] } }).sort({ launchDate: 1 }),
  ]);

  let isFollowing = false;
  if (req.user) {
    isFollowing = Boolean(await BrandFollower.findOne({ user: req.user._id, store: store._id }));
  }

  res.json({ store, products, reviews, drops, isFollowing });
});
