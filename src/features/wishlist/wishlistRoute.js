const express = require('express');
const wishlistController = require('./wishlistController');
const router = express.Router();
const jwtVerify = require('../../Middleware/jwtMiddleware')


router.post("/add", jwtVerify(["user"]), wishlistController.addToWishlist);
router.get('/', jwtVerify(['user']), wishlistController.getWishlistByUserId);
router.delete('/', jwtVerify(['user']), wishlistController.removeFromWishlist);
router.delete('/clear', jwtVerify(['user']), wishlistController.clearWishlist);

module.exports = router;