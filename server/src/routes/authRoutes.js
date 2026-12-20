const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

router.post('/register', authCtrl.register);
router.post('/login', authCtrl.login);
router.post('/refresh', authCtrl.refresh);
router.post('/logout', authenticate, authCtrl.logout);
router.get('/me', authenticate, authCtrl.me);
router.patch('/profile', authenticate, authCtrl.updateProfile);
router.post('/addresses', authenticate, authCtrl.addAddress);
router.delete('/addresses/:id', authenticate, authCtrl.deleteAddress);

module.exports = router;
