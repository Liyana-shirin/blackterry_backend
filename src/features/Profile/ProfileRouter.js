const express = require('express');
const router = express.Router();
const profileController = require('./ProfileController');
const jwtVerify=require('../../Middleware/jwtMiddleware')


// Get user profile
router.get('/', jwtVerify(['user']), profileController.getProfile);

// Update user profile
router.patch('/', jwtVerify(['user']), profileController.updateProfile);

module.exports = router;