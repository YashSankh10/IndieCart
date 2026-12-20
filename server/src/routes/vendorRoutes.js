const express = require('express');
const router = express.Router();
const vendorCtrl = require('../controllers/vendorController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate, authorize('VENDOR'));

router.get('/onboarding', vendorCtrl.getOnboarding);
router.put('/onboarding', vendorCtrl.updateOnboarding);

router.get('/overview', vendorCtrl.getDashboardOverview);

router.get('/products', vendorCtrl.getVendorProducts);
router.post('/products', vendorCtrl.createProduct);
router.patch('/products/bulk-status', vendorCtrl.bulkUpdateProductStatus);
router.patch('/products/:id', vendorCtrl.updateProduct);
router.delete('/products/:id', vendorCtrl.deleteProduct);

router.get('/orders', vendorCtrl.getVendorOrders);
router.patch('/orders/:id/status', vendorCtrl.updateOrderStatus);

router.get('/intelligence', vendorCtrl.getIntelligence);
router.get('/demand-radar', vendorCtrl.getDemandRadar);

router.get('/drops', vendorCtrl.getVendorDrops);
router.post('/drops', vendorCtrl.createVendorDrop);

router.get('/custom-requests', vendorCtrl.getVendorCustomRequests);
router.patch('/custom-requests/:id', vendorCtrl.respondCustomRequest);

router.get('/marketing', vendorCtrl.getVendorMarketing);
router.post('/marketing/campaigns', vendorCtrl.createCampaign);
router.post('/marketing/coupons', vendorCtrl.createVendorCoupon);

router.get('/collabs', vendorCtrl.getCollabStudio);
router.post('/collabs', vendorCtrl.createCollaboration);

router.post('/group-purchases', vendorCtrl.createGroupPurchase);

module.exports = router;
