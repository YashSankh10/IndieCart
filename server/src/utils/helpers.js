function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function sanitizeText(str, maxLen = 2000) {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function generateOrderNumber() {
  const num = Math.floor(100000 + Math.random() * 900000);
  const year = new Date().getFullYear().toString().slice(-2);
  return `IC${year}-${num}`;
}

function emitNotification(io, userId, payload) {
  if (io && userId) {
    io.to(`user:${userId.toString()}`).emit('notification', payload);
  }
}

module.exports = {
  slugify,
  sanitizeText,
  generateOrderNumber,
  emitNotification,
};
