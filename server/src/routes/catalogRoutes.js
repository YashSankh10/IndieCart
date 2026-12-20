const express = require('express');
const router = express.Router();
const catalogCtrl = require('../controllers/catalogController');
const { optionalAuth, authenticate } = require('../middleware/auth');

router.get('/home', catalogCtrl.getDiscoveryHome);
router.get('/categories', catalogCtrl.getCategories);
router.get('/products', optionalAuth, catalogCtrl.searchProducts);
router.get('/suggestions', catalogCtrl.getSearchSuggestions);
router.get('/products/:slug', optionalAuth, catalogCtrl.getProductBySlug);
router.post('/products/:id/prelaunch', catalogCtrl.votePreLaunch);
router.post('/products/:id/reviews', authenticate, catalogCtrl.createReview);
router.post('/products/:id/report', optionalAuth, catalogCtrl.reportProduct);
router.get('/stores', catalogCtrl.getStores);
router.get('/stores/:slug', optionalAuth, catalogCtrl.getStoreBySlug);

module.exports = router;
