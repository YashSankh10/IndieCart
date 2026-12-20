const express = require('express');
const router = express.Router();
const customerCtrl = require('../controllers/customerController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/cart', customerCtrl.getCart);
router.post('/cart', customerCtrl.addToCart);
router.patch('/cart/:itemId', customerCtrl.updateCartItem);
router.delete('/cart/:itemId', customerCtrl.removeCartItem);
router.post('/cart/coupon', customerCtrl.applyCoupon);
router.get('/coupons', customerCtrl.getAvailableCoupons);

router.get('/wishlists', customerCtrl.getWishlists);
router.post('/wishlists/toggle', customerCtrl.toggleWishlist);
router.post('/wishlists/collections', customerCtrl.createWishlistCollection);

router.get('/following', customerCtrl.getFollowedBrands);
router.post('/following/:storeId/toggle', customerCtrl.toggleFollowBrand);

router.post('/orders', customerCtrl.createOrder);
router.get('/orders', customerCtrl.getMyOrders);

router.get('/notifications', customerCtrl.getNotifications);
router.post('/notifications/read-all', customerCtrl.markNotificationsRead);

router.get('/loyalty', customerCtrl.getLoyalty);

router.get('/custom-requests', customerCtrl.getMyCustomRequests);
router.post('/custom-requests', customerCtrl.createCustomRequest);
router.post('/custom-requests/:id/accept', customerCtrl.acceptCustomQuote);

module.exports = router;
