const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Store = require('../models/Store');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const Wishlist = require('../models/Wishlist');
const BrandFollower = require('../models/BrandFollower');
const Notification = require('../models/Notification');
const SearchEvent = require('../models/SearchEvent');
const CustomRequest = require('../models/CustomRequest');
const ProductDrop = require('../models/ProductDrop');
const Coupon = require('../models/Coupon');
const Campaign = require('../models/Campaign');
const DemandRequest = require('../models/DemandRequest');
const { CreatorProfile, Collaboration } = require('../models/Collab');
const {
  GroupPurchase,
  LoyaltyTransaction,
  CollaborativeCollection,
  PlatformContent,
} = require('../models/Extras');

const IMG = {
  jewelry1: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=80',
  jewelry2: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=80',
  jewelry3: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=80',
  jewelry4: 'https://images.unsplash.com/photo-1602173574767-37ac01994b2a?auto=format&fit=crop&w=900&q=80',
  fashion1: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
  fashion2: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80',
  fashion3: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=900&q=80',
  fashion4: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80',
  crochet1: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?auto=format&fit=crop&w=900&q=80',
  crochet2: 'https://images.unsplash.com/photo-1606722590583-6951b5ea92ad?auto=format&fit=crop&w=900&q=80',
  ceramic1: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80',
  ceramic2: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
  bakery1: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=80',
  bakery2: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=900&q=80',
  bakery3: 'https://images.unsplash.com/photo-1587668178277-295251f900ce?auto=format&fit=crop&w=900&q=80',
  skincare1: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80',
  skincare2: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=900&q=80',
  skincare3: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=900&q=80',
  stationery1: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80',
  stationery2: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=80',
  stationery3: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=900&q=80',
  gift1: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80',
  gift2: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
  vintage1: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=80',
  vintage2: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=900&q=80',
  bag1: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
  candle1: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80',
  studio1: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=80',
};

function daysAgo(n) {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}
function daysAhead(n) {
  return new Date(Date.now() + n * 24 * 60 * 60 * 1000);
}

