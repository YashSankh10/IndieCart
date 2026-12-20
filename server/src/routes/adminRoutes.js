const express = require('express');
const router = express.Router();
const adminCtrl = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('ADMIN'));

router.get('/overview', adminCtrl.getOverview);
router.get('/vendors', adminCtrl.getVendors);
router.patch('/vendors/:id/verification', adminCtrl.updateVendorVerification);

router.get('/products', adminCtrl.getProducts);
router.patch('/products/:id/moderate', adminCtrl.moderateProduct);
router.delete('/products/:id', adminCtrl.deleteProduct);

router.get('/users', adminCtrl.getUsers);
router.patch('/users/:id/status', adminCtrl.updateUserStatus);

router.get('/orders-payments', adminCtrl.getOrdersAndPayments);

router.get('/content', adminCtrl.getContent);
router.put('/content', adminCtrl.updateContent);
router.patch('/stores/:id/featured', adminCtrl.toggleStoreFeatured);
router.post('/categories', adminCtrl.createCategory);

module.exports = router;
