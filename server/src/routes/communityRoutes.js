const express = require('express');
const router = express.Router();
const communityCtrl = require('../controllers/communityController');
const { authenticate, optionalAuth, authorize } = require('../middleware/auth');

router.get('/demand-connect', optionalAuth, communityCtrl.getDemandRequests);
router.post('/demand-connect', authenticate, communityCtrl.createDemandRequest);
router.post('/demand-connect/:id/respond', authenticate, authorize('VENDOR'), communityCtrl.respondToDemand);
router.post('/demand-connect/:id/select/:responseId', authenticate, communityCtrl.selectDemandResponse);

router.get('/drops', optionalAuth, communityCtrl.getDrops);
router.post('/drops/:id/interest', authenticate, communityCtrl.toggleDropInterest);

router.get('/group-buying', optionalAuth, communityCtrl.getGroupPurchases);
router.post('/group-buying/:id/join', authenticate, communityCtrl.joinGroupPurchase);

router.get('/collections', communityCtrl.getCollections);

module.exports = router;