async function seedDatabase({ force = false } = {}) {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !force) {
    console.log('[Seed] Database already populated. Skipping seed.');
    return { seeded: false };
  }

  if (process.env.NODE_ENV === 'production' && !process.env.SEED_ADMIN_PASSWORD) {
    throw new Error('SEED_ADMIN_PASSWORD is required before seeding a production database.');
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      Vendor.deleteMany({}),
      Store.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Payment.deleteMany({}),
      Review.deleteMany({}),
      Wishlist.deleteMany({}),
      BrandFollower.deleteMany({}),
      Notification.deleteMany({}),
      SearchEvent.deleteMany({}),
      CustomRequest.deleteMany({}),
      ProductDrop.deleteMany({}),
      Coupon.deleteMany({}),
      Campaign.deleteMany({}),
      DemandRequest.deleteMany({}),
      CreatorProfile.deleteMany({}),
      Collaboration.deleteMany({}),
      GroupPurchase.deleteMany({}),
      LoyaltyTransaction.deleteMany({}),
      CollaborativeCollection.deleteMany({}),
      PlatformContent.deleteMany({}),
    ]);
  }

  const demoPass = await User.hashPassword('Demo@123');
  const adminPass = await User.hashPassword(process.env.SEED_ADMIN_PASSWORD || 'Admin@123');

  // 1. Users
  const admin = await User.create({
    name: 'Aarav Kulkarni',
    email: 'admin@indiecart.demo',
    passwordHash: adminPass,
    phone: '9820000001',
    role: 'ADMIN',
    city: 'Mumbai',
    isDemo: true,
  });

  const customer = await User.create({
    name: 'Maya Deshmukh',
    email: 'maya@indiecart.demo',
    passwordHash: demoPass,
    phone: '9820123456',
    role: 'CUSTOMER',
    city: 'Mumbai',
    loyaltyPoints: 420,
    addresses: [
      {
        label: 'Home',
        recipientName: 'Maya Deshmukh',
        phone: '9820123456',
        line1: '14B Pali Hill Road, Bandra West',
        line2: 'Near Carter Promenade',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400050',
        isDefault: true,
      },
    ],
    isDemo: true,
  });

  const customer2 = await User.create({
    name: 'Riya Nair',
    email: 'riya@indiecart.demo',
    passwordHash: demoPass,
    phone: '9845098765',
    role: 'CUSTOMER',
    city: 'Bengaluru',
    loyaltyPoints: 180,
    isDemo: true,
  });

  const customer3 = await User.create({
    name: 'Kabir Mehta',
    email: 'kabir@indiecart.demo',
    passwordHash: demoPass,
    phone: '9811122334',
    role: 'CUSTOMER',
    city: 'Delhi',
    loyaltyPoints: 95,
    isDemo: true,
  });

  // 2. Categories
  const categoryDefs = [
    { name: 'Clothing & Boutiques', slug: 'clothing-boutiques', accentColor: '#FF4FA3', coverImage: IMG.fashion1, isTrending: true, displayOrder: 1, description: 'Small-batch silhouettes, reworked streetwear and studio clothing.' },
    { name: 'Handmade Jewellery', slug: 'handmade-jewellery', accentColor: '#9B72FF', coverImage: IMG.jewelry1, isTrending: true, displayOrder: 2, description: 'Polymer clay, sterling silver and sculptural everyday pieces.' },
    { name: 'Resin & Crochet', slug: 'resin-crochet', accentColor: '#55DDE0', coverImage: IMG.crochet1, isTrending: true, displayOrder: 3, description: 'Slow-made crochet bouquets, bags, coasters and pressed florals.' },
    { name: 'Home Bakery', slug: 'home-bakery', accentColor: '#FF7043', coverImage: IMG.bakery1, isTrending: true, displayOrder: 4, description: 'Small-batch brownies, bento cakes and artisan cookies.' },
    { name: 'Thrift & Vintage', slug: 'thrift-vintage', accentColor: '#E9F45B', coverImage: IMG.vintage1, isTrending: false, displayOrder: 5, description: 'One-of-one curated retro outerwear, denim and archived finds.' },
    { name: 'Stationery & Prints', slug: 'stationery-prints', accentColor: '#55DDE0', coverImage: IMG.stationery1, isTrending: false, displayOrder: 6, description: 'Risograph zines, sticker sheets, planners and indie art prints.' },
    { name: 'Skincare & Beauty', slug: 'skincare-beauty', accentColor: '#FF4FA3', coverImage: IMG.skincare1, isTrending: true, displayOrder: 7, description: 'Botanical body oils, whipped butters and small-batch lip balms.' },
    { name: 'Custom Gifts', slug: 'custom-gifts', accentColor: '#FF7043', coverImage: IMG.gift1, isTrending: false, displayOrder: 8, description: 'Personalised hampers, hand-painted keepsakes and candles.' },
  ];
  await Category.insertMany(categoryDefs);

  // 3. Vendors & Stores
  const brandDefs = [
    {
      ownerName: 'Ananya Rao',
      email: 'ananya@studiokala.demo',
      businessName: 'Studio Kala',
      slug: 'studio-kala',
      tagline: 'Sculptural clay & pressed-flower resin jewellery.',
      description: 'Hand-poured botanical resin and lightweight polymer clay earrings crafted in small Friday drops from a sunlit Bandra studio.',
      makerStory: 'Started on an apartment balcony in 2022 with three moulds and an Instagram page. Every piece is sanded, glazed and packed by hand in recycled paper.',
      category: 'Handmade Jewellery',
      aesthetics: ['Pastel', 'Cottagecore', 'Artsy', 'Coquette'],
      city: 'Mumbai',
      state: 'Maharashtra',
      accentColor: '#FF4FA3',
      logo: IMG.jewelry3,
      coverImage: IMG.jewelry1,
      instagramUrl: 'https://instagram.com/studiokala.in',
      followerCount: 1420,
      visitCount: 4820,
      isFeatured: true,
      isHiddenGem: false,
      collections: [
        { name: 'Botanical Hour', description: 'Real dried wildflowers suspended in UV resin.' },
        { name: 'Candy Sculpt', description: 'Glossy geometric polymer hoops.' },
      ],
    },
    {
      ownerName: 'Tara Menon',
      email: 'tara@threadandloop.demo',
      businessName: 'Thread & Loop',
      slug: 'thread-and-loop',
      tagline: 'Slow-hooked crochet bags, bouquets & wearable art.',
      description: 'Zero-waste cotton crochet accessories and forever flower bouquets stitched to order in Kochi.',
      makerStory: 'What began as pandemic therapy quickly turned into 40+ custom bouquets every month. Each stitch takes patience and keeps fast fashion out of your closet.',
      category: 'Resin & Crochet',
      aesthetics: ['Cottagecore', 'Sustainable', 'Pastel', 'Maximalist'],
      city: 'Kochi',
      state: 'Kerala',
      accentColor: '#55DDE0',
      logo: IMG.crochet2,
      coverImage: IMG.crochet1,
      instagramUrl: 'https://instagram.com/threadandloop.co',
      followerCount: 980,
      visitCount: 3110,
      isFeatured: true,
      isHiddenGem: true,
      collections: [
        { name: 'Forever Blooms', description: 'Crochet bouquets that never wilt.' },
        { name: 'Market Totes', description: 'Heavyweight everyday carryalls.' },
      ],
    },
    {
      ownerName: 'Devika Sharma',
      email: 'devika@archiveclub.demo',
      businessName: 'Archive Club',
      slug: 'archive-club',
      tagline: 'One-of-one thrifted jackets & Y2K streetwear.',
      description: 'Hand-sourced 90s denim, tailored blazers and playful reworked silhouettes. When a piece sells, it is gone forever.',
      makerStory: 'Every Sunday morning starts at textile markets across Jaipur and Delhi. We clean, mend and photograph each one-of-one find in natural light.',
      category: 'Thrift & Vintage',
      aesthetics: ['Vintage', 'Streetwear', 'Y2K', 'Sustainable'],
      city: 'Jaipur',
      state: 'Rajasthan',
      accentColor: '#E9F45B',
      logo: IMG.vintage2,
      coverImage: IMG.vintage1,
      instagramUrl: 'https://instagram.com/archiveclub.ind',
      followerCount: 2340,
      visitCount: 6490,
      isFeatured: true,
      isHiddenGem: false,
      collections: [
        { name: 'One-of-One Drop 14', description: 'Single-piece vintage jackets and tops.' },
        { name: 'Weekend Denim', description: 'Relaxed silhouettes tailored for layering.' },
      ],
    },
    {
      ownerName: 'Nikhil Verma',
      email: 'nikhil@crumbsandco.demo',
      businessName: 'Crumbs & Crackle',
      slug: 'crumbs-and-crackle',
      tagline: 'Brown-butter cookies & small-batch dessert boxes.',
      description: 'Baked fresh every morning with single-origin dark chocolate, cultured butter and zero preservatives.',
      makerStory: 'Trained in a tiny Indiranagar home oven, Crumbs & Crackle exists for late-night sweet cravings and gifting boxes people actually keep.',
      category: 'Home Bakery',
      aesthetics: ['Maximalist', 'Coquette'],
      city: 'Bengaluru',
      state: 'Karnataka',
      accentColor: '#FF7043',
      logo: IMG.bakery3,
      coverImage: IMG.bakery1,
      instagramUrl: 'https://instagram.com/crumbsandcrackle',
      followerCount: 1850,
      visitCount: 5230,
      isFeatured: false,
      isHiddenGem: false,
      collections: [
        { name: 'Midnight Boxes', description: 'Six-piece cookie and brownie flights.' },
      ],
    },
    {
      ownerName: 'Meera Joshi',
      email: 'meera@paperbloom.demo',
      businessName: 'Paperbloom Press',
      slug: 'paperbloom-press',
      tagline: 'Bold risograph prints, zines & desk stationery.',
      description: 'Independent illustration studio printing small-run art posters, grid notebooks and vinyl sticker packs.',
      makerStory: 'Every illustration starts in ink on textured sketchbook paper before getting pressed in vibrant soy-based inks.',
      category: 'Stationery & Prints',
      aesthetics: ['Artsy', 'Minimalist', 'Maximalist', 'Y2K'],
      city: 'Pune',
      state: 'Maharashtra',
      accentColor: '#9B72FF',
      logo: IMG.stationery3,
      coverImage: IMG.stationery1,
      instagramUrl: 'https://instagram.com/paperbloom.press',
      followerCount: 740,
      visitCount: 2180,
      isFeatured: false,
      isHiddenGem: true,
      collections: [
        { name: 'Desk Rituals', description: 'Notebooks, memo pads and planners.' },
        { name: 'Wall Editions', description: 'Signed A3 risograph prints.' },
      ],
    },
    {
      ownerName: 'Sana Kapoor',
      email: 'sana@petalapothecary.demo',
      businessName: 'Petal Apothecary',
      slug: 'petal-apothecary',
      tagline: 'Small-batch botanical oils & whipped body care.',
      description: 'Cold-pressed skincare, tinted lip oils and hand-poured soy candles blended in tiny batches.',
      makerStory: 'Born from a frustration with overloaded ingredient labels. Only calm, honest botanicals wrapped in reusable amber glass.',
      category: 'Skincare & Beauty',
      aesthetics: ['Minimalist', 'Sustainable', 'Pastel', 'Coquette'],
      city: 'Delhi',
      state: 'Delhi',
      accentColor: '#FF4FA3',
      logo: IMG.skincare2,
      coverImage: IMG.skincare1,
      instagramUrl: 'https://instagram.com/petalapothecary.in',
      followerCount: 1120,
      visitCount: 3890,
      isFeatured: true,
      isHiddenGem: true,
      collections: [
        { name: 'Dew Daily', description: 'Lightweight face oils and mists.' },
        { name: 'Slow Evenings', description: 'Botanical soy candles and bath salts.' },
      ],
    },
  ];

  const storesBySlug = {};
  const vendorsBySlug = {};

  for (const b of brandDefs) {
    const u = await User.create({
      name: b.ownerName,
      email: b.email,
      passwordHash: demoPass,
      phone: '9820001122',
      role: 'VENDOR',
      city: b.city,
      avatar: b.logo,
      isDemo: true,
    });
    const v = await Vendor.create({
      user: u._id,
      businessName: b.businessName,
      ownerName: b.ownerName,
      email: b.email,
      phone: '9820001122',
      category: b.category,
      description: b.description,
      instagramUrl: b.instagramUrl,
      location: { city: b.city, state: b.state, pincode: '400050' },
      verificationStatus: 'APPROVED',
      verificationHistory: [
        { status: 'PENDING', note: 'Onboarding submitted', actedAt: daysAgo(45) },
        { status: 'APPROVED', note: 'Verified independent studio', actedBy: admin._id, actedAt: daysAgo(42) },
      ],
      onboardingStep: 4,
      onboardingComplete: true,
      payoutDetails: { accountHolder: b.ownerName, upiId: `${b.slug}@upi`, bankLast4: '4821', ifsc: 'HDFC0001234' },
      isDemo: true,
    });
    const s = await Store.create({
      vendor: v._id,
      name: b.businessName,
      slug: b.slug,
      tagline: b.tagline,
      description: b.description,
      makerStory: b.makerStory,
      logo: b.logo,
      coverImage: b.coverImage,
      accentColor: b.accentColor,
      category: b.category,
      aesthetics: b.aesthetics,
      locationCity: b.city,
      instagramUrl: b.instagramUrl,
      collections: b.collections,
      followerCount: b.followerCount,
      visitCount: b.visitCount,
      ratingAvg: 4.8,
      ratingCount: 24,
      isFeatured: b.isFeatured,
      isHiddenGem: b.isHiddenGem,
      isDemo: true,
    });
    vendorsBySlug[b.slug] = v;
    storesBySlug[b.slug] = s;
  }

  // Pending vendor application for Admin Verification queue
  const pendingUser = await User.create({
    name: 'Zoya Merchant',
    email: 'zoya@kilnfolk.demo',
    passwordHash: demoPass,
    phone: '9820554433',
    role: 'VENDOR',
    city: 'Goa',
    isDemo: true,
  });
  const pendingVendor = await Vendor.create({
    user: pendingUser._id,
    businessName: 'Kilnfolk Ceramics',
    ownerName: 'Zoya Merchant',
    email: 'zoya@kilnfolk.demo',
    phone: '9820554433',
    category: 'Custom Gifts',
    description: 'Wheel-thrown speckled stoneware mugs and incense trays glazed in coastal blues.',
    instagramUrl: 'https://instagram.com/kilnfolk.goa',
    location: { city: 'Panaji', state: 'Goa', pincode: '403001' },
    verificationStatus: 'PENDING',
    verificationHistory: [{ status: 'PENDING', note: 'Submitted maker portfolio and GST exemption declaration', actedAt: daysAgo(2) }],
    verificationDocs: [
      { label: 'Instagram Portfolio', reference: '@kilnfolk.goa' },
      { label: 'Studio Verification Photo', reference: 'kilnfolk-studio-set.pdf' },
    ],
    onboardingStep: 4,
    onboardingComplete: true,
    isDemo: true,
  });
  await Store.create({
    vendor: pendingVendor._id,
    name: 'Kilnfolk Ceramics',
    slug: 'kilnfolk-ceramics',
    tagline: 'Coastal speckled stoneware thrown on the wheel.',
    description: 'Small-batch mugs, trinket dishes and sculptural vases fired in Goa.',
    category: 'Custom Gifts',
    aesthetics: ['Minimalist', 'Sustainable', 'Artsy'],
    locationCity: 'Panaji',
    accentColor: '#55DDE0',
    logo: IMG.ceramic1,
    coverImage: IMG.ceramic2,
    isActive: false,
    isDemo: true,
  });

  // 4. Products (24 curated items)
  const productSpecs = [
    // Studio Kala
    {
      store: 'studio-kala', name: 'Pressed Daisy Resin Drops', slug: 'pressed-daisy-resin-drops',
      price: 680, originalPrice: 850, category: 'Handmade Jewellery', images: [IMG.jewelry1, IMG.jewelry2],
      description: 'Featherweight oval resin earrings encasing real dried wild daisies with hypoallergenic stainless steel hooks.',
      aesthetics: ['Cottagecore', 'Pastel', 'Coquette'], tags: ['resin', 'earrings', 'floral', 'gift'],
      stock: 14, isHandmade: true, isTrending: true, isJustDropped: true, viewsCount: 412, wishlistCount: 86, cartAddCount: 44, purchaseCount: 19,
      variants: [{ label: 'Gold Hook', size: 'Standard', color: 'Clear + Daisy', stock: 8, sku: 'SK-PD-G' }, { label: 'Silver Hook', size: 'Standard', color: 'Clear + Daisy', stock: 6, sku: 'SK-PD-S' }],
      collectionName: 'Botanical Hour',
    },
    {
      store: 'studio-kala', name: 'Sculpted Molten Silver Hoops', slug: 'sculpted-molten-silver-hoops',
      price: 1290, originalPrice: 1590, category: 'Handmade Jewellery', images: [IMG.jewelry3, IMG.jewelry4],
      description: 'Organic hammered-finish hoops plated in thick 925 sterling silver for daily wear.',
      aesthetics: ['Minimalist', 'Streetwear'], tags: ['silver', 'hoops', 'jewellery', 'minimal'],
      stock: 4, isHandmade: true, isLimitedEdition: true, isTrending: true, viewsCount: 530, wishlistCount: 112, cartAddCount: 51, purchaseCount: 22,
      collectionName: 'Candy Sculpt',
    },
    {
      store: 'studio-kala', name: 'Y2K Glass Bead Choker', slug: 'y2k-glass-bead-choker',
      price: 490, originalPrice: 650, category: 'Handmade Jewellery', images: [IMG.jewelry2, IMG.jewelry1],
      description: 'Hand-strung translucent glass beads with a detachable heart charm clasp.',
      aesthetics: ['Y2K', 'Maximalist', 'Coquette'], tags: ['choker', 'beaded', 'under500', 'y2k'],
      stock: 18, isHandmade: true, isFreshFind: true, viewsCount: 280, wishlistCount: 54, cartAddCount: 28, purchaseCount: 12,
    },
    {
      store: 'studio-kala', name: 'Custom Initial Pendant Chain', slug: 'custom-initial-pendant-chain',
      price: 940, originalPrice: 0, category: 'Handmade Jewellery', images: [IMG.jewelry4, IMG.jewelry3],
      description: 'Made-to-order brass pendant hand-stamped with your chosen initial and tiny dried petal.',
      aesthetics: ['Minimalist', 'Coquette'], tags: ['custom', 'necklace', 'gift', 'initial'],
      stock: 30, isHandmade: true, isCustomised: true, fulfilmentType: 'MADE_TO_ORDER', estimatedDispatchDays: 6,
      customisationPrompt: 'Share the letter (A-Z) and flower tint you prefer.',
      viewsCount: 245, wishlistCount: 62, cartAddCount: 19, purchaseCount: 3,
    },
    // Thread & Loop
    {
      store: 'thread-and-loop', name: 'Forever Pastel Crochet Bouquet', slug: 'forever-pastel-crochet-bouquet',
      price: 899, originalPrice: 1150, category: 'Resin & Crochet', images: [IMG.crochet1, IMG.crochet2],
      description: 'Five hand-crocheted tulips and lavender stems wrapped in kraft tissue with a handwritten note.',
      aesthetics: ['Cottagecore', 'Pastel', 'Sustainable'], tags: ['crochet', 'bouquet', 'gift', 'handmade'],
      stock: 9, isHandmade: true, isCustomised: true, isTrending: true, fulfilmentType: 'MADE_TO_ORDER', estimatedDispatchDays: 5,
      customisationPrompt: 'Choose 2-3 yarn colours for your bouquet wrap.',
      viewsCount: 610, wishlistCount: 148, cartAddCount: 66, purchaseCount: 28, collectionName: 'Forever Blooms',
    },
    {
      store: 'thread-and-loop', name: 'Checkered Granny Tote', slug: 'checkered-granny-tote',
      price: 1190, originalPrice: 0, category: 'Resin & Crochet', images: [IMG.bag1, IMG.crochet1],
      description: 'Sturdy cotton market tote crocheted in warm cream and vivid berry squares.',
      aesthetics: ['Streetwear', 'Artsy', 'Sustainable'], tags: ['tote', 'bag', 'crochet'],
      stock: 6, isHandmade: true, isFreshFind: true, viewsCount: 295, wishlistCount: 73, cartAddCount: 25, purchaseCount: 9, collectionName: 'Market Totes',
    },
    {
      store: 'thread-and-loop', name: 'Daisy Coaster Duo', slug: 'daisy-coaster-duo',
      price: 380, originalPrice: 480, category: 'Resin & Crochet', images: [IMG.crochet2, IMG.crochet1],
      description: 'Set of two thick combed-cotton mug coasters for cheerful desk corners.',
      aesthetics: ['Cottagecore', 'Pastel'], tags: ['coaster', 'desk', 'under500', 'crochet'],
      stock: 22, isHandmade: true, isFreshFind: true, viewsCount: 185, wishlistCount: 39, cartAddCount: 24, purchaseCount: 14,
    },
    {
      store: 'thread-and-loop', name: 'Berry Mesh Bucket Hat (Concept)', slug: 'berry-mesh-bucket-hat-concept',
      price: 750, originalPrice: 0, category: 'Resin & Crochet', images: [IMG.crochet1, IMG.fashion1],
      description: 'Upcoming summer prototype in breathable bamboo-cotton yarn. Vote and register interest before our first batch.',
      aesthetics: ['Y2K', 'Pastel', 'Sustainable'], tags: ['hat', 'prototype', 'crochet'],
      stock: 0, isHandmade: true, isPreLaunch: true, preLaunchInterestCount: 64, preLaunchVotes: 118, viewsCount: 310, wishlistCount: 58, cartAddCount: 0, purchaseCount: 0,
    },
    // Archive Club
    {
      store: 'archive-club', name: '90s Boxy Workwear Jacket (1/1)', slug: '90s-boxy-workwear-jacket-1-1',
      price: 2150, originalPrice: 2800, category: 'Thrift & Vintage', images: [IMG.vintage1, IMG.fashion4],
      description: 'One-of-one washed canvas jacket with subtle sun-fade patina and brass buttons. Only one piece exists.',
      aesthetics: ['Vintage', 'Streetwear', 'Sustainable'], tags: ['vintage', 'jacket', 'one-of-one', 'streetwear'],
      stock: 1, isVintage: true, isOneOfOne: true, isLimitedEdition: true, isTrending: true, isJustDropped: true,
      variants: [{ label: 'Relaxed L (Unisex)', size: 'L', color: 'Faded Slate', stock: 1, sku: 'AC-014' }],
      viewsCount: 720, wishlistCount: 194, cartAddCount: 39, purchaseCount: 0, collectionName: 'One-of-One Drop 14',
    },
    {
      store: 'archive-club', name: 'Reworked Pastel Pop Co-ord', slug: 'reworked-pastel-pop-coord',
      price: 1680, originalPrice: 2100, category: 'Clothing & Boutiques', images: [IMG.fashion1, IMG.fashion2],
      description: 'Tailored two-piece cotton set cut from deadstock boutique fabric in limited numbered runs.',
      aesthetics: ['Y2K', 'Maximalist', 'Streetwear'], tags: ['coord', 'boutique', 'summer'],
      stock: 5, isLimitedEdition: true, isTrending: true,
      variants: [{ label: 'Small', size: 'S', stock: 2 }, { label: 'Medium', size: 'M', stock: 2 }, { label: 'Large', size: 'L', stock: 1 }],
      viewsCount: 488, wishlistCount: 95, cartAddCount: 42, purchaseCount: 16,
    },
    {
      store: 'archive-club', name: 'Editorial Pleated Midi Skirt (1/1)', slug: 'editorial-pleated-midi-skirt-1-1',
      price: 1390, originalPrice: 0, category: 'Thrift & Vintage', images: [IMG.fashion3, IMG.vintage2],
      description: 'Archived high-waist pleated skirt in crisp warm ivory. Professionally steamed and ready to wear.',
      aesthetics: ['Vintage', 'Minimalist', 'Coquette'], tags: ['skirt', 'vintage', 'one-of-one'],
      stock: 1, isVintage: true, isOneOfOne: true, isFreshFind: true, viewsCount: 265, wishlistCount: 68, cartAddCount: 14, purchaseCount: 0,
    },
    {
      store: 'archive-club', name: 'Graphic Oversized Studio Tee', slug: 'graphic-oversized-studio-tee',
      price: 499, originalPrice: 799, category: 'Clothing & Boutiques', images: [IMG.vintage2, IMG.fashion2],
      description: '240gsm combed cotton tee screen-printed locally in Jaipur.',
      aesthetics: ['Streetwear', 'Y2K', 'Artsy'], tags: ['tee', 'under500', 'streetwear'],
      stock: 16, isJustDropped: true,
      variants: [{ label: 'M / Off-White', size: 'M', stock: 8 }, { label: 'L / Off-White', size: 'L', stock: 8 }],
      viewsCount: 390, wishlistCount: 74, cartAddCount: 49, purchaseCount: 21,
    },
    // Crumbs & Crackle
    {
      store: 'crumbs-and-crackle', name: 'Sea Salt Dark Choco Cookie Box', slug: 'sea-salt-dark-choco-cookie-box',
      price: 540, originalPrice: 640, category: 'Home Bakery', images: [IMG.bakery2, IMG.bakery1],
      description: 'Six chunky brown-butter cookies loaded with 70% dark chocolate chunks and flaky sea salt.',
      aesthetics: ['Maximalist'], tags: ['cookies', 'bakery', 'dessert', 'gift'],
      stock: 20, isHandmade: true, isTrending: true, fulfilmentType: 'MADE_TO_ORDER', estimatedDispatchDays: 2,
      viewsCount: 540, wishlistCount: 88, cartAddCount: 72, purchaseCount: 38, collectionName: 'Midnight Boxes',
    },
    {
      store: 'crumbs-and-crackle', name: 'Celebration Bento Cake (Custom)', slug: 'celebration-bento-cake-custom',
      price: 699, originalPrice: 0, category: 'Home Bakery', images: [IMG.bakery1, IMG.bakery3],
      description: 'Miniature 4-inch iced cake decorated with minimalist lettering for birthdays and small wins.',
      aesthetics: ['Coquette', 'Pastel'], tags: ['cake', 'bento', 'custom', 'bakery'],
      stock: 12, isHandmade: true, isCustomised: true, fulfilmentType: 'MADE_TO_ORDER', estimatedDispatchDays: 2,
      customisationPrompt: 'Add your short message (up to 4 words) and frosting colour.',
      viewsCount: 410, wishlistCount: 96, cartAddCount: 38, purchaseCount: 19,
    },
    {
      store: 'crumbs-and-crackle', name: 'Espresso Fudge Brownie Trio', slug: 'espresso-fudge-brownie-trio',
      price: 349, originalPrice: 420, category: 'Home Bakery', images: [IMG.bakery3, IMG.bakery2],
      description: 'Crinkle-top Belgian chocolate brownies finished with roasted espresso glaze.',
      aesthetics: ['Minimalist', 'Maximalist'], tags: ['brownie', 'under500', 'bakery'],
      stock: 25, isHandmade: true, isFreshFind: true, viewsCount: 230, wishlistCount: 41, cartAddCount: 33, purchaseCount: 18,
    },
    {
      store: 'crumbs-and-crackle', name: 'Matcha White Choco Slab', slug: 'matcha-white-choco-slab',
      price: 460, originalPrice: 0, category: 'Home Bakery', images: [IMG.bakery2, IMG.bakery3],
      description: 'Limited Friday bake pairing ceremonial-grade matcha with caramelised white chocolate.',
      aesthetics: ['Pastel', 'Artsy'], tags: ['matcha', 'under500', 'limited'],
      stock: 3, isHandmade: true, isLimitedEdition: true, isJustDropped: true, viewsCount: 270, wishlistCount: 52, cartAddCount: 27, purchaseCount: 11,
    },
    // Paperbloom Press
    {
      store: 'paperbloom-press', name: 'Acid Pop Dot-Grid Notebook', slug: 'acid-pop-dot-grid-notebook',
      price: 420, originalPrice: 520, category: 'Stationery & Prints', images: [IMG.stationery1, IMG.stationery2],
      description: '120gsm fountain-pen friendly pages bound in a tactile exposed-spine cover.',
      aesthetics: ['Minimalist', 'Artsy', 'Maximalist'], tags: ['notebook', 'stationery', 'under500'],
      stock: 35, isHandmade: true, isFreshFind: true, viewsCount: 215, wishlistCount: 48, cartAddCount: 31, purchaseCount: 15, collectionName: 'Desk Rituals',
    },
    {
      store: 'paperbloom-press', name: 'Midnight Studio A3 Riso Print', slug: 'midnight-studio-a3-riso-print',
      price: 650, originalPrice: 0, category: 'Stationery & Prints', images: [IMG.stationery3, IMG.stationery1],
      description: 'Signed and numbered edition of 40 pressed with fluorescent pink and deep cobalt soy ink.',
      aesthetics: ['Artsy', 'Maximalist', 'Y2K'], tags: ['print', 'poster', 'art', 'limited'],
      stock: 8, isHandmade: true, isLimitedEdition: true, isJustDropped: true, viewsCount: 198, wishlistCount: 64, cartAddCount: 17, purchaseCount: 7, collectionName: 'Wall Editions',
    },
    {
      store: 'paperbloom-press', name: 'Sunday Reset Sticker Sheet Pack', slug: 'sunday-reset-sticker-sheet-pack',
      price: 260, originalPrice: 320, category: 'Stationery & Prints', images: [IMG.stationery2, IMG.stationery3],
      description: 'Four glossy waterproof vinyl sheets with 60+ illustrated icons for journals and laptops.',
      aesthetics: ['Coquette', 'Y2K', 'Pastel'], tags: ['stickers', 'under500', 'stationery'],
      stock: 50, isFreshFind: true, isTrending: true, viewsCount: 340, wishlistCount: 77, cartAddCount: 62, purchaseCount: 34,
    },
    {
      store: 'paperbloom-press', name: 'Hand-Painted Keepsake Frame', slug: 'hand-painted-keepsake-frame',
      price: 1450, originalPrice: 0, category: 'Custom Gifts', images: [IMG.gift1, IMG.gift2],
      description: 'One-of-one framed gouache mini-portrait illustrated from your favourite memory.',
      aesthetics: ['Artsy', 'Cottagecore'], tags: ['custom', 'gift', 'portrait', 'one-of-one'],
      stock: 1, isHandmade: true, isCustomised: true, isOneOfOne: true, fulfilmentType: 'MADE_TO_ORDER', estimatedDispatchDays: 8,
      customisationPrompt: 'Describe the colours, mood or short caption for the border.',
      viewsCount: 172, wishlistCount: 44, cartAddCount: 9, purchaseCount: 0,
    },
    // Petal Apothecary
    {
      store: 'petal-apothecary', name: 'Hibiscus Glow Face Oil', slug: 'hibiscus-glow-face-oil',
      price: 890, originalPrice: 1090, category: 'Skincare & Beauty', images: [IMG.skincare1, IMG.skincare2],
      description: 'Lightweight squalane and wild hibiscus seed oil formulated for humid Indian weather.',
      aesthetics: ['Minimalist', 'Sustainable', 'Pastel'], tags: ['skincare', 'oil', 'botanical'],
      stock: 19, isHandmade: true, isTrending: true, viewsCount: 460, wishlistCount: 105, cartAddCount: 54, purchaseCount: 25, collectionName: 'Dew Daily',
    },
    {
      store: 'petal-apothecary', name: 'Berry Sheer Lip Peptide Balm', slug: 'berry-sheer-lip-peptide-balm',
      price: 390, originalPrice: 490, category: 'Skincare & Beauty', images: [IMG.skincare3, IMG.skincare1],
      description: 'Non-sticky tinted lip balm infused with kokum butter and rosehip.',
      aesthetics: ['Coquette', 'Pastel', 'Y2K'], tags: ['lip', 'balm', 'under500', 'beauty'],
      stock: 28, isHandmade: true, isJustDropped: true, viewsCount: 510, wishlistCount: 132, cartAddCount: 78, purchaseCount: 41,
    },
    {
      store: 'petal-apothecary', name: 'Cardamom Fig Soy Candle', slug: 'cardamom-fig-soy-candle',
      price: 620, originalPrice: 750, category: 'Custom Gifts', images: [IMG.candle1, IMG.gift2],
      description: 'Clean-burning 200g soy wax candle poured into a matte reusable ceramic tumbler.',
      aesthetics: ['Minimalist', 'Sustainable', 'Cottagecore'], tags: ['candle', 'gift', 'home'],
      stock: 11, isHandmade: true, isFreshFind: true, viewsCount: 290, wishlistCount: 61, cartAddCount: 31, purchaseCount: 14, collectionName: 'Slow Evenings',
    },
    {
      store: 'petal-apothecary', name: 'Speckled Ceramic Trinket Bowl', slug: 'speckled-ceramic-trinket-bowl',
      price: 580, originalPrice: 0, category: 'Custom Gifts', images: [IMG.ceramic1, IMG.ceramic2],
      description: 'Hand-pinched stoneware dish finished in warm off-white glaze for rings and keys.',
      aesthetics: ['Minimalist', 'Artsy', 'Sustainable'], tags: ['ceramic', 'trinket', 'handmade'],
      stock: 7, isHandmade: true, isLimitedEdition: true, viewsCount: 210, wishlistCount: 49, cartAddCount: 19, purchaseCount: 8,
    },
  ];

  const productsBySlug = {};
  for (const spec of productSpecs) {
    const store = storesBySlug[spec.store];
    const vendor = vendorsBySlug[spec.store];
    const doc = await Product.create({
      ...spec,
      vendor: vendor._id,
      store: store._id,
      locationCity: store.locationCity,
      ratingAvg: Number((4.5 + Math.random() * 0.5).toFixed(1)),
      ratingCount: Math.floor(4 + Math.random() * 14),
      isDemo: true,
    });
    productsBySlug[spec.slug] = doc;
  }

  // 5. Orders & Payments (realistic multi-week demo history)
  const orderConfigs = [
    { num: 'IC26-104218', user: customer, status: 'DELIVERED', payStatus: 'PAID', days: 22, items: [['pressed-daisy-resin-drops', 1], ['berry-sheer-lip-peptide-balm', 2]] },
    { num: 'IC26-104391', user: customer2, status: 'DELIVERED', payStatus: 'PAID', days: 18, items: [['forever-pastel-crochet-bouquet', 1], ['sunday-reset-sticker-sheet-pack', 2]] },
    { num: 'IC26-104512', user: customer, status: 'SHIPPED', payStatus: 'PAID', days: 9, items: [['sculpted-molten-silver-hoops', 1], ['hibiscus-glow-face-oil', 1]] },
    { num: 'IC26-104677', user: customer3, status: 'PROCESSING', payStatus: 'PAID', days: 4, items: [['reworked-pastel-pop-coord', 1], ['graphic-oversized-studio-tee', 1]] },
    { num: 'IC26-104740', user: customer2, status: 'CONFIRMED', payStatus: 'PAID', days: 2, items: [['sea-salt-dark-choco-cookie-box', 2]] },
    { num: 'IC26-104805', user: customer, status: 'NEW', payStatus: 'PENDING', days: 0, items: [['acid-pop-dot-grid-notebook', 1], ['cardamom-fig-soy-candle', 1]] },
  ];

  for (const cfg of orderConfigs) {
    const items = cfg.items.map(([slug, qty]) => {
      const p = productsBySlug[slug];
      return {
        product: p._id,
        vendor: p.vendor,
        store: p.store,
        name: p.name,
        image: p.images[0],
        price: p.price,
        quantity: qty,
        fulfilmentType: p.fulfilmentType,
        itemStatus: cfg.status === 'PENDING_PAYMENT' ? 'NEW' : cfg.status,
      };
    });
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shippingFee = subtotal >= 999 ? 0 : 79;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + shippingFee + tax;
    const order = await Order.create({
      orderNumber: cfg.num,
      user: cfg.user._id,
      items,
      shippingAddress: {
        recipientName: cfg.user.name,
        phone: cfg.user.phone || '9820123456',
        line1: '14B Pali Hill Road, Bandra West',
        city: cfg.user.city,
        state: 'Maharashtra',
        pincode: '400050',
      },
      subtotal,
      shippingFee,
      tax,
      total,
      platformCommission: Math.round(subtotal * 0.08),
      paymentMethod: cfg.payStatus === 'PAID' ? 'PROTOTYPE' : 'COD',
      paymentStatus: cfg.payStatus,
      orderStatus: cfg.status,
      timeline: [{ status: cfg.status, note: `Demo order marked ${cfg.status.toLowerCase()}`, timestamp: daysAgo(cfg.days) }],
      createdAt: daysAgo(cfg.days),
      isDemo: true,
    });
    await Payment.create({
      order: order._id,
      user: cfg.user._id,
      provider: cfg.payStatus === 'PAID' ? 'MOCK' : 'COD',
      mode: cfg.payStatus === 'PAID' ? 'PROTOTYPE' : 'COD',
      amount: total,
      status: cfg.payStatus === 'PAID' ? 'PAID' : 'PENDING',
      createdAt: daysAgo(cfg.days),
      isDemo: true,
    });
  }

  // 6. Reviews
  const reviewSpecs = [
    { prod: 'pressed-daisy-resin-drops', user: customer, rating: 5, title: 'Even prettier in sunlight', comment: 'Zero weight on the ears and the packaging felt like unwrapping a handwritten gift.' },
    { prod: 'sculpted-molten-silver-hoops', user: customer2, rating: 5, title: 'Daily staple', comment: 'Wore these nonstop for two weeks with no tarnishing. Great sculptural silhouette.' },
    { prod: 'forever-pastel-crochet-bouquet', user: customer, rating: 5, title: 'My sister refused to believe it was crochet', comment: 'Super neat stitching and arrived two days early for her birthday.' },
    { prod: 'sea-salt-dark-choco-cookie-box', user: customer3, rating: 5, title: 'Best sea-salt crunch', comment: 'Warm for 15 seconds and these taste straight out of a patisserie oven.' },
    { prod: 'berry-sheer-lip-peptide-balm', user: customer2, rating: 4, title: 'Soft glossy tint', comment: 'Lovely berry wash and actually moisturising without stickiness.' },
  ];
  for (const r of reviewSpecs) {
    const p = productsBySlug[r.prod];
    await Review.create({
      product: p._id,
      store: p.store,
      user: r.user._id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      isVerifiedPurchase: true,
      isDemo: true,
    });
  }

  // 7. Wishlist & Followers
  await Wishlist.create({
    user: customer._id,
    collectionName: 'Weekend Picks',
    products: [
      productsBySlug['90s-boxy-workwear-jacket-1-1']._id,
      productsBySlug['forever-pastel-crochet-bouquet']._id,
      productsBySlug['midnight-studio-a3-riso-print']._id,
    ],
  });
  await BrandFollower.create({ user: customer._id, store: storesBySlug['studio-kala']._id });
  await BrandFollower.create({ user: customer._id, store: storesBySlug['thread-and-loop']._id });
  await BrandFollower.create({ user: customer._id, store: storesBySlug['archive-club']._id });

  // 8. Search Events (for Demand Radar — aggregated, anonymous)
  const searchSeeds = [
    ['handmade silver jewellery', 'Handmade Jewellery', 'Mumbai', 2, 18],
    ['crochet bouquet under 1000', 'Resin & Crochet', 'Bengaluru', 1, 14],
    ['coquette hair claw', 'Handmade Jewellery', 'Delhi', 0, 12],
    ['vintage leather jacket', 'Thrift & Vintage', 'Jaipur', 1, 11],
    ['personalised ceramic mug', 'Custom Gifts', 'Mumbai', 0, 9],
    ['bento cake eggless', 'Home Bakery', 'Bengaluru', 1, 8],
    ['pressed flower phone case', 'Resin & Crochet', 'Pune', 0, 7],
    ['matcha lip balm', 'Skincare & Beauty', 'Delhi', 1, 6],
  ];
  const searchDocs = [];
  for (const [query, category, city, resultCount, count] of searchSeeds) {
    for (let i = 0; i < count; i++) {
      searchDocs.push({ query, category, city, resultCount, isDemo: true, createdAt: daysAgo(i % 10) });
    }
  }
  await SearchEvent.insertMany(searchDocs);

  // 9. Coupons & Campaigns
  await Coupon.insertMany([
    { code: 'INDIE10', title: '10% off your first indie find', discountType: 'PERCENT', discountValue: 10, minOrderValue: 499, maxDiscount: 300, validUntil: daysAhead(60), isDemo: true },
    { code: 'LOCAL150', title: 'Flat Rs 150 off above Rs 1,200', discountType: 'FLAT', discountValue: 150, minOrderValue: 1200, validUntil: daysAhead(45), isDemo: true },
    { vendor: vendorsBySlug['studio-kala']._id, code: 'KALA15', title: 'Follower exclusive at Studio Kala', discountType: 'PERCENT', discountValue: 15, minOrderValue: 600, maxDiscount: 250, followerExclusive: true, validUntil: daysAhead(30), isDemo: true },
  ]);

  await Campaign.insertMany([
    {
      vendor: vendorsBySlug['studio-kala']._id,
      store: storesBySlug['studio-kala']._id,
      title: 'Friday Botanical Drop',
      type: 'LIMITED_TIME',
      description: 'Early-access 15% code for Studio Kala followers.',
      couponCode: 'KALA15',
      startDate: daysAgo(3),
      endDate: daysAhead(14),
      eligibleCategories: ['Handmade Jewellery'],
      redemptions: 18,
      impressions: 940,
      isDemo: true,
    },
    {
      vendor: vendorsBySlug['crumbs-and-crackle']._id,
      store: storesBySlug['crumbs-and-crackle']._id,
      title: 'Midnight Cookie Restock',
      type: 'RESTOCK',
      description: 'Weekend pre-orders open for 30 brownie and cookie flights.',
      startDate: daysAgo(1),
      endDate: daysAhead(5),
      eligibleCategories: ['Home Bakery'],
      redemptions: 26,
      impressions: 1240,
      isDemo: true,
    },
  ]);

  // 10. Product Drops
  await ProductDrop.insertMany([
    {
      vendor: vendorsBySlug['studio-kala']._id,
      store: storesBySlug['studio-kala']._id,
      product: productsBySlug['pressed-daisy-resin-drops']._id,
      title: 'Golden Hour Resin Capsule Vol. 04',
      description: 'Twelve numbered pairs made with pressed marigolds and iridescent mica flakes.',
      previewImage: IMG.jewelry1,
      priceEstimate: 790,
      limitedQuantity: 12,
      launchDate: daysAhead(3),
      status: 'UPCOMING',
      interestedUsers: [customer._id, customer2._id, customer3._id],
      isDemo: true,
    },
    {
      vendor: vendorsBySlug['archive-club']._id,
      store: storesBySlug['archive-club']._id,
      product: productsBySlug['90s-boxy-workwear-jacket-1-1']._id,
      title: 'Archive Drop 15: Raw Denim & Suede',
      description: 'Six one-of-one thrifted jackets steamed and altered in Jaipur.',
      previewImage: IMG.vintage1,
      priceEstimate: 2290,
      limitedQuantity: 6,
      launchDate: daysAhead(5),
      status: 'UPCOMING',
      interestedUsers: [customer._id, customer3._id],
      isDemo: true,
    },
    {
      vendor: vendorsBySlug['paperbloom-press']._id,
      store: storesBySlug['paperbloom-press']._id,
      product: productsBySlug['midnight-studio-a3-riso-print']._id,
      title: 'Electric Pink Zine Issue #07',
      description: '36-page risograph indie zine celebrating emerging Indian illustrators.',
      previewImage: IMG.stationery3,
      priceEstimate: 450,
      limitedQuantity: 40,
      launchDate: daysAgo(1),
      status: 'LIVE',
      interestedUsers: [customer2._id],
      isDemo: true,
    },
  ]);

  // 11. Custom Requests
  await CustomRequest.insertMany([
    {
      customer: customer._id,
      vendor: vendorsBySlug['studio-kala']._id,
      store: storesBySlug['studio-kala']._id,
      title: 'Pressed Bougainvillea Bridal Hairpins',
      description: 'Set of 4 lightweight hairpins using electric pink dried petals on gold bobby bases.',
      budget: 1400,
      desiredDeliveryDate: daysAhead(16),
      requirements: 'Match a blush-pink silk saree; matte finish preferred.',
      quoteAmount: 1250,
      productionDays: 6,
      advanceRequired: 400,
      status: 'QUOTED',
      messages: [
        { senderRole: 'CUSTOMER', text: 'Can these be ready before the 10th of next month?', sentAt: daysAgo(2) },
        { senderRole: 'VENDOR', text: 'Yes! I have dried magenta petals in stock. Sent a quote of Rs 1,250 for 4 pins.', sentAt: daysAgo(1) },
      ],
      isDemo: true,
    },
    {
      customer: customer2._id,
      vendor: vendorsBySlug['thread-and-loop']._id,
      store: storesBySlug['thread-and-loop']._id,
      title: 'Pastel Sunflower Graduation Bouquet',
      description: 'Crochet bouquet with 3 sunflowers and 2 eucalyptus sprigs in lavender wrap.',
      budget: 1100,
      desiredDeliveryDate: daysAhead(20),
      requirements: 'Include a tiny embroidered initials tag.',
      status: 'PENDING',
      messages: [{ senderRole: 'CUSTOMER', text: 'Would love a quote for lavender kraft paper wrapping.', sentAt: daysAgo(1) }],
      isDemo: true,
    },
  ]);

  // 12. DemandConnect (Reverse Marketplace)
  await DemandRequest.insertMany([
    {
      customer: customer._id,
      title: 'Customised crochet bouquet under Rs 1,000',
      description: 'Looking for a pastel pink and cream crochet tulip bouquet with a short birthday note for next Friday.',
      category: 'Resin & Crochet',
      budget: 1000,
      locationCity: 'Mumbai',
      desiredDeliveryDate: daysAhead(9),
      preferences: 'Pastel wrap, cotton yarn, no plastic sleeves.',
      referenceImage: IMG.crochet1,
      status: 'OPEN',
      responses: [
        {
          vendor: vendorsBySlug['thread-and-loop']._id,
          store: storesBySlug['thread-and-loop']._id,
          message: 'We can craft 5 pastel tulips with cream paper wrap and hand-lettered note.',
          quotePrice: 899,
          estimatedDays: 4,
          availability: 'Made to order',
          imageUrl: IMG.crochet1,
        },
      ],
      isDemo: true,
    },
    {
      customer: customer2._id,
      title: 'Minimalist sterling silver stacking rings',
      description: 'Interested in 3 thin hammered silver rings in size 6 that can be worn together daily.',
      category: 'Handmade Jewellery',
      budget: 1500,
      locationCity: 'Bengaluru',
      desiredDeliveryDate: daysAhead(14),
      preferences: '925 silver, matte finish.',
      status: 'OPEN',
      responses: [],
      isDemo: true,
    },
  ]);

  // 13. Creator Profiles & Collaborations
  const creators = await CreatorProfile.insertMany([
    { name: 'Rhea Sengupta', handle: '@rheathrifts', niche: 'Thrift & Indie Fashion', city: 'Mumbai', followers: 48200, engagementRate: 6.4, avatar: IMG.fashion2, socialUrl: 'https://instagram.com/rheathrifts', bio: 'Curating homegrown labels and Sunday thrift flips.', startingFee: 4500, isDemo: true },
    { name: 'Ishaan Bhat', handle: '@deskbyishaan', niche: 'Stationery & Aesthetic Desks', city: 'Bengaluru', followers: 26800, engagementRate: 5.9, avatar: IMG.stationery2, socialUrl: 'https://instagram.com/deskbyishaan', bio: 'Journaling, risograph prints and calm workspace setups.', startingFee: 3200, isDemo: true },
    { name: 'Diya Krishnan', handle: '@diyamakesmatcha', niche: 'Food, Bakery & Lifestyle', city: 'Chennai', followers: 35400, engagementRate: 7.1, avatar: IMG.bakery3, socialUrl: 'https://instagram.com/diyamakesmatcha', bio: 'Taste-testing indie bakers and dessert pop-ups across India.', startingFee: 3800, isDemo: true },
  ]);

  await Collaboration.insertMany([
    {
      vendor: vendorsBySlug['studio-kala']._id,
      store: storesBySlug['studio-kala']._id,
      creator: creators[0]._id,
      title: 'Golden Hour Unboxing Reel',
      description: 'Style two pressed-flower resin pairs in an outdoor GRWM reel with tracked discount code.',
      deliverables: '1 Reel + 3 Stories + raw photos',
      budget: 4500,
      referralCode: 'RHEA12',
      status: 'ACTIVE',
      clicks: 382,
      conversions: 24,
      isDemo: true,
    },
    {
      vendor: vendorsBySlug['paperbloom-press']._id,
      store: storesBySlug['paperbloom-press']._id,
      title: 'Desk Reset Sticker & Zine Feature',
      description: 'Looking for stationery creators to showcase Issue #07 and our Acid Pop notebook.',
      deliverables: '1 Short Video + 2 Stories',
      budget: 3000,
      referralCode: 'BLOOM10',
      status: 'OPEN',
      isDemo: true,
    },
  ]);

  // 14. Group Purchases
  await GroupPurchase.insertMany([
    {
      vendor: vendorsBySlug['crumbs-and-crackle']._id,
      store: storesBySlug['crumbs-and-crackle']._id,
      product: productsBySlug['sea-salt-dark-choco-cookie-box']._id,
      title: 'Weekend Cookie Flight Group Drop',
      discountPercent: 20,
      targetQuantity: 10,
      participants: [customer._id, customer2._id, customer3._id],
      deadline: daysAhead(4),
      status: 'ACTIVE',
      isDemo: true,
    },
    {
      vendor: vendorsBySlug['studio-kala']._id,
      store: storesBySlug['studio-kala']._id,
      product: productsBySlug['pressed-daisy-resin-drops']._id,
      title: 'Studio Kala Daisy Drop Collective',
      discountPercent: 18,
      targetQuantity: 6,
      participants: [customer._id, customer2._id],
      deadline: daysAhead(6),
      status: 'ACTIVE',
      isDemo: true,
    },
  ]);

  // 15. Loyalty Transactions
  await LoyaltyTransaction.insertMany([
    { user: customer._id, points: 250, type: 'EARNED', reason: 'Order IC26-104218 completed' },
    { user: customer._id, points: 100, type: 'BONUS', reason: 'Welcome bonus for joining IndieCart' },
    { user: customer._id, points: 70, type: 'EARNED', reason: 'Verified product reviews (2)' },
  ]);

  // 16. Collaborative Collections
  await CollaborativeCollection.insertMany([
    {
      title: 'The Weekend Edit',
      slug: 'the-weekend-edit',
      subtitle: 'Jewellery, reworked fits and dessert boxes paired for slow Sundays.',
      accentColor: '#FF4FA3',
      coverImage: IMG.fashion4,
      stores: [storesBySlug['studio-kala']._id, storesBySlug['archive-club']._id, storesBySlug['crumbs-and-crackle']._id],
      products: [
        productsBySlug['pressed-daisy-resin-drops']._id,
        productsBySlug['reworked-pastel-pop-coord']._id,
        productsBySlug['sea-salt-dark-choco-cookie-box']._id,
      ],
      isFeatured: true,
      isDemo: true,
    },
    {
      title: 'Handmade Gifting Collection',
      slug: 'handmade-gifting-collection',
      subtitle: 'Thoughtful small-batch keepsakes wrapped without plastic.',
      accentColor: '#55DDE0',
      coverImage: IMG.gift2,
      stores: [storesBySlug['thread-and-loop']._id, storesBySlug['paperbloom-press']._id, storesBySlug['petal-apothecary']._id],
      products: [
        productsBySlug['forever-pastel-crochet-bouquet']._id,
        productsBySlug['cardamom-fig-soy-candle']._id,
        productsBySlug['hand-painted-keepsake-frame']._id,
      ],
      isFeatured: true,
      isDemo: true,
    },
  ]);

  // 17. Notifications
  await Notification.insertMany([
    { user: customer._id, type: 'DROP', title: 'Golden Hour Capsule opens soon', message: 'Studio Kala opens 12 numbered resin pairs in 3 days.', link: '/drops' },
    { user: customer._id, type: 'DEMAND_CONNECT', title: 'New quote on your request', message: 'Thread & Loop responded with Rs 899 for your crochet bouquet.', link: '/demand-connect' },
    { user: customer._id, type: 'ORDER', title: 'Order IC26-104512 shipped', message: 'Your molten silver hoops are on the way.', link: '/account' },
  ]);

  // 18. Platform Content
  await PlatformContent.create({
    key: 'homepage',
    heroHeadline: "GOOD THINGS AREN'T ALWAYS MAINSTREAM.",
    heroSubcopy: 'Discover independent brands, one-of-a-kind finds and products made with a little more personality.',
    campaignBannerText: 'The Weekend Edit is live — curated small-batch drops from 6 independent studios.',
    campaignBannerAccent: '#E9F45B',
    campaignBannerActive: true,
    featuredStoreSlugs: ['studio-kala', 'archive-club', 'thread-and-loop', 'petal-apothecary'],
    trendingCategories: ['Handmade Jewellery', 'Resin & Crochet', 'Clothing & Boutiques', 'Home Bakery'],
  });

  console.log('[Seed] IndieCart demo marketplace seeded successfully.');
  return { seeded: true };
}

module.exports = { seedDatabase };
