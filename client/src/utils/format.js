export function formatINR(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function daysUntil(dateStr) {
  if (!dateStr) return 0;
  const diff = new Date(dateStr).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86400000));
}

export const AESTHETICS = [
  { name: 'Minimalist', color: '#FAF8F3', ink: '#202027', desc: 'Clean forms & quiet craft' },
  { name: 'Cottagecore', color: '#E9F45B', ink: '#202027', desc: 'Botanical & slow-made' },
  { name: 'Streetwear', color: '#202027', ink: '#FAF8F3', desc: 'Boxy cuts & reworked denim' },
  { name: 'Vintage', color: '#FF7043', ink: '#FFFFFF', desc: 'One-of-one archive pieces' },
  { name: 'Coquette', color: '#FF4FA3', ink: '#202027', desc: 'Delicate charms & ribbons' },
  { name: 'Y2K', color: '#55DDE0', ink: '#202027', desc: 'Playful gloss & nostalgia' },
  { name: 'Artsy', color: '#9B72FF', ink: '#FFFFFF', desc: 'Bold prints & sculptural clay' },
  { name: 'Sustainable', color: '#DFF7E8', ink: '#165E35', desc: 'Zero-waste indie studios' },
  { name: 'Pastel', color: '#F6E8F0', ink: '#202027', desc: 'Soft everyday colourways' },
  { name: 'Maximalist', color: '#E9F45B', ink: '#202027', desc: 'Loud, joyful & unapologetic' },
];

export const CATEGORIES = [
  'Clothing & Boutiques',
  'Handmade Jewellery',
  'Resin & Crochet',
  'Home Bakery',
  'Thrift & Vintage',
  'Stationery & Prints',
  'Skincare & Beauty',
  'Custom Gifts',
];

export const CITIES = ['Mumbai', 'Bengaluru', 'Delhi', 'Jaipur', 'Pune', 'Kochi', 'Panaji'];

export const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80';

export function statusChipClass(status) {
  const map = {
    APPROVED: 'chip-success',
    ACTIVE: 'chip-success',
    DELIVERED: 'chip-success',
    PAID: 'chip-success',
    COMPLETED: 'chip-success',
    UNLOCKED: 'chip-success',
    MATCHED: 'chip-success',
    ACCEPTED: 'chip-success',
    PENDING: 'chip-warning',
    PENDING_PAYMENT: 'chip-warning',
    NEW: 'chip-cyan',
    CONFIRMED: 'chip-info',
    PROCESSING: 'chip-purple',
    READY_TO_SHIP: 'chip-yellow',
    SHIPPED: 'chip-cyan',
    QUOTED: 'chip-purple',
    INFO_REQUESTED: 'chip-warning',
    OPEN: 'chip-yellow',
    LIVE: 'chip-pink',
    UPCOMING: 'chip-cyan',
    SUSPENDED: 'chip-danger',
    REJECTED: 'chip-danger',
    CANCELLED: 'chip-danger',
    FAILED: 'chip-danger',
    REFUNDED: 'chip-orange',
  };
  return map[status] || '';
}
